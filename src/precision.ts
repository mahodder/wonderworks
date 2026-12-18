import { rad, defs, type Part } from "./registry.ts";
import { bound, clamp } from "./builder.ts";
import { subset } from "./connections.ts";
type Board = { width: number; height: number };
function fits(p: Part, b: Board) {
  const q = { ...p };
  bound(q, b);
  return Math.hypot(q.x - p.x, q.y - p.y) < 0.001;
}
export function pattern(
  ps: Part[],
  chosen: number[],
  board: Board,
  count: number,
  spacing: number,
  heading: number,
  bend: number,
) {
  const anchor = ps[chosen[0]],
    out: Part[] = [];
  let x = anchor.x,
    y = anchor.y;
  for (let i = 1; i < count; i++) {
    const a = rad(heading + (i - 1) * bend),
      s = Math.sin(rad(i * bend)),
      c = Math.cos(rad(i * bend));
    x += Math.cos(a) * spacing;
    y += Math.sin(a) * spacing;
    const copy = subset(ps, chosen, ps.length + out.length);
    for (const p of copy) {
      const dx = p.x - anchor.x,
        dy = p.y - anchor.y;
      p.x = x + c * dx - s * dy;
      p.y = y + s * dx + c * dy;
      p.a = (p.a + i * bend) % 360;
      if (copy.length > 1) p.group = Date.now() + i;
      else delete p.group;
    }
    if (!copy.every((p) => fits(p, board))) break;
    out.push(...copy);
  }
  return out;
}
export function arrange(group: Part[], mode: string, board: Board) {
  const axis = mode.endsWith("x") ? "x" : "y";
  const sorted = group.slice().sort((a, b) => a[axis] - b[axis]);
  const low = sorted[0][axis],
    high = sorted.at(-1)![axis];
  const targets = sorted.map((p, i) => ({
    ...p,
    [axis]: mode.startsWith("line")
      ? group[0][axis]
      : low + ((high - low) * i) / (group.length - 1),
  }));
  if (!targets.every((p) => fits(p, board))) return false;
  sorted.forEach((p, i) => Object.assign(p, targets[i]));
  return true;
}
export function endSnap(
  p: Part,
  x: number,
  y: number,
  ps: Part[],
  skip: Set<number>,
  range: number,
) {
  if (defs[p.kind].round || p.w < 2 * p.h) return;
  let best;
  for (const [i, q] of ps.entries()) {
    if (skip.has(i) || q.w < 2 * q.h || defs[q.kind].round) continue;
    for (const f of [-1, 1])
      for (const g of [-1, 1]) {
        const ex = q.x + ((f * q.w) / 2) * Math.cos(rad(q.a)),
          ey = q.y + ((f * q.w) / 2) * Math.sin(rad(q.a));
        const tx = ex - ((g * p.w) / 2) * Math.cos(rad(p.a)),
          ty = ey - ((g * p.w) / 2) * Math.sin(rad(p.a)),
          d = Math.hypot(x - tx, y - ty);
        if (d < range) {
          best = { x: tx, y: ty, ex, ey };
          range = d;
        }
      }
  }
  return best;
}
export function ropePath(
  a: { x: number; y: number },
  b: { x: number; y: number },
  length?: number,
) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy);
  if (!length || length <= d + 0.1) return [a, b];
  const sag = clamp(Math.sqrt(length * length - d * d) * 0.45, 0, 500);
  return Array.from({ length: 17 }, (_, i) => {
    const t = i / 16;
    return {
      x:
        a.x +
        dx * t +
        4 * t * (1 - t) * sag * (d ? Math.abs(dy / d) * 0.45 : 0),
      y: a.y + dy * t + 4 * t * (1 - t) * sag,
    };
  });
}
