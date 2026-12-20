import { Water } from "./water.ts";
import { exposure } from "./interactions.ts";
import type { Run } from "./physics.ts";
import M from "matter-js";
import { zones, type Part } from "./registry.ts";
import { local } from "./builder.ts";
const { Body } = M;
export class Fields {
  origins: { x: number; y: number }[];
  private cooldown = new WeakMap<M.Body, number>();
  phases: number[];
  portals: number[];
  gravity: number;
  constructor(ps: Part[], gravity = 1) {
    this.gravity = gravity;
    this.origins = ps.map(({ x, y }) => ({ x, y }));
    this.phases = ps.map(() => 0);
    this.portals = ps.flatMap((p, i) => (p.kind === "portal" ? [i] : []));
  }
  weightless = new Set<M.Body>();
  water = new Water();
  waterStep(r: Run) {
    const pools = r.parts.filter(
      (p, i) => p.kind === "pool" && r.circuit.active[i] && !r.gone.has(i),
    );
    pools.push(...r.reservoirs.pools);
    if (!pools.length && !this.water.fill.size) return;
    for (const [b, parcel] of r.factory.loose)
      this.water.apply(
        parcel,
        b,
        pools,
        this.weightless.has(b) ? 0 : this.gravity,
      );
    r.bodies.forEach((b, i) => {
      if (b.isStatic || b.isSensor || r.gone.has(i)) return;
      if (["tank", "basin"].includes(r.parts[i].kind)) return;
      this.water.apply(
        r.parts[i],
        b,
        pools,
        this.weightless.has(b) ? 0 : this.gravity,
      );
    });
  }
  step(
    run: Run,
    ps: Part[],
    bs: M.Body[],
    on: boolean[],
    gone: Set<number>,
    tick: number,
    sound: (k: string, p: number, x?: number, mass?: number) => void,
  ) {
    this.weightless.clear();
    ps.forEach((p, i) => {
      if (gone.has(i)) return;
      const k = p.kind,
        b = bs[i],
        factor = (p.strength ?? 1) * (p.reverse ? -1 : 1),
        s = Math.sin(b.angle),
        c = Math.cos(b.angle);
      if (k === "gate") {
        b.isSensor = on[i];
        b.collisionFilter.mask = on[i] ? 0 : 0xffffffff;
        return;
      }
      if (k === "lift" || k === "piston") {
        const origin = this.origins[i],
          lift = k === "lift";
        const prev = this.phases[i];
        const capacity = 24 * (p.strength ?? 1);
        const load = (run.contacts.get(b) ?? []).reduce(
          (m, { other }) => m + (other.isStatic ? 0 : other.mass),
          0,
        );
        if (on[i])
          this.phases[i] +=
            0.014 * (p.strength ?? 1) * Math.max(0, 1 - load / capacity);
        const dist =
          (1 - Math.cos(this.phases[i])) *
          (lift ? 100 : 45) *
          (p.reverse ? -1 : 1);
        const target = { x: origin.x + s * dist, y: origin.y - c * dist };
        const solids = M.Composite.allBodies(run.engine.world).filter(
          (o) => o !== b && o.isStatic && !o.isSensor && o.collisionFilter.mask,
        );
        const start = { ...b.position };
        const depth = () =>
          M.Query.collides(b, solids).reduce((sum, c) => sum + c.depth, 0);
        const was = depth();
        Body.setPosition(b, target);
        const blocked = depth() > was + 0.001;
        Body.setPosition(b, start);
        if (blocked) {
          this.phases[i] = prev;
          Body.setVelocity(b, { x: 0, y: 0 });
          return;
        }
        Body.setVelocity(b, {
          x: (target.x - b.position.x) * 2,
          y: (target.y - b.position.y) * 2,
        });
        Body.setPosition(b, target);
        return;
      }
      if (!on[i]) return;
      if (k === "pool" || k === "car" || k === "robot") return;
      if (k === "bubble" && !b.isStatic)
        Body.applyForce(b, b.position, {
          x: b.mass * 0.0002 * Math.sin(tick * 0.04),
          y: -b.mass * 0.00117,
        });
      if (
        ["blackhole", "wormhole", "whitehole"].includes(k) ||
        !zones.includes(k)
      )
        return;
      ps.forEach((q, j) => {
        const o = bs[j];
        if (i === j || o.isStatic || gone.has(j)) return;
        const [x, y] = local(p, o.position.x, o.position.y);
        if (Math.abs(x) > p.w / 2 || Math.abs(y) > p.h / 2) return;
        if (["float", "vortex", "orbit", "repel"].includes(k)) {
          const dx = p.x - o.position.x,
            dy = p.y - o.position.y,
            d = Math.max(20, Math.hypot(dx, dy)),
            f = (0.002 * o.mass) / d;
          if (
            k === "float" &&
            ["blackhole", "wormhole", "whitehole"].includes(q.kind)
          )
            return;
          if (k === "float") {
            if (this.weightless.has(o)) return;
            this.weightless.add(o);
            Body.applyForce(o, o.position, {
              x: 0,
              y: -this.gravity * 0.001 * o.mass,
            });
          } else
            Body.applyForce(
              o,
              o.position,
              k === "vortex"
                ? { x: -dy * f, y: dx * f }
                : {
                    x: dx * f * (k === "repel" ? -1 : 1),
                    y: dy * f * (k === "repel" ? -1 : 1),
                  },
            );
          return;
        }
        if (k === "wind" && q.kind === "windmill") {
          run.wind.catchMill(i, j);
          Body.setAngularVelocity(o, 0.07 * factor);
        }
        if (k === "portal") {
          if ((this.cooldown.get(o) ?? 0) > tick || this.portals.length < 2)
            return;
          const dst =
            ps[
              this.portals[(this.portals.indexOf(i) + 1) % this.portals.length]
            ];
          Body.setPosition(o, { x: dst.x, y: dst.y });
          this.cooldown.set(o, tick + 60);
          sound("portal", 0.6, dst.x);
        } else if (k === "wind") {
          const air = exposure(q, o, { x: c, y: s });
          Body.applyForce(o, o.position, {
            x: c * 0.0015 * factor * o.mass * air,
            y: s * 0.0015 * factor * o.mass * air,
          });
        } else if (k === "gravity")
          Body.applyForce(o, o.position, {
            x: s * 0.002 * factor * o.mass,
            y: -c * 0.002 * factor * o.mass,
          });
        else
          Body.setVelocity(o, {
            x: o.velocity.x * 0.92,
            y: o.velocity.y * 0.92,
          });
      });
    });
  }
}
