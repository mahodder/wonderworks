import type M from "matter-js";
import type { Part, Link } from "./registry.ts";

type Line = { joint: M.Constraint; link: Link };
export class Drum {
  lines: Line[] = [];
  angle = 0;
  wound = 0;
  status: "Overload" | "Upper limit" | "Lower limit" | "Held" | "" = "";
  readonly part: Part;
  constructor(part: Part) {
    this.part = part;
  }
  get radius() {
    return (this.part.spool ?? 40) / 2;
  }
  get sign() {
    return this.part.reverse ? -1 : 1;
  }
  // Resolve all ropes against one shaft. A cut rope no longer limits travel.
  load(ropes: Map<M.Constraint, Link>, gravity: number) {
    let mass = 0;
    for (const { joint: j } of this.lines) {
      if (!ropes.has(j)) continue;
      const a = j.bodyA!,
        b = j.bodyB!;
      const dx = b.position.x + j.pointB.x - a.position.x - j.pointA.x;
      const dy = b.position.y + j.pointB.y - a.position.y - j.pointA.y;
      const distance = Math.hypot(dx, dy);
      if (distance + 1 < j.length) continue;
      if (b.isStatic) return Infinity;
      mass += b.mass * Math.max(0, (gravity * dy) / Math.max(1, distance));
    }
    return mass * this.radius;
  }
  // Return the available shaft rotation in radians without jumping to a
  // configured limit if the design starts outside its travel interval.
  allowed(turn: number, ropes: Map<M.Constraint, Link>) {
    const winding = turn * this.sign > 0;
    let distance = Math.abs(turn) * this.radius;
    for (const { joint } of this.lines) {
      if (!ropes.has(joint)) continue;
      const room = winding
        ? joint.length - (this.part.minRope ?? 1)
        : (this.part.maxRope ?? 3200) - joint.length;
      distance = Math.min(distance, Math.max(0, room));
    }
    if (turn && distance === 0)
      this.status = winding ? "Upper limit" : "Lower limit";
    return (Math.sign(turn) * distance) / this.radius;
  }
  move(turn: number, ropes: Map<M.Constraint, Link>) {
    this.angle += turn;
    const take = turn * this.radius * this.sign;
    let attached = false;
    for (const { joint, link } of this.lines) {
      if (!ropes.has(joint)) continue;
      joint.length -= take;
      link.length = joint.length;
      attached = true;
    }
    if (attached) this.wound += take;
  }
}
