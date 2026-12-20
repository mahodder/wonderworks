import { meshPair } from "./drives.ts";
import { endSnap } from "./precision.ts";
import { bound, clamp, edges, partBounds, portableSize } from "./builder.ts";
import { zones, type Part } from "./registry.ts";
import { dimensions } from "./board.ts";
type Board = ReturnType<typeof dimensions>;
// Prefer a nearby exact join to the grid. Evaluate distances against the raw
// pointer so a chain of near matches cannot drag the piece away from it.
export function align(
  p: Part,
  x: number,
  y: number,
  ps: Part[],
  skip: number[],
  grid: number,
  z: number,
  board: Board,
  previous?: { x: number; y: number; rim?: number },
) {
  const q = {
    ...p,
    x: Math.round(x / (grid || 1)) * (grid || 1),
    y: Math.round(y / (grid || 1)) * (grid || 1),
  };
  let labelX = "",
    labelY = "";
  let guideX = NaN,
    guideY = NaN;
  if (grid) {
    const [w, h] = edges(p);
    const range = clamp(8 / z, 4, 14);
    let bestX = range,
      bestY = range;
    const ignore = new Set(skip);
    ps.forEach((other, i) => {
      if (ignore.has(i) || zones.includes(other.kind)) return;
      const [u, v] = edges(other);
      const nearY = Math.abs(y - other.y) < h + v + range,
        nearX = Math.abs(x - other.x) < w + u + range;
      function checkX(target: number, line: number) {
        const d = Math.abs(target - x) - (previous?.x === target ? 4 / z : 0);
        if (d < bestX) {
          q.x = target;
          labelX = line === other.x ? "Centres aligned" : "Edges aligned";
          guideX = line;
          bestX = d;
        }
      }
      function checkY(target: number, line: number) {
        const d = Math.abs(target - y) - (previous?.y === target ? 4 / z : 0);
        if (d < bestY) {
          q.y = target;
          labelY = line === other.y ? "Centres aligned" : "Edges aligned";
          guideY = line;
          bestY = d;
        }
      }
      checkX(other.x, other.x);
      checkY(other.y, other.y);
      for (const side of [-1, 1]) {
        const ex = other.x + side * u,
          ey = other.y + side * v;
        if (nearY) checkX(ex + side * w, ex);
        if (nearX) checkY(ey + side * h, ey);
        if (nearY || nearX) {
          checkX(ex - side * w, ex);
          checkY(ey - side * h, ey);
        }
      }
    });
  }
  if (grid) {
    for (const k of ["x", "y"] as const) {
      const t = k === "x" ? "y" : "x",
        row = ps
          .filter(
            (o, i) =>
              !skip.includes(i) &&
              o.kind === p.kind &&
              Math.abs(o[t] - q[t]) < 2,
          )
          .sort((a, b) => a[k] - b[k]);
      for (let j = 1; j < row.length; j++) {
        const a = row[j - 1][k],
          b = row[j][k];
        for (const target of [2 * a - b, (a + b) / 2, 2 * b - a])
          if (
            Math.abs(target - (k === "x" ? x : y)) <
              Math.min(10, 6 / z) + (previous?.[k] === target ? 4 / z : 0) &&
            Math.abs(target - a) > 2
          ) {
            q[k] = target;
            if (k === "x") {
              guideX = target;
              labelX = "Equal spacing";
            } else {
              guideY = target;
              labelY = "Equal spacing";
            }
          }
      }
    }
  }
  const end =
    grid &&
    endSnap(p, x, y, ps, new Set(skip), clamp(12 / z, 6, 18), previous, 4 / z);
  if (end) {
    q.x = end.x;
    q.y = end.y;
    labelX = labelY = "Ends meet";
    guideX = end.ex;
    guideY = end.ey;
  }
  let rim = -1;
  if (grid && skip.length <= 1) {
    let best = clamp(12 / z, 6, 18);
    ps.forEach((other, i) => {
      if (skip.includes(i) || !meshPair(p, other)) return;
      const dx = x - other.x,
        dy = y - other.y,
        d = Math.hypot(dx, dy),
        radius = (p.w + other.w) / 2;
      const gap = Math.abs(d - radius) - (previous?.rim === i ? 4 / z : 0);
      if (!d || gap >= best) return;
      const trial = {
        ...q,
        x: other.x + (dx * radius) / d,
        y: other.y + (dy * radius) / d,
      };
      const { x: tx, y: ty } = trial;
      bound(trial, board);
      if (trial.x !== tx || trial.y !== ty) return;
      labelX = labelY = "Gears touch";
      rim = i;
      best = gap;
      q.x = tx;
      q.y = ty;
      guideX = other.x + (dx * other.w) / (2 * d);
      guideY = other.y + (dy * other.w) / (2 * d);
    });
  }
  const tx = q.x,
    ty = q.y;
  bound(q, board);
  return {
    part: q,
    labelX: q.x === tx && (!end || q.y === ty) ? labelX : "",
    labelY: q.y === ty && (!end || q.x === tx) ? labelY : "",
    rim,
    guideX: q.x === tx ? guideX : NaN,
    guideY: q.y === ty ? guideY : NaN,
  };
}
export function fitGroup(ps: Part[], board: Board) {
  if (!ps.length) return;
  const { x, y, w, h } = partBounds(ps);
  const scale = Math.min(1, board.width / w, board.height / h);
  if (
    ps.some(
      (p) => !portableSize({ ...p, w: p.w * scale, h: p.h * scale }, board),
    )
  )
    return false;
  for (const p of ps) {
    p.x = (p.x - x - w / 2) * scale + board.width / 2;
    p.y = (p.y - y - h / 2) * scale + board.height / 2;
    for (const l of p.links ?? []) if (l.length) l.length *= scale;
    p.w *= scale;
    p.h *= scale;
  }
  return true;
}
