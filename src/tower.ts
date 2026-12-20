import type { Run } from "./physics.ts";

// Track each support separately. A block elsewhere on the board cannot add
// height, interrupt a hold or inherit the time from a different stack.
export class Tower {
  private holds = new Map<number, { support: number; ticks: number }>();
  measure(r: Run, stack: number[]) {
    const blocks = new Set(stack);
    const base = new Map<number, number>();
    const next = new Map<number, { support: number; ticks: number }>();
    let score = 0,
      height = 0,
      streak = 0;
    const still = (i: number) =>
      r.bodies[i].speed < 0.15 && Math.abs(r.bodies[i].angularVelocity) < 0.01;
    // Visit lower supports first. A shelf can support a stack but does not count as height.
    for (const i of stack.sort((a, b) => r.parts[b].y - r.parts[a].y)) {
      const body = r.bodies[i];
      if (!still(i)) continue;
      let bottom = 0,
        support = -1;
      for (const { other, normal } of r.contacts.get(body) ?? []) {
        const j = other.plugin.index;
        if (
          !blocks.has(j) ||
          normal.y > -0.5 ||
          r.parts[j].y <= r.parts[i].y ||
          !still(j)
        )
          continue;
        const y = base.get(j) ?? other.bounds.max.y;
        if (y > bottom) {
          bottom = y;
          support = j;
        }
      }
      if (support < 0) continue;
      base.set(i, bottom);
      const old = this.holds.get(i);
      const ticks = Math.min(
        old?.support === support ? old.ticks + 1 : 1,
        next.get(support)?.ticks ?? Infinity,
      );
      next.set(i, { support, ticks });
      const span = Math.max(0, Math.floor(bottom - body.bounds.min.y));
      if (ticks >= 360) score = Math.max(score, span);
      if (span > height) {
        height = span;
        streak = ticks;
      }
    }
    this.holds = next;
    return { score, height, streak };
  }
}
