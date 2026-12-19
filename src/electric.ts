import type { Part } from "./registry.ts";
import {
  electrical,
  conductors,
  manualControl,
  generates,
  batterySeconds,
  sendsPower,
} from "./registry.ts";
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
type Feed = { volts: number; origin: number; hops: number };
export class Power {
  volts: number[];
  amps: number[];
  charge: number[];
  blown = new Set<number>();
  arcs = new Map<number, number>();
  metal: number[] = [];
  coils: number[] = [];
  devices: number[] = [];
  private stores: number[] = [];
  private receivers: number[] = [];
  private origin: number[];
  private hops: number[];
  // Positive is filling, negative is supplying a load, zero is idle.
  flow: number[];
  constructor(ps: Part[]) {
    this.volts = ps.map(() => 0);
    this.amps = this.volts.slice();
    this.charge = this.volts.slice();
    this.flow = this.volts.slice();
    this.origin = ps.map((_, i) => i);
    this.hops = this.volts.slice();
    const wired = new Set<number>();
    ps.forEach(({ kind, links }, i) => {
      if (kind === "battery" || kind === "cell") this.stores.push(i);
      if (kind === "battery") {
        this.charge[i] = 1;
        this.volts[i] = 10;
      }
      for (const link of links ?? [])
        if (link.type === "wire") wired.add(link.to);
      if (conductors.includes(kind)) this.metal.push(i);
      if (kind === "tesla") this.coils.push(i);
      if (
        manualControl(kind) ||
        (electrical.includes(kind) && kind !== "cell") ||
        kind === "tesla" ||
        kind === "electro"
      )
        this.devices.push(i);
    });
    this.receivers = [...wired];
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
    const feeds = new Map<number, Feed>();
    // Carry the supplying part alongside the voltage through switches and
    // inline components. A wire loop cannot mint a new source or recharge itself.
    const draw = new Map<number, number>();
    const load = (root: number, count = 1) => {
      if (ps[root].kind === "battery" || ps[root].kind === "cell")
        draw.set(root, (draw.get(root) ?? 0) + count);
    };
    for (const i of this.receivers) {
      if (!ps[i] || gone.has(i)) continue;
      const k = ps[i].kind;
      if (manualControl(k) && !c.closed.has(i)) continue;
      let v = 0,
        source = -1;
      for (const j of c.sources[i]) {
        if (!prev[j] || gone.has(j) || this.hops[j] >= ps.length) continue;
        if (manualControl(k) && !sendsPower.includes(ps[j].kind)) continue;
        const root = this.origin[j];
        if (root === i || gone.has(root)) continue;
        if (k === "battery" && !generates(ps[root].kind)) continue;
        if (k === "cell" && ps[root].kind === "cell") continue;
        const voltage = old[j] || 10;
        if (
          voltage > v ||
          (voltage === v && source >= 0 && this.hops[j] < this.hops[source])
        ) {
          v = voltage;
          source = j;
        }
      }
      if (source < 0) continue;
      const root = this.origin[source];
      feeds.set(i, { volts: v, origin: root, hops: this.hops[source] + 1 });
      if (
        k !== "battery" &&
        !manualControl(k) &&
        (!electrical.includes(k) ||
          ["voltmeter", "ammeter", "capacitor"].includes(k))
      )
        load(root);
    }
    // A full lab cell still passes power to its devices. Count their demand
    // on the supplying battery after all loads have been sampled.
    for (const i of this.stores) {
      const feed = feeds.get(i);
      if (ps[i].kind === "cell" && feed)
        load(feed.origin, (draw.get(i) ?? 0) + Number(this.charge[i] < 1));
    }
    this.arcs.clear();
    for (const i of this.coils) {
      const feed = feeds.get(i);
      if (!feed || r.ticks % 60 >= 12) continue;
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
        if (feed.volts > (feeds.get(near)?.volts ?? 0)) feeds.set(near, feed);
        if (r.ticks % 60 === 0) r.sound("click", 0.45, ps[i].x);
      }
    }
    // Flood the current contact graph from wired or arcing sources only.
    const queue = this.metal.filter((i) => feeds.get(i));
    for (let h = 0; h < queue.length; h++) {
      const i = queue[h],
        feed = feeds.get(i)!;
      for (const j of this.metal) {
        if (j === i || gone.has(j) || (feeds.get(j)?.volts ?? 0) >= feed.volts)
          continue;
        if (!touching(bs[i], bs[j])) continue;
        feeds.set(j, feed);
        queue.push(j);
      }
    }
    for (const i of this.devices) {
      if (gone.has(i)) continue;
      const p = ps[i],
        s = p.strength;
      const feed = feeds.get(i);
      let v = feed?.volts ?? 0;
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
      }
      const pass = feed && v > 0 && p.kind !== "capacitor";
      this.origin[i] = pass ? feed.origin : i;
      this.hops[i] = pass ? feed.hops : 0;
      next[i] = clamp(v, 0, 40);
      c.active[i] = next[i] >= 0.05;
      this.amps[i] = next[i] / 10;
    }
    for (const i of this.stores) {
      if (gone.has(i)) continue;
      const p = ps[i],
        battery = p.kind === "battery";
      const capacity = battery
        ? (p.delay ?? batterySeconds)
        : (p.strength ?? 3);
      const v = feeds.get(i)?.volts ?? 0,
        loads = draw.get(i) ?? 0;
      // A generator can run one toy and refill the main battery at 10 V.
      // The lab cell passes through its input while building up its reserve.
      const rate = battery ? (2 * v) / 10 - loads : v ? v / 10 : -loads;
      const before = this.charge[i];
      const value = before + rate / (120 * capacity);
      this.charge[i] = value < 1e-10 ? 0 : value > 1 - 1e-10 ? 1 : value;
      this.flow[i] = Math.sign(this.charge[i] - before);
      // A weak charging source needs a small reserve to restart a flat
      // battery. Avoid rapidly flickering a bulb when demand exceeds input.
      const minimum = battery && !prev[i] && v > 0 && v < 5 ? 0.05 : 0;
      c.active[i] = this.charge[i] > minimum;
      next[i] = c.active[i] ? 10 : 0;
      this.amps[i] = loads;
    }
    this.volts = next;
  }
  reading(i: number, k: string) {
    if (k === "cell" || k === "battery") return this.charge[i];
    if (k === "capacitor") return Math.min(1, this.charge[i] / 10);
    if (k === "fuse" && this.blown.has(i)) return -1;
    if (k === "ammeter") return this.amps[i];
    return this.volts[i];
  }
}
