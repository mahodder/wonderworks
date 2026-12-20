import { clamp } from "./builder.ts";
import M from "matter-js";
import type { Run } from "./physics.ts";
import { drives, zones, type Part } from "./registry.ts";

const coreRadius = (p: Part) => p.w * 0.235;
// First entry into the optical field or capture core along a unit ray.
export function laserEntry(
  hole: Part,
  origin: M.Vector,
  dir: M.Vector,
  radius = coreRadius(hole),
) {
  const dx = hole.x - origin.x,
    dy = hole.y - origin.y;
  const forward = dx * dir.x + dy * dir.y,
    side = dx * dir.y - dy * dir.x;
  const chordSq = radius ** 2 - side ** 2;
  if (chordSq < 0) return Infinity;
  const half = Math.sqrt(chordSq);
  return forward + half < 0 ? Infinity : Math.max(0, forward - half);
}
export const reach = (p: Part) => p.w * 2.25;
// Track the actual path after portals have moved their passengers. Check the
// segment, not just its ends, so fast shots cannot skip over a small core.
export class BlackHoles {
  ids: number[];
  floating: number[];
  lit = new Set<number>();
  width: number;
  height: number;
  passes: { hole: number; body: M.Body; x: number; y: number }[] = [];
  swallowed = new Map<number, number>();
  // Retain only short-lived drawing data. Captured parts no longer participate in physics.
  echoes: { index: number; hole: number; at: number }[] = [];
  constructor(ps: Part[], width: number, height: number) {
    this.floating = ps.flatMap((p, i) =>
      ["blackhole", "whitehole", "wormhole"].includes(p.kind) ? [i] : [],
    );
    this.width = width;
    this.height = height;
    this.ids = ps.flatMap((p, i) => (p.kind === "blackhole" ? [i] : []));
  }
  pull(r: Run) {
    this.passes.length = 0;
    for (const hole of this.floating) {
      // Keep free sensors weightless, even when the suction is switched off.
      const b = r.bodies[hole];
      if (!b.isStatic) {
        const g = r.engine.gravity;
        const force = -b.mass * (g.scale ?? 0.001);
        M.Body.applyForce(b, b.position, { x: g.x * force, y: g.y * force });
      }
      if (r.parts[hole].kind !== "blackhole" || !r.circuit.active[hole])
        continue;
      const p = r.parts[hole],
        range = reach(p),
        power = p.strength ?? 1;
      const attract = (body: M.Body) => {
        const x = body.position.x - b.position.x,
          y = body.position.y - b.position.y;
        const d = Math.hypot(x, y);
        if (d > range + (body.speed + r.bodies[hole].speed) * 0.5) return;
        this.passes.push({ hole, body, x, y });
        if (d >= range || d < 0.01) return;
        const f = (0.005 * power * (1 - (0.72 * d) / range)) / d;
        const drag = Math.min(0.00042, 0.00012 * power);
        M.Body.applyForce(body, body.position, {
          x: -body.mass * (x * f + body.velocity.x * drag),
          y: -body.mass * (y * f + body.velocity.y * drag),
        });
      };
      r.bodies.forEach((b, i) => {
        const k = r.parts[i].kind;
        if (
          !b.isStatic &&
          !r.gone.has(i) &&
          k !== "planet" &&
          !zones.includes(k) &&
          !drives.includes(k)
        )
          attract(b);
      });
      for (const b of r.factory.loose.keys()) attract(b);
      for (const b of r.machines.drops) attract(b);
      for (const shot of r.actions.balls) attract(shot.body);
      for (const shard of r.materials.shards) attract(shard.b);
    }
  }
  collect(r: Run) {
    // Sensors pass through the perimeter walls. Stop only the outward component.
    for (const i of this.floating) {
      const b = r.bodies[i];
      if (b.isStatic) continue;
      const radius = r.parts[i].w / 2;
      const { x, y } = b.position;
      const bx = clamp(x, radius, this.width - radius),
        by = clamp(y, radius, this.height - radius);
      if (x !== bx || y !== by) {
        const vx = x === bx ? b.velocity.x : 0,
          vy = y === by ? b.velocity.y : 0;
        M.Body.setPosition(b, { x: bx, y: by });
        M.Body.setVelocity(b, { x: vx, y: vy });
      }
    }
    while (this.echoes.length && r.ticks - this.echoes[0].at >= 16)
      this.echoes.shift();

    for (const { hole, body, x, y } of this.passes) {
      const p = r.parts[hole],
        i = body.plugin.index;
      if (!body.collisionFilter.mask || r.gone.has(i)) continue;
      const center = r.bodies[hole].position,
        dx = body.position.x - center.x - x,
        dy = body.position.y - center.y - y;
      const t = Math.min(
        1,
        Math.max(0, -(x * dx + y * dy) / (dx * dx + dy * dy || 1)),
      );
      if (Math.hypot(x + dx * t, y + dy * t) > coreRadius(p)) continue;
      if (r.science.arrivals.get(body) === r.ticks) continue;
      if (r.science.eject(r, hole, body)) {
        this.swallowed.set(hole, r.ticks);
        continue;
      }
      if (i !== undefined) {
        r.gone.add(i);
        if (this.echoes.length >= 32) this.echoes.shift();
        this.echoes.push({ index: i, hole, at: r.ticks });
        r.circuit.active[i] = false;
        r.circuit.echoes.delete(i);
        r.bursts.delete(i);
        const fist = r.actions.strokes.get(i);
        if (fist) {
          M.Composite.remove(r.engine.world, fist);
          r.actions.strokes.delete(i);
        }
      } else if (r.factory.loose.has(body)) {
        r.factory.remove(r, body);
      } else {
        body.collisionFilter.mask = 0;
        M.Composite.remove(r.engine.world, body);
        r.machines.drops = r.machines.drops.filter((b) => b !== body);
        r.actions.balls = r.actions.balls.filter((q) => q.body !== body);
        r.materials.shards = r.materials.shards.filter((q) => q.b !== body);
      }
      const last = this.swallowed.get(hole) ?? -100;
      if (r.ticks - last > 18) r.sound("gulp", 0.75, r.parts[hole].x);
      this.swallowed.set(hole, r.ticks);
    }
  }
}
