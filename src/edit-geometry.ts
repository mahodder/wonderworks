import type { Adjust } from "./adjust.ts";
import { clamp, edges } from "./builder.ts";
import { rad, defs, type Part } from "./registry.ts";
import { vesselMinimum } from "./water-links.ts";

export type Point = { x: number; y: number };
export type Grip = Point & { side: number; edge: Point };
export type EditGesture = {
  kind: "move" | "size" | "rotate";
  height?: boolean;
  origin: Part;
  start: Part[];
  ids: number[];
  sides: number[];
  pointer: Point;
  warning: string;
};
export type Box = { left: number; right: number; top: number; bottom: number };
export const gripRadius = 22;
export function screenPoint(p: Point, view: Point & { z: number }) {
  return { x: view.x + p.x * view.z, y: view.y + p.y * view.z };
}

// All clearances are CSS pixels, independent of zoom and pixel density.
export function grips(
  p: Part,
  view: Point & { z: number },
  width: number,
  height: number,
  obstacles: Box[],
  sides?: number[],
  opt?: Adjust,
) {
  const center = screenPoint(p, view),
    a = rad(p.a);
  const points: Grip[] = [];
  const sizing = opt?.mode === "size";
  const count =
    opt?.mode === "turn" ? 1 : sizing && !defs[p.kind].round ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const ux = i === 1 ? Math.cos(a) : i === 2 ? -Math.sin(a) : Math.sin(a),
      uy = i === 1 ? Math.sin(a) : i === 2 ? Math.cos(a) : -Math.cos(a);
    const half = ((i === 1 ? p.w : p.h) * view.z) / 2;
    const along = (d: number) => ({
      x: center.x + ux * d,
      y: center.y + uy * d,
    });
    const limit = (v: number, max: number) =>
      clamp(v, gripRadius + 2, max - gripRadius - 2);
    const candidates = [1, -1].map((side) => {
      const edge = along(half * side),
        raw = along(Math.max(36, half + (i ? 22 : 32)) * side);
      return {
        side,
        edge,
        x: limit(raw.x, width),
        y: limit(raw.y, height),
        shift: Math.hypot(
          raw.x - limit(raw.x, width),
          raw.y - limit(raw.y, height),
        ),
      };
    });
    const clear = (q: Point) =>
      obstacles.every(
        (b) =>
          q.x + gripRadius < b.left ||
          q.x - gripRadius > b.right ||
          q.y + gripRadius < b.top ||
          q.y - gripRadius > b.bottom,
      ) &&
      points.every(
        (o, j) =>
          (sizing && j === 0) ||
          Math.hypot(o.x - q.x, o.y - q.y) >= 2 * gripRadius,
      ) &&
      Math.hypot(q.x - center.x, q.y - center.y) >= 30;
    const anchor = opt?.anchor;
    const forced =
      i === 1 && sizing
        ? anchor === "left"
          ? 1
          : anchor === "right"
            ? -1
            : 0
        : i === 2
          ? anchor === "top"
            ? 1
            : anchor === "bottom"
              ? -1
              : 0
          : i === 0 && opt?.mode === "turn"
            ? anchor === "top"
              ? -1
              : anchor === "bottom"
                ? 1
                : 0
            : 0;
    const side = sides?.[i] || forced;
    const options = side
      ? candidates.filter((q) => q.side === side)
      : candidates.sort((a, b) => a.shift - b.shift);
    let best = options.find(clear);
    // A long or zoomed part may span both edges, or sit beside a rope control.
    if (!best) {
      search: for (const distance of [48, 96, 144, 192]) {
        for (const q of options) {
          for (const [dx, dy] of [
            [-uy, ux],
            [uy, -ux],
            [ux * q.side, uy * q.side],
            [0, 1],
            [0, -1],
            [1, 0],
            [-1, 0],
          ]) {
            const offset = {
              ...q,
              x: limit(q.x + dx * distance, width),
              y: limit(q.y + dy * distance, height),
            };
            if (clear(offset)) {
              best = offset;
              break search;
            }
          }
        }
      }
    }
    points.push(best ?? options[0]);
  }
  return points;
}

export function resizeWidth(
  p: Part,
  dx: number,
  dy: number,
  side: number,
  board: { width: number; height: number },
) {
  const a = rad(p.a),
    delta = side * (Math.cos(a) * dx + Math.sin(a) * dy);
  const round = defs[p.kind].round;
  const min = vesselMinimum(p.kind),
    max = round ? 200 : Math.min(board.width, Math.max(500, p.w));
  const w = clamp(p.w + Math.round(2 * delta), min, max);
  const q = { ...p, w, h: round ? w : p.h };
  const [x, y] = edges(q);
  return 2 * x <= board.width + 1e-7 && 2 * y <= board.height + 1e-7
    ? q
    : undefined;
}

// Measure the turn from the grab point, including when the grip flipped below the part.
export function turnDelta(
  p: Part,
  grab: Point,
  now: Point,
  centre: Point = p,
  step = 5,
) {
  const angle = (q: Point) => Math.atan2(q.y - centre.y, q.x - centre.x);
  const change = ((angle(now) - angle(grab)) * 180) / Math.PI;
  const shortest = change - 360 * Math.round(change / 360);
  if (Math.abs(shortest) < step / 2) return 0;
  return Math.round((p.a + shortest) / step) * step - p.a;
}
