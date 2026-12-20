import { fitsBoard, portableSize } from "./builder.ts";
import { rotateGroup, translate } from "./graph.ts";
import { defs, rad, type Part } from "./registry.ts";
import type { Point } from "./edit-geometry.ts";
import type { BoardSize } from "./property-draft.ts";

export type Mode = "move" | "size" | "turn";
export type Anchor = "centre" | "left" | "right" | "top" | "bottom" | "group";
export type Axis = "free" | "x" | "y";
export function settings(p: Part) {
  return {
    part: p,
    mode: "move" as Mode,
    axis: "free" as Axis,
    step: 1,
    release: false,
    lock: false,
    anchor: "centre" as Anchor,
  };
}
export type Adjust = ReturnType<typeof settings>;
export const angleDisplay = (a: number) =>
  +(((a % 360) + 360) % 360).toFixed(6) % 360;

export function pivot(p: Part, anchor: Anchor, group: Part[] = [p]): Point {
  if (anchor === "group")
    return {
      x: group.reduce((n, q) => n + q.x, 0) / group.length,
      y: group.reduce((n, q) => n + q.y, 0) / group.length,
    };
  const dx = ((anchor === "left" ? -1 : anchor === "right" ? 1 : 0) * p.w) / 2;
  const dy = ((anchor === "top" ? -1 : anchor === "bottom" ? 1 : 0) * p.h) / 2;
  const a = rad(p.a);
  return {
    x: p.x + dx * Math.cos(a) - dy * Math.sin(a),
    y: p.y + dx * Math.sin(a) + dy * Math.cos(a),
  };
}

export function resizeAt(
  p: Part,
  key: "w" | "h",
  value: number,
  opt: Adjust,
  board: BoardSize,
  height = p.h,
) {
  if (!Number.isFinite(value) || value <= 0) return;
  const start = pivot(p, opt.anchor);
  const q = { ...p, h: height, [key]: value };
  if (defs[p.kind].round) q.h = q.w = value;
  else if (opt.lock) {
    if (key === "w") q.h = (p.h * value) / p.w;
    else q.w = (p.w * value) / p.h;
  }
  if (!portableSize(q, board)) return;
  const finish = pivot(q, opt.anchor);
  q.x += start.x - finish.x;
  q.y += start.y - finish.y;
  return fitsBoard([q], board) ? q : undefined;
}

export function dragSize(
  p: Part,
  key: "w" | "h",
  dx: number,
  dy: number,
  side: number,
  opt: Adjust,
  board: BoardSize,
) {
  const a = rad(p.a);
  const projected =
    key === "w"
      ? dx * Math.cos(a) + dy * Math.sin(a)
      : dy * Math.cos(a) - dx * Math.sin(a);
  const fixed = key === "w" ? ["left", "right"] : ["top", "bottom"];
  const factor = fixed.includes(opt.anchor) ? 1 : 2;
  return resizeAt(
    p,
    key,
    p[key] + Math.round(factor * side * projected),
    opt,
    board,
  );
}

export function adjustTurn(
  ps: Part[],
  ids: number[],
  p: Part,
  angle: number,
  opt: Adjust,
  board: BoardSize,
  start = ids.map((i) => ps[i]),
) {
  if (!Number.isFinite(angle)) return false;
  const centre = pivot(p, opt.anchor, start);
  return rotateGroup(ps, ids, centre, angle % 360, board, start, true);
}
export function adjustMove(
  group: Part[],
  dx: number,
  dy: number,
  axis: Axis,
  board: BoardSize,
  exact = false,
) {
  const next = group.map((p) => ({ ...p }));
  if (axis === "x") dy = 0;
  if (axis === "y") dx = 0;
  if (!Number.isFinite(dx + dy)) return false;
  translate(next, dx, dy, board);
  if (
    exact &&
    next.some(
      (p, i) =>
        Math.abs(p.x - group[i].x - dx) > 0.00001 ||
        Math.abs(p.y - group[i].y - dy) > 0.00001,
    )
  )
    return false;
  if (!next.some((q, i) => q.x !== group[i].x || q.y !== group[i].y))
    return false;
  next.forEach((q, i) => Object.assign(group[i], q));
  return true;
}
