import M from "matter-js";
import type { Run } from "./physics.ts";
import type { Part, Link } from "./registry.ts";
import { airPart } from "./water-links.ts";

function capacity(p: Part) {
  switch (p.kind) {
    case "airtank":
      return Math.max(60, (240 * p.w * p.h) / (156 * 96));
    case "inflatable":
      return 120;
    case "airlauncher":
      return 72;
    default:
      return 12;
  }
}
export class Air {
  private nodes = new Map<
    number,
    { size: number; amount: number; delta: number; out: Link[] }
  >();
  missing = new Set<number>();
  flow = new Set<Link>();
  ventedAboveTarget = new Set<number>();
  shots = new Map<number, number>();
  private hotUntil = new Map<number, number>();
  heat(i: number, ticks: number) {
    // Stay open briefly after the shrinking skin moves away from the beam.
    this.hotUntil.set(i, ticks + 30);
  }
  private venting(r: Run, i: number) {
    return r.circuit.toggles.has(i) || (this.hotUntil.get(i) ?? -1) >= r.ticks;
  }
  private sounding = new Set<number>();
  private high = new Set<number>();
  constructor(ps: Part[]) {
    ps.forEach((p, i) => {
      if (!airPart(p.kind)) return;
      const size = capacity(p);
      this.nodes.set(i, {
        size,
        amount: p.kind === "airtank" ? (size * (p.initialAir ?? 0)) / 100 : 0,
        delta: 0,
        out: p.links?.filter((l) => l.type === "air") ?? [],
      });
    });
    for (const i of this.nodes.keys())
      if (ps[i].kind !== "compressor") this.missing.add(i);
    for (const n of this.nodes.values())
      for (const l of n.out) this.missing.delete(l.to);
  }
  get enabled() {
    return this.nodes.size > 0;
  }
  pressure(i: number) {
    const n = this.nodes.get(i);
    return n ? n.amount / n.size : 0;
  }
  step(r: Run) {
    const { parts, bodies, circuit: c, ticks, gone } = r;
    this.flow.clear();
    // Each inlet has one upstream parent. Reserve each branch's share before
    // applying transfers so editing the part order cannot change the result.
    for (const [i, n] of this.nodes) {
      if (gone.has(i)) continue;
      const p = parts[i];
      if (p.kind === "compressor" && c.active[i])
        n.delta = Math.min(
          n.size - n.amount,
          (p.strength ?? 1) * r.power.level(i),
          // One unit of stored air costs at least ten watt-ticks.
          (r.power.volts[i] * r.power.amps[i]) / 10,
        );
      if (p.kind === "airvalve" && !c.active[i]) continue;
      for (const link of n.out) {
        const j = link.to,
          dest = this.nodes.get(j);
        if (
          !dest ||
          gone.has(j) ||
          (parts[j].kind === "inflatable" && this.venting(r, j))
        )
          continue;
        const amount =
          Math.min(
            1.6,
            4 * (this.pressure(i) - this.pressure(j)),
            dest.size - dest.amount,
            n.amount,
          ) / n.out.length;
        if (amount <= 0) continue;
        n.delta -= amount;
        dest.delta += amount;
        if (amount > 0.002) this.flow.add(link);
      }
    }
    for (const [i, n] of this.nodes) {
      const p = parts[i],
        k = p.kind,
        b = bodies[i],
        before = this.pressure(i);
      n.amount += n.delta;
      n.delta = 0;
      if (gone.has(i)) continue;
      const pressure = this.pressure(i);
      if (k === "pressureswitch") {
        const threshold = (p.threshold ?? 60) / 100;
        if (pressure >= threshold) this.high.add(i);
        if (pressure < threshold - 0.05) this.high.delete(i);
        c.active[i] = this.high.has(i) !== !!p.reverse;
      } else if (k === "inflatable") {
        c.active[i] = !this.venting(r, i);
        if (c.toggles.has(i) && before > 0.4) this.ventedAboveTarget.add(i);
        if (!c.active[i]) n.amount = Math.max(0, n.amount - 1.6);
        const scale = (1 + 1.1 * this.pressure(i)) / (1 + 1.1 * before);
        if (Math.abs(scale - 1) > 1e-9) M.Body.scale(b, scale, scale);
      } else if (k === "airlauncher") {
        c.active[i] = pressure >= (p.threshold ?? 60) / 100;
        if (c.active[i] && r.actions.balls.length < 64) {
          const axis = M.Vector.rotate({ x: 0, y: p.flip ? 1 : -1 }, b.angle);
          const at = M.Vector.add(
            b.position,
            M.Vector.mult(axis, p.h / 2 + 13),
          );
          const body = M.Bodies.circle(at.x, at.y, 10, {
            restitution: 0.72,
            density: 0.0016,
          });
          M.Body.setVelocity(body, M.Vector.mult(axis, 7 + pressure * 16));
          M.Composite.add(r.engine.world, body);
          r.actions.balls.push({ body, until: ticks + 600 });
          this.shots.set(i, (this.shots.get(i) ?? 0) + 1);
          r.sound("popgun", 0.7, p.x);
          n.amount = 0;
        }
      } else if (
        ["airmotor", "airpiston", "airnozzle", "airwhistle"].includes(k)
      ) {
        c.active[i] = pressure > 0.08;
        if ((k === "airmotor" || k === "airpiston") && ticks % 12 === 0)
          r.hydraulics.receive(r, i, c.active[i] ? 2 * pressure : 0);
        if (k === "airwhistle") {
          if (c.active[i]) {
            if (!this.sounding.has(i) || ticks % 120 === 0)
              r.sound("whistle", 0.5, p.x);
            this.sounding.add(i);
          } else this.sounding.delete(i);
        }
        const exhaust = pressure * 0.55;
        if (k === "airmotor" && c.active[i])
          r.power.supplyShaft(i, 10 * exhaust);
        n.amount -= exhaust;
      } else if (k !== "compressor" && k !== "airvalve")
        c.active[i] = pressure > 0.01;
      c.count[i] = Math.round(this.pressure(i) * 100);
    }
  }
}
