import M from "matter-js";
import { clamp } from "./builder.ts";
import { defs, rad, type Part } from "./registry.ts";

// A logic tick stays at 120 Hz. Only subdivide the Matter solve, preserving
// forces for the full tick (Matter clears them at the end of each update).
export function integrate(engine: M.Engine, dt: number, limit: number) {
  const bs = M.Composite.allBodies(engine.world);
  let travel = 0;
  for (const b of bs) {
    if (b.isStatic) continue;
    const spin = b.circleRadius
      ? 0
      : (Math.abs(b.angularVelocity) *
          Math.max(
            b.bounds.max.x - b.bounds.min.x,
            b.bounds.max.y - b.bounds.min.y,
          )) /
        2;
    travel = Math.max(travel, ((b.speed + spin) * dt) / (1000 / 60));
  }
  const steps = clamp(Math.ceil(travel / limit), 1, 10);
  if (steps === 1) {
    M.Engine.update(engine, dt);
    return;
  }
  const forces = bs
    .filter((b) => b.force.x || b.force.y || b.torque)
    .map((b) => ({ b, x: b.force.x, y: b.force.y, torque: b.torque }));
  for (let i = 0; i < steps; i++) {
    if (i)
      for (const { b, x, y, torque } of forces) {
        b.force.x = x;
        b.force.y = y;
        b.torque = torque;
      }
    M.Engine.update(engine, dt / steps);
  }
}

// Intersect the part's projected footprint with the water in pool coordinates.
export function immersion(p: Part, pool: Part, x: number, y: number) {
  const a = rad(p.a - pool.a),
    c = Math.abs(Math.cos(a)),
    s = Math.abs(Math.sin(a));
  const round = defs[p.kind].round;
  const w = round ? p.w : p.w * c + p.h * s,
    h = round ? p.h : p.h * c + p.w * s;
  const overlap = (d: number, size: number, span: number) =>
    clamp(
      ((size + span) / 2 - Math.abs(d)) / size,
      0,
      Math.min(1, span / size),
    );
  return overlap(x, w, pool.w) * overlap(y, h, pool.h);
}
