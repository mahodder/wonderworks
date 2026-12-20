import M from "matter-js";
import type { Run } from "./physics.ts";
import { drives, zones, type Part } from "./registry.ts";
import { clamp } from "./builder.ts";
const { Body, Vector: V } = M;
export const planetReach = (p: Part) => p.w * 2.6;
export const throat = (p: Part) => p.w * 0.34;
export class Science {
  orbitTicks = new Map<number, number>();
  fields: number[] = [];
  planets: number[] = [];
  gates: number[] = [];
  exits: number[] = [];
  arrivals = new WeakMap<M.Body, number>();
  previous = new Map<M.Body, M.Vector>();
  constructor(ps: Part[]) {
    ps.forEach(({ kind }, i) => {
      if (kind === "forcefield" || kind === "gate") this.fields.push(i);
      if (kind === "planet") this.planets.push(i);
      if (kind === "wormhole") this.gates.push(i);
      if (kind === "whitehole") this.exits.push(i);
    });
  }
  // Physics and optics share the same powered routes for this tick.
  routes = new Map<number, number>();
  prepare(r: Run) {
    this.routes.clear();
    if (this.gates.length > 1) {
      const channels = new Map<number, number[]>();
      for (const i of this.gates) {
        if (!r.circuit.active[i]) continue;
        const channel = r.parts[i].channel ?? 1;
        const group = channels.get(channel) ?? [];
        group.push(i);
        channels.set(channel, group);
      }
      for (const group of channels.values()) {
        if (group.length > 1)
          group.forEach((i, n) =>
            this.routes.set(i, group[(n + 1) % group.length]),
          );
      }
    }
    for (const i of this.fields) {
      const b = r.bodies[i];
      b.isSensor =
        r.parts[i].kind === "gate" ? r.circuit.active[i] : !r.circuit.active[i];
      b.collisionFilter.mask = b.isSensor ? 0 : 0xffffffff;
    }
  }
  before(r: Run) {
    if (!this.planets.length && !this.gates.length) return;
    this.previous.clear();
    // Count uninterrupted ticks inside a field with tangential motion.
    for (const [j] of this.orbitTicks)
      if (r.gone.has(j)) this.orbitTicks.delete(j);
    const affect = (b: M.Body) => {
      if (b.isStatic || b.isSensor) return;
      if (this.gates.length) this.previous.set(b, { ...b.position });
      let localGravity = false,
        orbiting = false;
      for (const i of this.planets) {
        if (!r.circuit.active[i]) continue;
        const p = r.parts[i],
          delta = V.sub(r.bodies[i].position, b.position),
          distance = V.magnitude(delta);
        if (distance > planetReach(p) || distance < 1) continue;
        const accel =
          0.0025 *
          (p.strength ?? 1) *
          (p.w / Math.max(distance, p.w * 0.6)) ** 2;
        const inward = V.mult(delta, 1 / distance);
        if (!localGravity) {
          // Only give a stationary satellite a starting push at the beginning of a run.
          if (r.ticks === 1 && p.assist !== false && b.speed < 0.01) {
            const speed = (Math.sqrt(accel * distance) * 1000) / 60;
            Body.setVelocity(b, { x: inward.y * speed, y: -inward.x * speed });
          }
          // Replace workshop gravity inside the orbit and offset air drag.
          const drag = b.frictionAir * (60 / 1000) ** 2;
          Body.applyForce(b, b.position, {
            x: b.mass * b.velocity.x * drag,
            y:
              b.mass *
              (b.velocity.y * drag -
                (r.fields.weightless.has(b) ? 0 : r.engine.gravity.y * 0.001)),
          });
          r.fields.weightless.add(b);
          localGravity = true;
        }
        if (distance > p.w * 0.75 && Math.abs(V.cross(inward, b.velocity)) > 1)
          orbiting = true;
        Body.applyForce(b, b.position, V.mult(inward, b.mass * accel));
      }
      const j = b.plugin.index;
      if (j !== undefined) {
        if (orbiting) this.orbitTicks.set(j, (this.orbitTicks.get(j) ?? 0) + 1);
        else this.orbitTicks.delete(j);
      }
    };
    r.bodies.forEach((b, i) => {
      const k = r.parts[i].kind;
      if (
        !r.gone.has(i) &&
        !drives.includes(k) &&
        !zones.includes(k) &&
        k !== "planet"
      )
        affect(b);
    });
    for (const b of r.factory.loose.keys()) affect(b);
    for (const b of r.machines.drops) affect(b);
    for (const q of r.actions.balls) affect(q.body);
    for (const q of r.materials.shards) affect(q.b);
  }
  // Match one-way outlets by channel. With no outlet a black hole still consumes.
  outlet(r: Run, hole: number) {
    const out = this.exits.find(
      (i) => (r.parts[i].channel ?? 1) === (r.parts[hole].channel ?? 1),
    );
    if (out === undefined) return;
    const p = r.parts[out],
      direction = V.rotate({ x: p.mirror ? -1 : 1, y: 0 }, r.bodies[out].angle);
    return { out, p, direction };
  }
  eject(r: Run, hole: number, b: M.Body) {
    const exit = this.outlet(r, hole);
    if (!exit) return false;
    const { out, p, direction } = exit;
    this.move(r, b, out, V.mult(direction, p.w * 0.45));
    Body.setVelocity(b, V.mult(direction, 10 * (p.strength ?? 1)));
    return true;
  }
  move(r: Run, b: M.Body, out: number, offset: M.Vector) {
    const pos = V.add(r.bodies[out].position, offset);
    const halfW = (b.bounds.max.x - b.bounds.min.x) / 2,
      halfH = (b.bounds.max.y - b.bounds.min.y) / 2;
    Body.setPosition(b, {
      x: clamp(pos.x, halfW, r.holes.width - halfW),
      y: clamp(pos.y, halfH, r.holes.height - halfH),
    });
    this.arrivals.set(b, r.ticks);
    r.sound("portal", 0.52, pos.x);
  }
  transfer(r: Run) {
    if (!this.routes.size) return;
    for (const [body, start] of this.previous) {
      if (
        !body.collisionFilter.mask ||
        r.gone.has(body.plugin.index) ||
        this.arrivals.get(body) === r.ticks
      )
        continue;
      const velocity = V.sub(body.position, start);
      const speedSq = V.dot(velocity, velocity);
      for (const [i, out] of this.routes) {
        const p = r.parts[i],
          delta = V.sub(r.bodies[i].position, start),
          radius = throat(p);
        const t = clamp(V.dot(delta, velocity) / (speedSq || 1), 0, 1);
        if (V.magnitude(V.sub(delta, V.mult(velocity, t))) > radius) continue;
        // A body already in the exit must leave it before entering again.
        if (this.arrivals.has(body) && V.magnitude(delta) <= radius) continue;
        this.move(
          r,
          body,
          out,
          V.mult(V.normalise(body.velocity), r.parts[out].w * 0.36),
        );
        break;
      }
    }
  }
}
