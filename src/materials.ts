import M from "matter-js";
import { defs } from "./registry.ts";
import type { Run } from "./physics.ts";
import { clamp } from "./builder.ts";
const { Body, Vector: V, Composite } = M;
// Per-surface losses supplement the part's editable Bounce and Rolling drag.
export const surfaces: Record<string, [number, number]> = {
  plank: [0.96, 0.14],
  wood: [0.96, 0.14],
  ice: [1, 0.012],
  cube: [1, 0.012],
  beam: [1, 0.045],
  stone: [0.99, 0.1],
  steel: [1, 0.04],
  glass: [1, 0.05],
  grip: [0.74, 0.95],
  foam: [0.92, 0.65],
  hay: [0.32, 1.8],
  yarn: [0.53, 1.4],
  cork: [0.76, 0.6],
  rubber: [1, 0.32],
  tennis: [1, 0.24],
  raft: [0.9, 0.25],
  sticky: [0, 2],
  rail: [1, 0.03],
  platform: [0.98, 0.18],
};
export function pointSpeed(b: M.Body, at: M.Vector) {
  const w = Body.getAngularVelocity(b),
    v = Body.getVelocity(b);
  return {
    x: v.x - w * (at.y - b.position.y),
    y: v.y + w * (at.x - b.position.x),
  };
}
export class Materials {
  pads = new Map<number, { tick: number; depth: number }>();
  compression(i: number, tick: number) {
    const hit = this.pads.get(i);
    if (!hit) return 0;
    const age = tick - hit.tick;
    return age < 22
      ? hit.depth *
          Math.sin((Math.PI * (age + 1)) / 23) *
          Math.exp(-age * 0.055)
      : 0;
  }
  impact(r: Run, pair: M.Pair, a: M.Body, b: M.Body) {
    const c = pair.collision;
    let speed = 0;
    for (const point of c.supports.slice(
      0,
      (c as M.Collision & { supportCount: number }).supportCount,
    )) {
      if (point)
        speed = Math.max(
          speed,
          V.dot(V.sub(pointSpeed(b, point), pointSpeed(a, point)), c.normal),
        );
    }
    const pa = r.parts[a.plugin.index],
      pb = r.parts[b.plugin.index];
    if (pa && pb && c.supports[0])
      r.animation.impacts.add(
        r.ticks,
        c.supports[0],
        c.normal,
        speed,
        pa,
        pb,
        b.isStatic || (!a.isStatic && b.mass > a.mass),
      );
    const loss =
      (surfaces[pa?.kind]?.[0] ?? 1) * (surfaces[pb?.kind]?.[0] ?? 1);
    const bounce = (body: M.Body) => {
      const p = r.parts[body.plugin.index];
      return p ? (p.bounce ?? defs[p.kind].bounce) : body.restitution;
    };
    pair.restitution =
      speed < 1 ? 0 : Math.min(0.98, Math.max(bounce(a), bounce(b)) * loss);
    for (const [pad, o, p] of [
      [a, b, pa],
      [b, a, pb],
    ] as const) {
      if (
        p &&
        speed > 0.65 &&
        p.kind !== "spring" &&
        p.kind !== "waterwheel" &&
        (p.kind !== "rubber" || (!pad.isStatic && speed > 1))
      ) {
        const normal = c.normal,
          sign = pad === a ? 1 : -1;
        r.animation.hit(
          pad.plugin.index,
          r.ticks,
          Math.min(1, speed / 12),
          Math.atan2(sign * normal.y, sign * normal.x),
          V.rotate(
            V.sub(c.supports[0] ?? o.position, pad.position),
            -pad.angle,
          ),
        );
      }
      if (p?.kind !== "spring" || o.isStatic) continue;
      const top = V.rotate({ x: 0, y: p.flip ? 1 : -1 }, pad.angle);
      const front = V.dot(top, c.normal) * (pad === a ? -1 : 1) > 0.85;
      if (!front) {
        pair.restitution = Math.min(pair.restitution, 0.38);
        continue;
      }
      if (speed > 0.5) {
        const dx = o.position.x - pad.position.x,
          dy = o.position.y - pad.position.y;
        const offset =
          (dx * Math.cos(pad.angle) + dy * Math.sin(pad.angle)) *
          (p.mirror ? -1 : 1);
        r.animation.hit(
          pad.plugin.index,
          r.ticks,
          clamp((speed * Math.sqrt(o.mass)) / 12, 0.12, 1),
          clamp(offset / (p.w / 2), -0.94, 0.94),
        );
        this.pads.set(pad.plugin.index, {
          tick: r.ticks,
          depth: clamp((speed * Math.sqrt(o.mass)) / 12, 0.12, 1),
        });
      }
      if (p.powered === false)
        pair.restitution =
          speed < 1.5 ? 0 : bounce(pad) * (0.67 + 0.28 * bounce(o)) * loss;
    }
    const reduced = 1 / Math.max(0.0001, a.inverseMass + b.inverseMass);
    return {
      speed: speed * 0.5,
      severity: speed * 0.5 * Math.sqrt(Math.min(4, reduced)),
    };
  }

  shards: { b: M.Body; expires: number; wood?: boolean }[] = [];
  splashes: { x: number; y: number; t: number }[] = [];
  forces = new Map<number, M.Vector>();
  wheelHits = new Map<number, number>();
  breakCrate(r: Run, index: number, striker: M.Body, severity: number) {
    const p = r.parts[index],
      ball = r.parts[striker.plugin.index];
    if (
      severity < 6 ||
      !ball ||
      !["bowl", "steel"].includes(ball.kind) ||
      striker.isStatic ||
      striker.speed < 6 ||
      p.fixed ||
      p.locked ||
      p.frozen ||
      p.links?.length ||
      r.parts.some((q) => q.links?.some((l) => l.to === index))
    )
      return false;
    // Keep the ball moving through the centre and scatter six wooden slats.
    const b = r.bodies[index];
    for (const side of [-1, 1])
      for (const row of [-1, 0, 1]) {
        if (this.shards.length >= 64) break;
        const start = V.add(
          b.position,
          V.rotate({ x: side * p.w * 0.34, y: row * p.h * 0.29 }, b.angle),
        );
        const slat = M.Bodies.rectangle(
          start.x,
          start.y,
          Math.min(12, p.w * 0.17),
          Math.min(24, p.h * 0.24),
          {
            angle: b.angle,
            density: 0.00045,
            restitution: 0.32,
            friction: 0.45,
          },
        );
        Body.setVelocity(
          slat,
          V.add(
            V.mult(b.velocity, 0.6),
            V.rotate({ x: side * (3.2 + row), y: row * 2 - 3 }, b.angle),
          ),
        );
        Body.setAngularVelocity(slat, side * (0.08 + 0.05 * row));
        this.shards.push({ b: slat, expires: r.ticks + 480, wood: true });
        Composite.add(r.engine.world, slat);
      }
    return true;
  }
  breakGlass(r: Run, index: number) {
    const b = r.bodies[index],
      p = r.parts[index],
      n = Math.min(12, Math.ceil(p.w / 14));
    for (let i = 0; i < n; i++) {
      const start = V.add(
        b.position,
        V.rotate({ x: ((i + 0.5) / n - 0.5) * p.w, y: 0 }, b.angle),
      );
      const shard = M.Bodies.polygon(
        start.x,
        start.y,
        3,
        Math.min(9, (p.w / n) * 0.5),
        { density: 0.0004, restitution: 0.25, friction: 0.52, angle: i * 2.3 },
      );
      Body.setVelocity(
        shard,
        V.add(b.velocity, { x: Math.sin(i * 7) * 2, y: -1 - (i % 4) }),
      );
      Body.setAngularVelocity(shard, Math.cos(i) * 0.16);
      this.shards.push({ b: shard, expires: r.ticks + 480 });
      Composite.add(r.engine.world, shard);
    }
  }
  contact(r: Run, drop: M.Body, other: M.Body) {
    if (
      drop.collisionFilter.category !== 2 ||
      other.collisionFilter.category === 2
    )
      return;
    if (drop.speed > 2 && this.splashes.length < 36)
      this.splashes.push({ ...drop.position, t: r.ticks });
    const i = other.plugin.index;
    if (r.parts[i]?.kind !== "waterwheel" || other.isStatic) return;
    r.power.supplyShaft(i, (drop.plugin.work ?? 120) / 12, 12);
    drop.plugin.work = 0;
    const arm = V.sub(drop.position, other.position);
    const impulse = (V.cross(arm, drop.velocity) * drop.mass) / other.inertia;
    Body.setAngularVelocity(
      other,
      clamp(other.angularVelocity + impulse * 42, -0.095, 0.095),
    );
    this.wheelHits.set(i, r.ticks);
    r.animation.hit(i, r.ticks, drop.speed, Math.atan2(arm.y, arm.x));
  }
  before(r: Run) {
    this.forces.clear();
    for (const [i, b] of r.bodies.entries()) {
      if (b.isStatic || r.gone.has(i)) continue;
      const rolling =
        r.parts[i].rolling ?? surfaces[r.parts[i].kind]?.[1] ?? 0.08;
      if (rolling && b.circleRadius && !b.plugin.axle) {
        const contact = r.contacts.get(b)?.find(({ other }) => !other.isSensor);
        if (contact) {
          const { other, normal } = contact;
          const resistance =
            surfaces[r.parts[other.plugin.index]?.kind]?.[1] ?? 0.12;
          const loss = Math.min(0.12, rolling * 0.008 * (0.6 + resistance * 4));
          const tangent = V.perp(normal),
            speed = V.dot(b.velocity, tangent);
          Body.setAngularVelocity(b, b.angularVelocity * (1 - loss));
          Body.setVelocity(b, V.sub(b.velocity, V.mult(tangent, speed * loss)));
        }
      }
      if (b.force.x || b.force.y) this.forces.set(i, { ...b.force });
    }
    // Local pressure between neighbouring drops keeps pooled streams spreading.
    const drops = r.machines.drops;
    for (let i = 0; i < drops.length; i++)
      for (let j = 0; j < i; j++) {
        const a = drops[i],
          b = drops[j],
          x = a.position.x - b.position.x,
          y = a.position.y - b.position.y;
        if (Math.abs(x) > 17 || Math.abs(y) > 17) continue;
        const d = Math.hypot(x, y);
        if (d > 17 || d < 0.01) continue;
        const f = (0.000003 * (17 - d)) / d;
        Body.applyForce(a, a.position, { x: x * f, y: y * f });
        Body.applyForce(b, b.position, { x: -x * f, y: -y * f });
      }
    while (this.splashes.length && r.ticks - this.splashes[0].t > 40)
      this.splashes.shift();
    while (this.shards.length > 64 || this.shards[0]?.expires <= r.ticks)
      Composite.remove(r.engine.world, this.shards.shift()!.b);
  }
}
