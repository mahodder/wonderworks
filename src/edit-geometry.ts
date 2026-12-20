import { clamp, edges } from "./builder.ts";
import { rad, defs, type Part } from "./registry.ts";
import { vesselMinimum } from "./water-links.ts";

export type Point = { x: number; y: number };
export type Grip = Point & { side: number; edge: Point };
export type EditGesture = {
  kind: "move" | "size" | "rotate";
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
) {
  const center = screenPoint(p, view),
    a = rad(p.a);
  const points: Grip[] = [];
  for (let i = 0; i < 2; i++) {
    const ux = i ? Math.cos(a) : Math.sin(a),
      uy = i ? Math.sin(a) : -Math.cos(a);
    const half = ((i ? p.w : p.h) * view.z) / 2;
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
      points.every((o) => Math.hypot(o.x - q.x, o.y - q.y) >= 2 * gripRadius) &&
      Math.hypot(q.x - center.x, q.y - center.y) >= 30;
    const options = sides
      ? candidates.filter((q) => q.side === sides[i])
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
export function turnDelta(p: Part, grab: Point, now: Point) {
  const angle = (q: Point) => Math.atan2(q.y - p.y, q.x - p.x);
  const change = ((angle(now) - angle(grab)) * 180) / Math.PI;
  const shortest = change - 360 * Math.round(change / 360);
  if (Math.abs(shortest) < 2.5) return 0;
  return Math.round((p.a + shortest) / 5) * 5 - p.a;
}
