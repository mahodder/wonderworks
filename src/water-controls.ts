import type { Run } from "./physics.ts";
import type { Part } from "./registry.ts";
import { local } from "./builder.ts";
import { filledPool } from "./reservoirs.ts";
import { inWater } from "./water.ts";
import { pipes, reservoir } from "./water-links.ts";

// The start point must be lower than the stop point, even in imported designs.
export function pumpLimits(p: Part) {
  const high = Math.max(5, Math.min(100, p.stopAt ?? 75));
  return { low: Math.max(0, Math.min(high - 5, p.startAt ?? 35)), high };
}

export class WaterControls {
  private probes: number[] = [];
  private pools: number[] = [];
  private pumps: number[] = [];
  private until = new Map<number, number>();
  wet = new Set<number>();
  // Record the input that actually started a pump or rang a bell.
  lowStarts = new Set<number>();
  alarms = new Set<number>();
  splashed(i: number, tick: number) {
    return (this.until.get(i) ?? 0) > tick;
  }
  inside = new Set<number>();
  stopped = new Set<number>();
  missing = new Set<number>();
  starts = new Map<number, number>();

  constructor(ps: Part[]) {
    ps.forEach((p, i) => {
      if (p.kind === "watercontact" || p.kind === "levelsensor")
        this.probes.push(i);
      if (p.kind === "pool" || reservoir(p.kind)) this.pools.push(i);
      if (p.kind === "pump" && p.autoFill) this.pumps.push(i);
    });
  }

  // Sample the settled water from the previous tick, before launching new drops.
  sample(r: Run) {
    const c = r.circuit;
    if (this.probes.length) {
      this.wet.clear();
      this.inside.clear();
      const pools = this.pools.flatMap((i) => {
        if (r.gone.has(i)) return [];
        const p = r.parts[i];
        if (p.kind === "pool") return c.active[i] ? [p] : [];
        return [filledPool(p, r.reservoirs.level(i)!)];
      });
      for (const i of this.probes) {
        if (r.gone.has(i)) continue;
        const p = r.parts[i];
        for (const pool of pools) {
          const [x, y] = local(pool, p.x, p.y);
          if (Math.abs(x) >= pool.w / 2 || Math.abs(y) >= pool.h / 2) continue;
          this.inside.add(i);
          if (inWater(pool, p.x, p.y)) this.wet.add(i);
        }
        if (p.kind === "levelsensor") {
          c.active[i] = this.inside.has(i) && this.wet.has(i) !== !!p.reverse;
        } else {
          // A splash bridges the two pads briefly. The drop keeps falling.
          if (
            r.machines.drops.some((d) => {
              const [x, y] = local(p, d.position.x, d.position.y);
              return (
                Math.abs(x) <= p.w * 0.36 + 6 && Math.abs(y) <= p.h * 0.3 + 6
              );
            })
          )
            this.until.set(i, r.ticks + 18);
          if (this.splashed(i, r.ticks)) this.wet.add(i);
          if (this.wet.has(i)) c.closed.add(i);
          else c.closed.delete(i);
        }
        c.count[i] = Number(this.wet.has(i));
      }
    }
    for (const i of this.pumps) {
      if (r.gone.has(i)) continue;
      const p = r.parts[i],
        link = pipes(p)[0];
      if (!link || r.gone.has(link.to) || !reservoir(r.parts[link.to].kind)) {
        this.missing.add(i);
        this.stopped.add(i);
      } else {
        const s = r.reservoirs.stores.get(link.to)!;
        const { low, high } = pumpLimits(p);
        const arriving = r.plumbing.streams.get(link)?.length ?? 0;
        // Count water already in the line so long hoses don't overfill a small tank.
        const stop = Math.max(1, Math.round((high * s.size) / 100));
        if (s.amount + arriving >= stop) this.stopped.add(i);
        else if (s.amount + arriving <= (low * s.size) / 100)
          this.stopped.delete(i);
        else if (r.ticks === 1) this.stopped.add(i);
      }
      if (this.stopped.has(i)) c.active[i] = false;
    }
  }
  record(r: Run, previous: boolean[]) {
    for (const i of this.probes) {
      const p = r.parts[i];
      if (p.kind !== "levelsensor" || !previous[i] || r.gone.has(i)) continue;
      for (const { type, to } of p.links ?? []) {
        if (type !== "wire" || previous[to] || !r.circuit.active[to]) continue;
        if (p.reverse && r.parts[to].kind === "pump") this.lowStarts.add(to);
        if (!p.reverse && r.circuit.wiredBells.has(to)) this.alarms.add(i);
      }
    }
    for (const i of this.pumps)
      if (!previous[i] && r.circuit.active[i])
        this.starts.set(i, 1 + (this.starts.get(i) ?? 0));
  }
}
