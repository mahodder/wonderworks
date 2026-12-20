import M from "matter-js";
import { defs, part, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";

const { Vector: V, Body, Composite } = M;
type Station = {
  index: number;
  inside: Set<M.Body>;
  until: number;
  queue: number;
};
export class Factory {
  loose = new Map<M.Body, Part>();
  private parcels: number[] = [];
  private feeders = new Map<number, number>();
  private stations: Station[] = [];
  stamped = 0;
  // Track individual boxes across a press, a scanner and final delivery.
  private printed = new WeakSet<M.Body>();
  private scans = new WeakMap<M.Body, Map<number, number>>();
  private routed = new WeakSet<M.Body>();
  late = new Set<number>();
  labels = [0, 0];
  printedDiamonds = 0;
  scannedDeliveries = 0;
  manualRouting = false;
  rejected = new Set<number>();
  jams = new Set<number>();
  constructor(ps: Part[]) {
    ps.forEach((p, i) => {
      if (p.kind === "parcel") this.parcels.push(i);
      if (p.kind === "feeder") this.feeders.set(i, 0);
      if (["reader", "stamper", "diverter", "dispatch"].includes(p.kind))
        this.stations.push({ index: i, inside: new Set(), until: 0, queue: 0 });
    });
  }
  // Moving cargo belongs to the running world only. Preserve all design indices.
  moving(r: Run) {
    if (!this.loose.size) return r;
    const parts = r.parts.slice(),
      bodies = r.bodies.slice();
    for (const [body, parcel] of this.loose) {
      Object.assign(parcel, body.position, { a: (body.angle * 180) / Math.PI });
      parts.push(parcel);
      bodies.push(body);
    }
    return { parts, bodies };
  }
  remove(r: Run, body: M.Body) {
    if (!this.loose.delete(body)) return;
    body.collisionFilter.mask = 0;
    const world = r.engine.world;
    Composite.remove(world, body);
    const bond = r.bonds.get(body);
    if (bond) {
      Composite.remove(world, bond);
      r.bonds.delete(body);
    }
    for (const [j, grip] of r.machines.grips)
      if (grip.bodyB === body) {
        Composite.remove(world, grip);
        r.machines.grips.delete(j);
      }
  }
  private feed(r: Run, i: number) {
    const p = r.parts[i],
      b = r.bodies[i],
      c = r.circuit;
    if (
      !c.active[i] ||
      c.count[i] >= (p.batchSize ?? 3) ||
      this.feeders.get(i)! > r.ticks
    )
      return;
    const axis = V.rotate({ x: 0, y: p.flip ? -1 : 1 }, b.angle),
      at = V.add(b.position, V.mult(axis, p.h / 2 + 26));
    const parcel = part("parcel", at.x, at.y);
    const box = M.Bodies.rectangle(at.x, at.y, parcel.w, parcel.h, {
      density: defs.parcel.density,
      friction: defs.parcel.friction,
      frictionAir: 0.002,
      angle: b.angle,
    });
    if (
      this.loose.size >= 64 ||
      M.Query.collides(
        box,
        Composite.allBodies(r.engine.world).filter(
          (o) => !o.isSensor && o !== b,
        ),
      ).length
    ) {
      this.jams.add(i);
      this.feeders.set(i, r.ticks + 12);
      return;
    }
    this.jams.delete(i);
    parcel.route = p.route === 2 ? c.count[i] % 2 : (p.route ?? 0);
    this.loose.set(box, parcel);
    Composite.add(r.engine.world, box);
    c.count[i]++;
    this.feeders.set(
      i,
      r.ticks + Math.round(120 * Math.max(0.3, p.delay ?? 1)),
    );
  }
  step(r: Run) {
    for (const i of this.feeders.keys()) this.feed(r, i);
    if (!this.stations.length) return;
    const c = r.circuit;
    for (const s of this.stations) {
      const i = s.index,
        p = r.parts[i],
        b = r.bodies[i];
      if (r.gone.has(i)) continue;
      const next = new Set<M.Body>();
      const visit = (body: M.Body, q: Part, index?: number) => {
        if (body.isStatic) return;
        const d = V.rotate(V.sub(body.position, b.position), -b.angle);
        if (Math.abs(d.x) > p.w / 2 || Math.abs(d.y) > p.h / 2) return;
        next.add(body);
        const matches = (p.route ?? 0) === (q.route ?? 0);
        if (p.kind === "reader") {
          if (matches) {
            s.until = r.ticks + 20;
            let times = this.scans.get(body);
            if (!times) this.scans.set(body, (times = new Map()));
            times.set(i, r.ticks);
          }
          return;
        }
        if (p.kind === "stamper") {
          if (c.active[i] && (q.route ?? 0) !== (p.route ?? 0)) {
            q.route = p.route ?? 0;
            this.stamped++;
            if (q.route === 1) this.printed.add(body);
            else this.printed.delete(body);
          }
          return;
        }
        if (p.kind === "dispatch") {
          if (!matches && p.route !== 2) {
            this.rejected.add(i);
            return;
          }
          this.rejected.delete(i);
          this.labels[q.route ?? 0]++;
          if (this.printed.has(body)) this.printedDiamonds++;
          if (this.routed.has(body)) this.scannedDeliveries++;
          if (index === undefined) {
            this.remove(r, body);
          } else r.gone.add(index);
          c.count[i]++;
          s.queue++;
          return;
        }
        if (!s.inside.has(body)) {
          if (c.toggles.has(i)) this.manualRouting = true;
          const scans = this.scans.get(body);
          if (scans)
            for (const reader of c.sources[i]) {
              const at = scans.get(reader);
              if (at === undefined) continue;
              // The diverter samples the previous tick, including the 20-tick tail.
              if (
                r.ticks - at < 21 &&
                c.active[i] !== (c.toggles.has(i) !== !!p.reverse)
              ) {
                this.routed.add(body);
                this.late.delete(reader);
              } else if (r.ticks - at >= 21) this.late.add(reader);
            }
          const velocity = V.rotate(
            { x: c.active[i] ? 5 : -5, y: p.flip ? -2 : 2 },
            b.angle,
          );
          Body.setVelocity(body, velocity);
          Body.setAngularVelocity(body, 0);
          c.count[i]++;
        }
      };
      for (const j of this.parcels)
        if (!r.gone.has(j)) visit(r.bodies[j], r.parts[j], j);
      for (const [body, q] of this.loose) visit(body, q);
      s.inside = next;
      if (p.kind === "reader") c.active[i] = s.until > r.ticks;
      if (p.kind === "dispatch") {
        // Keep a low tick between pulses, even if two parcels arrived together.
        if (s.queue && r.ticks > s.until) {
          s.queue--;
          s.until = r.ticks + 10;
        }
        c.active[i] = s.until > r.ticks;
      }
    }
  }
}
