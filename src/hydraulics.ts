import M from "matter-js";
import { clamp } from "./builder.ts";
import { rad, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";
import { cylinder, hydraulic } from "./water-links.ts";

export const strokeLimit = (p: Part) =>
  p.stroke ?? (p.kind === "ram" ? 150 : 200);
type Cylinder = {
  cap: M.Body;
  travel: number;
  target: number;
  blocked: boolean;
  load: number;
};

// Relative pressure units. One pump setting or 200 units of falling water
// supplies one unit at the receiver. A branch divides flow, not head.
export function pressureAt(head: number, y: number) {
  return clamp((y - head) / 200, 0, 6);
}
export class Hydraulics {
  pressure = new Map<number, number>();
  private last = new Map<number, number>();
  cylinders = new Map<number, Cylinder>();
  private motors: number[] = [];
  constructor(r: Run) {
    r.parts.forEach((p, i) => {
      if (!hydraulic(p.kind)&&p.kind!=="airmotor"&&p.kind!=="airpiston") return;
      this.pressure.set(i, 0);
      if (p.kind === "watermotor"||p.kind==="airmotor") this.motors.push(i);
      if (!cylinder(p.kind) || !p.fixed) return;
      const cap = M.Bodies.rectangle(p.x, p.y, p.w, 14, {
        isStatic: true,
        friction: 0.85,
        angle: rad(p.a),
      });
      const state = { cap, travel: 0, target: 0, blocked: false, load: 0 };
      M.Body.setPosition(cap, this.position(p, 0));
      M.Composite.add(r.engine.world, cap);
      this.cylinders.set(i, state);
    });
  }
  private position(p: Part, d: number) {
    const span = (p.h / 2 - 7 + d) * (p.flip ? -1 : 1);
    return {
      x: p.x + Math.sin(rad(p.a)) * span,
      y: p.y - Math.cos(rad(p.a)) * span,
    };
  }
  receive(r: Run, i: number, pressure: number) {
    this.pressure.set(i, pressure);
    this.last.set(i, r.ticks);
    const s = this.cylinders.get(i),
      p = r.parts[i];
    // Equal volumes move a smaller face farther.
    if (s && pressure > 0)
      s.target = Math.min(strokeLimit(p), s.target + 12 / (p.area ?? 1));
  }
  // Follow contacts in the direction of travel so stacked cargo counts once.
  private load(r: Run, cap: M.Body, axis: M.Vector) {
    const seen = new Set([cap]);
    let total = 0;
    for (const b of seen)
      for (const { other, normal } of r.contacts.get(b) ?? []) {
        if (seen.has(other) || M.Vector.dot(axis, normal) > -0.35) continue;
        if (other.isStatic || other.plugin.axle) return Infinity;
        seen.add(other);
        total += other.mass;
      }
    return total;
  }
  step(r: Run) {
    for (const i of this.pressure.keys()) {
      const age = r.ticks - (this.last.get(i) ?? -100);
      if (age > 36 || r.gone.has(i)) this.pressure.set(i, 0);
      r.circuit.active[i] = this.pressure.get(i)! > 0;
      r.circuit.count[i] = Math.round(this.pressure.get(i)! * 10);
    }
    for (const i of this.motors) {
      const b = r.bodies[i],
        p = r.parts[i],
        pressure = this.pressure.get(i)!;
      if (b.isStatic || r.gone.has(i)) continue;
      const goal =
        (p.reverse ? -1 : 1) * Math.min(0.14, 0.06 * Math.sqrt(pressure));
      const delta = clamp(goal - b.angularVelocity, -0.004, 0.004);
      if (pressure && r.ticks - this.last.get(i)! < 12)
        M.Body.setAngularVelocity(
          b,
          b.angularVelocity + delta * Math.min(1, pressure),
        );
    }
    for (const [i, s] of this.cylinders) {
      const p = r.parts[i],
        b = s.cap,
        pressure = this.pressure.get(i)!;
      if (r.gone.has(i)) {
        if (b.collisionFilter.mask) {
          b.collisionFilter.mask = 0;
          M.Composite.remove(r.engine.world, b);
        }
        continue;
      }
      const axis = M.Vector.sub(this.position(p, 1), this.position(p, 0));
      const area = p.area ?? 1;
      s.load = this.load(r, b, axis);
      const capacity = pressure * 6 * area;
      if (!pressure) s.target = 0;
      s.blocked = pressure > 0 && s.travel < s.target && s.load >= capacity;
      const speed = pressure && !s.blocked ? 1 / area : 0;
      const next = s.travel + clamp(s.target - s.travel, -1, speed);
      M.Body.setVelocity(b, { x: 0, y: 0 });
      if (next === s.travel) continue;
      const solids = M.Composite.allBodies(r.engine.world).filter(
        (o) =>
          o !== b &&
          o !== r.bodies[i] &&
          o.isStatic &&
          !o.isSensor &&
          o.collisionFilter.mask,
      );
      const depth = () =>
        M.Query.collides(b, solids).reduce((v, c) => v + c.depth, 0);
      const before = depth(),
        old = { ...b.position },
        pos = this.position(p, next);
      M.Body.setPosition(b, pos);
      if (depth() > before + 0.001) {
        M.Body.setPosition(b, old);
        s.blocked = true;
        continue;
      }
      M.Body.setVelocity(b, M.Vector.sub(pos, old));
      s.travel = next;
    }
  }
}
