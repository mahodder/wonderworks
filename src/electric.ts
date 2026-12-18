import type { Part } from "./registry.ts";
import { electrical, conductors } from "./registry.ts";
import type { Run } from "./physics.ts";
import { clamp } from "./builder.ts";
import M from "matter-js";
// Each wire feeds a nominal ten-ohm load. A stage samples the previous
// tick, just like the existing logic gates. Feedback never recurses.
// Resting contacts can have a tiny solver gap. Check both bodies' axes.
function touching(a: M.Body, b: M.Body) {
  const gap = 0.6;
  if (
    a.bounds.max.x + gap < b.bounds.min.x ||
    b.bounds.max.x + gap < a.bounds.min.x ||
    a.bounds.max.y + gap < b.bounds.min.y ||
    b.bounds.max.y + gap < a.bounds.min.y
  )
    return false;
  for (const axis of [...a.axes, ...b.axes]) {
    const A = a.vertices.map((v) => M.Vector.dot(v, axis)),
      B = b.vertices.map((v) => M.Vector.dot(v, axis));
    if (
      Math.max(...A) + gap < Math.min(...B) ||
      Math.max(...B) + gap < Math.min(...A)
    )
      return false;
  }
  return true;
}
export class Power {
  volts: number[];
  amps: number[];
  charge: number[];
  blown = new Set<number>();
  arcs = new Map<number, number>();
  metal: number[] = [];
  coils: number[] = [];
  devices: number[] = [];
  constructor(ps: Part[]) {
    this.volts = ps.map(() => 0);
    this.amps = this.volts.slice();
    this.charge = this.volts.slice();
    ps.forEach(({ kind }, i) => {
      if (conductors.includes(kind)) this.metal.push(i);
      if (kind === "tesla") this.coils.push(i);
      if (electrical.includes(kind) || kind === "tesla" || kind === "electro")
        this.devices.push(i);
    });
  }
  tick(r: Run, prev: boolean[]) {
    const { parts: ps, bodies: bs, circuit: c, gone } = r;
    const old = this.volts;
    const next = ps.map((p, i) =>
      c.active[i]
        ? p.kind === "generator"
          ? clamp(
              Math.abs(bs[i].angularVelocity) * 240 * (p.strength ?? 1),
              2,
              40,
            )
          : 10
        : 0,
    );
    const feeds = new Map<number, number>();
    for (const i of this.devices) {
      if (gone.has(i)) continue;
      let v = 0;
      for (const j of c.sources[i])
        if (prev[j] && !gone.has(j)) v = Math.max(v, old[j] || 10);
      feeds.set(i, v);
    }
    this.arcs.clear();
    for (const i of this.coils) {
      const v = feeds.get(i) ?? 0;
      if (!v || r.ticks % 60 >= 12) continue;
      let near = -1,
        best = 230 * (ps[i].strength ?? 1);
      for (const j of this.metal) {
        if (gone.has(j)) continue;
        const d = M.Vector.magnitude(
          M.Vector.sub(bs[i].position, bs[j].position),
        );
        if (d < best) {
          near = j;
          best = d;
        }
      }
      if (near >= 0) {
        this.arcs.set(i, near);
        feeds.set(near, Math.max(v, feeds.get(near) ?? 0));
        if (r.ticks % 60 === 0) r.sound("click", 0.45, ps[i].x);
      }
    }
    // Flood the current contact graph from wired or arcing sources only.
    const queue = this.metal.filter((i) => feeds.get(i));
    for (let h = 0; h < queue.length; h++) {
      const i = queue[h],
        v = feeds.get(i)!;
      for (const j of this.metal) {
        if (j === i || gone.has(j) || (feeds.get(j) ?? 0) >= v) continue;
        if (!touching(bs[i], bs[j])) continue;
        feeds.set(j, v);
        queue.push(j);
      }
    }
    for (const i of this.devices) {
      if (gone.has(i)) continue;
      const p = ps[i],
        s = p.strength;
      let v = feeds.get(i) ?? 0;
      switch (p.kind) {
        case "resistor":
          v /= 1 + (s ?? 1);
          break;
        case "transformer":
          v *= s ?? 2;
          break;
        case "fuse":
          if (v / 10 > (s ?? 1.5) && !this.blown.has(i)) {
            this.blown.add(i);
            r.sound("balloon", 0.45, ps[i].x);
          }
          if (this.blown.has(i)) v = 0;
          break;
        case "capacitor": {
          const tau = 120 * (s ?? 1);
          this.charge[i] += (v - this.charge[i]) * (1 - Math.exp(-1 / tau));
          v = this.charge[i] >= 5 ? this.charge[i] : 0;
          break;
        }
        case "cell":
          this.charge[i] = clamp(
            this.charge[i] + (v ? v / 10 : -1) / (120 * (s ?? 3)),
            0,
            1,
          );
          v = this.charge[i] > 0 ? 10 : 0;
          break;
      }
      next[i] = clamp(v, 0, 40);
      c.active[i] = next[i] >= 0.05;
      this.amps[i] = next[i] / 10;
    }
    this.volts = next;
  }
  reading(i: number, k: string) {
    if (k === "cell") return this.charge[i];
    if (k === "capacitor") return Math.min(1, this.charge[i] / 10);
    if (k === "fuse" && this.blown.has(i)) return -1;
    if (k === "ammeter") return this.amps[i];
    return this.volts[i];
  }
}
