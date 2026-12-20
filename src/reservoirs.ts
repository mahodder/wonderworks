import { surface, type Pool } from "./water.ts";
import M from "matter-js";
import { local } from "./builder.ts";
import { rad, type Part } from "./registry.ts";
import { reservoir, vessel } from "./water-links.ts";
import type { Run } from "./physics.ts";

export const capacity = (p: Part) =>
  Math.max(1, Math.round(((p.w - 24) * (p.h - 12)) / 800));

// For a tilted open rectangle water above the lower lip runs out.
// First the empty space is triangular, then the remaining water is.
function retained(p: Part) {
  const a = rad(p.a),
    up = Math.cos(a) * (p.flip ? -1 : 1);
  if (up <= 0 || p.w <= 24 || p.h <= 12) return 0;
  const slope = (Math.abs(Math.sin(a)) * (p.w - 24)) / (up * (p.h - 12));
  return slope <= 1 ? 1 - slope / 2 : 0.5 / slope;
}

export function filledPool(p: Part, fraction: number) {
  const w = p.w - 24,
    h = p.h - 12,
    offset = p.flip ? 6 : -6,
    a = rad(p.a);
  const x = p.x - offset * Math.sin(a),
    y = p.y + offset * Math.cos(a);
  return {
    ...p,
    w,
    h,
    x,
    y,
    surfaceY: y + surface(w, h, a, Math.min(1, fraction)),
  };
}

type Store = {
  amount: number;
  size: number;
  dry: number;
  angle: number;
  credit: number;
  cycle: number;
  tips: number;
  spilled: number;
  released: number;
  received: number;
  work: number;
};

export class Reservoirs {
  stores = new Map<number, Store>();
  drains = new Map<number, number>();
  pools: Pool[] = [];
  private infinite: number[] = [];

  constructor(r: Run) {
    r.parts.forEach((p, i) => {
      if (p.kind === "pool") this.infinite.push(i);
      if (p.kind === "drain") this.drains.set(i, 0);
      if (!vessel(p.kind)) return;
      const size = capacity(p);
      const s = {
        size,
        amount: Math.round((size * (p.initialWater ?? 0)) / 100),
        dry: r.bodies[i].mass,
        angle: r.bodies[i].angle,
        credit: 0,
        cycle: 0,
        tips: 0,
        spilled: 0,
        released: 0,
        received: 0,
        work: 120 * Math.round((size * (p.initialWater ?? 0)) / 100),
      };
      this.stores.set(i, s);
      this.load(r, i, s);
      if (reservoir(p.kind) && s.amount)
        this.pools.push(filledPool(p, s.amount / s.size));
    });
  }

  level(i: number) {
    const s = this.stores.get(i);
    return s ? s.amount / s.size : undefined;
  }
  private load(r: Run, i: number, s: Store) {
    const b = r.bodies[i],
      mass = s.dry + 0.8 * s.amount;
    if (!b.isStatic && mass !== b.mass) M.Body.setMass(b, mass);
  }
  accept(r: Run, i: number, work = 120) {
    if (this.drains.has(i)) {
      this.drains.set(i, this.drains.get(i)! + 1);
      return;
    }
    const s = this.stores.get(i)!;
    if (!s.received) r.sound("splash", 0.8, r.parts[i].x);
    s.received++;
    s.work += work;
    s.amount++;
    if (r.parts[i].kind === "bucket") r.machines.buckets.add(i);
  }

  private collect(r: Run, i: number, grate: boolean) {
    const p = r.parts[i],
      drops = r.machines.drops;
    for (let j = drops.length - 1; j >= 0; j--) {
      const d = drops[j],
        [x, y] = local(p, d.position.x, d.position.y);
      if (
        Math.abs(x) > p.w / 2 - (grate ? 0 : 11) ||
        Math.abs(y) > p.h / 2 - (grate ? 0 : 9)
      )
        continue;
      drops.splice(j, 1);
      d.collisionFilter.mask = 0;
      M.Composite.remove(r.engine.world, d);
      this.accept(r, i, d.plugin.work ?? 120);
    }
  }

  private tip(r: Run, i: number, s: Store) {
    const p = r.parts[i],
      b = r.bodies[i];
    if (!s.cycle && s.amount >= s.size) {
      s.cycle = 1;
      s.angle = b.angle;
      r.sound("click", 0.7, p.x);
    }
    if (!s.cycle) return;
    const phase = Math.min(1, s.cycle / 42, (100 - s.cycle) / 42);
    const angle =
      s.angle +
      ((p.mirror ? -1 : 1) * rad(104) * (1 - Math.cos(phase * Math.PI))) / 2;
    M.Body.setAngle(b, angle);
    p.a = (angle * 180) / Math.PI;
    if (s.cycle === 58) s.tips++;
    s.cycle = s.cycle === 100 ? 0 : s.cycle + 1;
  }

  private spill(r: Run, i: number, s: Store, count: number) {
    const p = r.parts[i],
      a = rad(p.a),
      sn = Math.sin(a),
      cs = Math.cos(a);
    const side = Math.abs(sn) < 0.01 ? (p.mirror ? -1 : 1) : Math.sign(sn);
    const x = side * (p.w / 2 + 8),
      y = (p.flip ? 1 : -1) * (p.h / 2 + 7);
    const lip = { x: p.x + cs * x - sn * y, y: p.y + sn * x + cs * y };
    const work = s.work / s.amount;
    s.work = Math.max(0, s.work - work * count);
    s.amount -= count;
    s.spilled += count;
    // Bound the work even when a very large imported container overturns.
    for (let n = 0; n < Math.min(Math.floor(count), 64); n++) {
      if (
        reservoir(p.kind) &&
        Math.abs(sn) < 0.01 &&
        r.plumbing.release(r, i, true, p.y - p.h / 2, work)
      )
        continue;
      r.plumbing.emit(
        r,
        lip.x,
        lip.y,
        side * (1.25 + (n % 4) * 0.3),
        1.25,
        work,
      );
    }
  }

  step(r: Run) {
    if (!this.stores.size && !this.drains.size) return;
    this.pools.length = 0;
    for (const i of this.drains.keys())
      if (!r.gone.has(i)) this.collect(r, i, true);
    for (const [i, s] of this.stores) {
      if (r.gone.has(i)) continue;
      const p = r.parts[i],
        b = r.bodies[i];
      this.collect(r, i, false);
      // Original Water zones can still flood a dipped bucket.
      if (
        p.kind === "bucket" &&
        !b.isStatic &&
        s.amount < s.size &&
        this.infinite.some(
          (j) =>
            r.circuit.active[j] &&
            !r.gone.has(j) &&
            [-1, 1].some((sign) => {
              const rim = M.Vector.add(
                b.position,
                M.Vector.rotate(
                  { x: sign * p.w * 0.44, y: (p.flip ? 1 : -1) * p.h * 0.46 },
                  b.angle,
                ),
              );
              const pool = r.parts[j];
              const [x, y] = local(pool, rim.x, rim.y);
              return Math.abs(x) < pool.w / 2 && Math.abs(y) < pool.h / 2;
            }),
        )
      )
        s.amount = Math.min(s.size, s.amount + s.size * 0.012);
      if (p.kind === "tipper") this.tip(r, i, s);
      if (reservoir(p.kind) && r.circuit.active[i] && s.amount > 0) {
        s.credit += p.drainRate ?? 15;
        if (s.credit >= 120) {
          s.credit -= 120;
          const waterline = filledPool(p, s.amount / s.size).surfaceY;
          const work = s.work / s.amount;
          if (r.plumbing.release(r, i, false, waterline, work)) {
            s.work = Math.max(0, s.work - work);
            s.amount--;
            s.released++;
          }
        }
      }
      const allowed = Math.ceil(retained(p) * s.size - 1e-7);
      if (s.amount > allowed) this.spill(r, i, s, s.amount - allowed);
      this.load(r, i, s);
      if (reservoir(p.kind) && s.amount && p.w > 24 && p.h > 12) {
        this.pools.push(filledPool(p, s.amount / s.size));
      }
    }
  }
}
