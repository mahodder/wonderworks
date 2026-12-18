import M from "matter-js";
import { rad, type Part } from "./registry.ts";
const V = M.Vector;
export const masks = [1, 2, 4, 7, 3, 6, 5];
export function mix(bands: number[]) {
  return masks.indexOf(bands.reduce((bits, b) => bits | masks[b], 0));
}
export function right(p: Part) {
  return V.rotate({ x: p.mirror ? -1 : 1, y: 0 }, rad(p.a));
}
export const indices: Record<string, number> = {
  glassblock: 1.52,
  glass: 1.52,
  pool: 1.33,
};
// Unit normal faces into the incident medium. A negative discriminant means
// total internal reflection, leaving the ray inside the same material.
export function boundary(dir: M.Vector, normal: M.Vector, index: number) {
  const entering = V.dot(dir, normal) < 0;
  const n = entering ? normal : V.neg(normal);
  const ratio = entering ? 1 / index : index;
  const cos = -V.dot(dir, n),
    k = 1 - ratio * ratio * (1 - cos * cos);
  return k < 0
    ? V.add(dir, V.mult(n, 2 * cos))
    : V.add(V.mult(dir, ratio), V.mult(n, ratio * cos - Math.sqrt(k)));
}
export function curvePoint(p: Part, t: number) {
  const side = (p.kind === "concave" ? 1 : -1) * (p.mirror ? -1 : 1);
  return {
    x: side * p.w * Math.min(0.43, 0.24 * (p.strength ?? 1)) * (1 - 2 * t * t),
    y: t * p.h * 0.5,
  };
}
// The reflective strip and its artwork share the same quadratic arc.
export function curveHit(
  p: Part,
  origin: M.Vector,
  dir: M.Vector,
  limit: number,
) {
  const a = rad(p.a),
    o = V.rotate(V.sub(origin, p), -a),
    d = V.rotate(dir, -a);
  const h = p.h / 2,
    c = curvePoint(p, 0).x;
  const A = (2 * c * d.y * d.y) / (h * h),
    B = d.x + (4 * c * o.y * d.y) / (h * h),
    C = o.x - c + (2 * c * o.y * o.y) / (h * h);
  const disc = B * B - 4 * A * C;
  if (disc < 0) return;
  let hit;
  for (const t of Math.abs(A) < 1e-9
    ? [-C / B]
    : [(-B - Math.sqrt(disc)) / (2 * A), (-B + Math.sqrt(disc)) / (2 * A)]) {
    const y = o.y + t * d.y;
    if (t > 1e-5 && t <= limit && Math.abs(y) <= h) {
      limit = t;
      hit = {
        distance: t,
        normal: V.rotate(V.normalise({ x: 1, y: (4 * c * y) / (h * h) }), a),
      };
    }
  }
  return hit;
}
export function fibreLinks(ps: Part[]) {
  const links = new Map<number, number>(),
    last = new Map<number, number>();
  ps.forEach((p, i) => {
    if (p.kind !== "fibre") return;
    const ch = p.channel ?? 1,
      other = last.get(ch);
    if (other === undefined) last.set(ch, i);
    else {
      links.set(i, other);
      links.set(other, i);
      last.delete(ch);
    }
  });
  return links;
}
