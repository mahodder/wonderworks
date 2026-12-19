import M from "matter-js";
import type { Part, Link } from "./registry.ts";
import type { Run } from "./physics.ts";
import { local } from "./builder.ts";
import { inlet, pipes, port, waterPath } from "./water-links.ts";

type Drop = { power: number; rim?: number };
type Transit = Drop & {
  from: number;
  link: Link;
  progress: number;
  step: number;
};

// One pump beat or captured droplet makes one trip. Only free drops are
// physical bodies. No constraints or travelling water enter the design.
export class Plumbing {
  private pumps: number[] = [];
  private routes = new Map<number, Link[]>();
  private next = new Set<number>();
  private credit = new Map<number, number>();
  funnels: number[] = [];
  dry = new Set<number>();
  caught = new Set<number>();
  gravityJets = new Set<number>();
  sprayed = new Set<number>();
  blocked = new Set<number>();
  uphill = new Set<number>();
  delivered = new Map<Link, number>();
  streams = new Map<Link, Transit[]>();
  private travelling: Transit[] = [];

  constructor(ps: Part[]) {
    ps.forEach((p, i) => {
      if (p.kind === "pump") this.pumps.push(i);
      if (p.kind === "funnel") this.funnels.push(i);
      if (inlet(p.kind)) this.dry.add(i);
      const links = pipes(p);
      if (links.length) this.routes.set(i, links);
    });
    for (const links of this.routes.values())
      for (const l of links) this.dry.delete(l.to);
  }

  private send(r: Run, i: number, water: Drop) {
    const p = r.parts[i],
      links = this.routes.get(i);
    if (p.kind === "tap") {
      if (!r.circuit.active[i]) {
        this.blocked.add(i);
        return;
      }
      const credit = (this.credit.get(i) ?? 0) + (p.strength ?? 1);
      const pass = credit >= 1 - 1e-8;
      this.credit.set(i, pass ? credit - 1 : credit);
      if (!pass) return;
    }
    if (links) {
      // Alternate, never copy, an incoming drop at a T.
      const branch = this.next.has(i) ? 1 : 0;
      if (links.length === 2) {
        if (branch) this.next.delete(i);
        else this.next.add(i);
      }
      const link = links[branch];
      if (r.gone.has(link.to) || this.travelling.length >= 2048) return;
      const path = waterPath(p, r.parts[link.to], link);
      let length = 0,
        prev: M.Vector = path.a;
      for (let j = 1; j <= 12; j++) {
        const point = path.point(j / 12);
        length += Math.hypot(point.x - prev.x, point.y - prev.y);
        prev = point;
      }
      this.travelling.push({
        from: i,
        link,
        progress: 0,
        step: 1 / Math.max(4, Math.ceil(length / (7 * Math.sqrt(water.power)))),
        power: water.power,
        rim: water.rim,
      });
      return;
    }
    // Preserve the original unconnected pump, whose flip was cosmetic.
    const outlet = port(
      p.kind === "pump" && p.flip ? { ...p, flip: false } : p,
      true,
    );
    let speed = 4 * water.power;
    if (p.kind === "nozzle")
      speed = Math.min(20, 9 * Math.sqrt(water.power) * (p.strength ?? 1));
    if (water.rim !== undefined) {
      // A funnel has no pump. Its free end must be below the catch.
      const fall = outlet.y - water.rim;
      if (fall <= 0) {
        this.uphill.add(i);
        return;
      }
      this.uphill.delete(i);
      if (p.kind === "nozzle") this.gravityJets.add(i);
      speed = Math.min(speed, Math.sqrt(0.5 * fall));
    }
    if (p.kind === "nozzle") this.sprayed.add(i);
    const { x, y, dx, dy } = outlet;
    const drop = M.Bodies.circle(x + 8 * dx, y + 8 * dy, 6, {
      density: 0.001,
      restitution: 0.08,
      friction: 0.02,
      frictionAir: 0.002,
    });
    M.Body.setVelocity(drop, { x: dx * speed, y: dy * speed });
    drop.collisionFilter.category = 2;
    const drops = r.machines.drops;
    drops.push(drop);
    M.Composite.add(r.engine.world, drop);
    if (drops.length > 64) M.Composite.remove(r.engine.world, drops.shift()!);
  }

  step(r: Run) {
    if (!this.pumps.length && !this.funnels.length) return;
    if (!this.routes.size && !this.funnels.length && r.ticks % 12 !== 0) return;
    for (const i of this.blocked)
      if (r.circuit.active[i] || r.gone.has(i)) this.blocked.delete(i);
    // Advance the old list first. Crossing a fitting always starts a fresh
    // trip on the next tick, irrespective of placement order.
    const previous = this.travelling;
    this.travelling = [];
    for (const d of previous) {
      const target = d.link.to;
      if (r.gone.has(d.from) || r.gone.has(target)) continue;
      d.progress += d.step;
      if (d.progress < 1 - 1e-8) this.travelling.push(d);
      else {
        this.delivered.set(d.link, (this.delivered.get(d.link) ?? 0) + 1);
        this.send(r, target, d);
      }
    }
    const drops = r.machines.drops;
    for (const i of this.funnels) {
      if (r.gone.has(i)) continue;
      const p = r.parts[i],
        rim = port(p, false);
      for (let j = drops.length - 1; j >= 0; j--) {
        const b = drops[j];
        const [x, y] = local(p, b.position.x, b.position.y);
        const depth = p.h / 2 + (p.flip ? -y : y);
        if (
          depth < -3 ||
          depth > p.h / 2 ||
          Math.abs(x) > p.w * 0.46 ||
          (b.velocity.x - r.bodies[i].velocity.x) * rim.dx +
            (b.velocity.y - r.bodies[i].velocity.y) * rim.dy >=
            0
        )
          continue;
        drops.splice(j, 1);
        b.collisionFilter.mask = 0;
        M.Composite.remove(r.engine.world, b);
        if (!this.caught.has(i)) r.sound("splash", 0.65, p.x);
        this.caught.add(i);
        this.send(r, i, { power: 1, rim: b.position.y });
      }
    }
    if (r.ticks % 12 === 0)
      for (const i of this.pumps)
        if (!r.gone.has(i) && r.circuit.active[i])
          this.send(r, i, { power: r.parts[i].strength ?? 1 });
    this.streams.clear();
    for (const d of this.travelling) {
      let stream = this.streams.get(d.link);
      if (!stream) this.streams.set(d.link, (stream = []));
      stream.push(d);
    }
  }
}
