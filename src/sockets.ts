import { rad, defs, type Part, type Link, type LinkType } from "./registry.ts";
import { bound, local, clamp } from "./builder.ts";
export const adjustable = (type: LinkType) =>
  ["rope", "rod", "coil", "hinge", "chain"].includes(type);
export function offset(p: Part, f = 0) {
  const a = rad(p.a) + (p.h > p.w ? Math.PI / 2 : 0),
    r = (f * Math.max(p.w, p.h)) / 2;
  return { x: r * Math.cos(a), y: r * Math.sin(a) };
}
export function anchor(p: Part, f = 0) {
  const v = offset(p, f);
  return { x: p.x + v.x, y: p.y + v.y };
}
export function slots(p: Part, type: LinkType) {
  if (type === "rod" && p.kind === "motor") return [-0.75, 0, 0.75];
  return adjustable(type) && !defs[p.kind].round && Math.max(p.w, p.h) >= 80
    ? [-1, -0.5, 0, 0.5, 1]
    : [0];
}
export function snapSocket(p: Part, type: LinkType, x: number, y: number) {
  const [u, v] = local(p, x, y),
    f = 2 * (p.w >= p.h ? u / p.w : v / p.h);
  return slots(p, type).reduce(
    (a, b) => (Math.abs(f - b) < Math.abs(f - a) ? b : a),
    0,
  );
}
export function handle(p: Part, l: Link, q: Part) {
  const a = anchor(p, l.from),
    b = anchor(q, l.end);
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, length: l.length ?? d };
}
export function transform(
  ps: Part[],
  ids: number[],
  scale: number,
  angle: number,
  board: { width: number; height: number },
) {
  const group = ids.map((i) => ps[i]);
  const center = (k: "x" | "y") =>
    group.reduce((s, p) => s + p[k], 0) / group.length;
  const x = center("x"),
    y = center("y"),
    c = Math.cos(rad(angle)) * scale,
    s = Math.sin(rad(angle)) * scale;
  const output = group.map((p) => {
    const dx = p.x - x,
      dy = p.y - y;
    const q = structuredClone(p);
    Object.assign(q, {
      x: x + c * dx - s * dy,
      y: y + s * dx + c * dy,
      a: (p.a + angle) % 360,
      w: p.w * scale,
      h: p.h * scale,
    });
    for (const l of q.links ?? [])
      if (l.length && ids.includes(l.to))
        l.length = clamp(l.length * scale, 1, 3200);
    return q;
  });
  if (
    output.some((q) => {
      const r = { ...q };
      bound(r, board);
      return (
        q.frozen ||
        q.locked ||
        Math.min(q.w, q.h) < 12 ||
        q.w > (defs[q.kind].round ? 200 : board.width) ||
        q.h > board.height ||
        Math.hypot(q.x - r.x, q.y - r.y) > 0.0001
      );
    })
  )
    return false;
  ids.forEach((id, i) => Object.assign(ps[id], output[i]));
  return true;
}
