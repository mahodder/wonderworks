import { type Part, type Link } from "./registry.ts";
import { anchor } from "./sockets.ts";
import { fluidLink, waterPath } from "./water-links.ts";
import { ropePath } from "./precision.ts";
import { wirePoint } from "./link-art.ts";
import type { Run } from "./physics.ts";
export type Edge = { source: number; index: number; link: Link };
type Point = { x: number; y: number };
export function edges(ps: Part[]) {
  return ps.flatMap((p, source) =>
    (p.links ?? []).map((link, index) => ({ source, index, link })),
  );
}
export function paths(
  ps: Part[],
  { source, link: l }: Edge,
  r?: Run,
): Point[][] {
  const p = ps[source],
    q = ps[l.to];
  if (!p || !q || r?.gone.has(source) || r?.gone.has(l.to)) return [];
  const a = anchor(p, l.from),
    b = anchor(q, l.end);
  if (fluidLink(l.type)) {
    const { point } = waterPath(p, q, l);
    return [Array.from({ length: 33 }, (_, i) => point(i / 32))];
  }
  if (r?.chains.links.has(l)) return [r.chains.points(l, ps)];
  if (l.type === "rope") return [ropePath(a, b, l.length)];
  const dx = b.x - a.x,
    dy = b.y - a.y,
    len = Math.hypot(dx, dy) || 1;
  const offset = (o: Point, n: number) => ({
    x: o.x - (dy * n) / len,
    y: o.y + (dx * n) / len,
  });
  if (l.type === "drive" && l.belt)
    return [-1, 1].map((s) => [
      offset(a, s * p.w * 0.33),
      offset(b, s * q.w * 0.33 * (l.belt === "crossed" ? -1 : 1)),
    ]);
  if (l.type === "wire")
    return [
      Array.from({ length: 33 }, (_, i) => {
        const pt = wirePoint(len, i / 32);
        return offset(
          { x: a.x + (dx * pt.x) / len, y: a.y + (dy * pt.x) / len },
          pt.y,
        );
      }),
    ];
  return [[a, b]];
}
export function lineHits(ps: Part[], x: number, y: number, z: number, r?: Run) {
  return edges(ps).filter((edge) =>
    paths(ps, edge, r).some((points) =>
      points.some((p, i) => {
        if (!i) return false;
        const a = points[i - 1],
          dx = p.x - a.x,
          dy = p.y - a.y;
        const t = Math.max(
          0,
          Math.min(
            1,
            ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy || 1),
          ),
        );
        return (
          Math.hypot(x - a.x - t * dx, y - a.y - t * dy) <
          10 / z +
            (fluidLink(edge.link.type) ? 8 : edge.link.type === "coil" ? 7 : 2)
        );
      }),
    ),
  );
}
export function drawTrace(
  c: CanvasRenderingContext2D,
  ps: Part[],
  z: number,
  links: Edge[],
  focus: number,
  r?: Run,
) {
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  for (const edge of links)
    for (const path of paths(ps, edge, r)) {
      c.beginPath();
      for (const p of path) c.lineTo(p.x, p.y);
      c.strokeStyle = "#09263399";
      c.lineWidth = 9 / z;
      c.stroke();
      c.strokeStyle = "#fff59a";
      c.lineWidth = 4 / z;
      c.stroke();
      for (const end of [path[0], path[path.length - 1]]) {
        c.beginPath();
        c.arc(end.x, end.y, 8 / z, 0, Math.PI * 2);
        c.stroke();
      }
    }
  const p = ps[focus];
  if (p && !r?.gone.has(focus)) {
    c.translate(p.x, p.y);
    c.rotate((p.a * Math.PI) / 180);
    c.strokeStyle = "#7effd8";
    c.lineWidth = 4 / z;
    c.strokeRect(
      -p.w / 2 - 6 / z,
      -p.h / 2 - 6 / z,
      p.w + 12 / z,
      p.h + 12 / z,
    );
  }
  c.restore();
}
