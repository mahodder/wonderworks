import { rad, type Link, type LinkType, type Part } from "./registry.ts";

export const waterLink = (type: LinkType) => type === "tube" || type === "hose";
export const outlets = (kind: string) =>
  kind === "junction"
    ? 2
    : ["pump", "tap", "elbow", "funnel"].includes(kind)
      ? 1
      : 0;
export const inlet = (kind: string) =>
  ["tap", "elbow", "junction", "nozzle"].includes(kind);
export const pipes = (p: Part) =>
  p.links?.filter((l) => waterLink(l.type)) ?? [];

// One inlet per fitting. Tracing upstream also excludes any return to an
// ancestor. To recirculate water, catch a free stream in a funnel.
function parents(ps: Part[]) {
  const upstream = new Map<Part, Part>();
  for (const p of ps) for (const l of pipes(p)) upstream.set(ps[l.to], p);
  return upstream;
}
export function occupied(ps: Part[], p: Part) {
  const upstream = parents(ps);
  const used = new Set(upstream.keys());
  const seen = new Set<Part>();
  let q: Part | undefined = p;
  while (q && !seen.has(q)) {
    seen.add(q);
    used.add(q);
    q = upstream.get(q);
  }
  return used;
}

export function validWaterLinks(ps: Part[]) {
  const upstream = parents(ps);
  let count = 0;
  for (const p of ps) {
    const links = pipes(p);
    if (
      links.length > outlets(p.kind) ||
      links.some((l) => !inlet(ps[l.to].kind))
    )
      return false;
    count += links.length;
  }
  if (upstream.size !== count) return false;
  // Peel each chain once, including on long imported layouts.
  const done = new Set<Part>();
  for (const start of upstream.keys()) {
    const path = new Set<Part>();
    let p: Part | undefined = start;
    while (p && !done.has(p)) {
      if (path.has(p)) return false;
      path.add(p);
      p = upstream.get(p);
    }
    for (const q of path) done.add(q);
  }
  return true;
}

// Normals point out of the fitting, including on a mirrored or rotated part.
export function port(p: Part, output: boolean, branch = 0) {
  const horizontal =
    p.kind === "tap" ||
    (output && (p.kind === "junction" || p.kind === "elbow"));
  const sign = output && (p.kind !== "junction" || branch === 1) ? 1 : -1;
  const x = horizontal ? sign * (p.mirror ? -1 : 1) : 0;
  const y = horizontal ? 0 : sign * (p.flip ? -1 : 1);
  const s = Math.sin(rad(p.a)),
    c = Math.cos(rad(p.a));
  const dx = x * c - y * s,
    dy = x * s + y * c;
  const r = (horizontal ? p.w : p.h) / 2;
  return { x: p.x + r * dx, y: p.y + r * dy, dx, dy };
}

export function waterPath(p: Part, q: Part, link: Link) {
  const a = port(p, true, pipes(p).indexOf(link)),
    b = port(q, false);
  const span = Math.hypot(b.x - a.x, b.y - a.y);
  const hose = link.type === "hose";
  const reach = Math.min(hose ? 155 : 42, span * (hose ? 0.35 : 0.22));
  const sag = hose ? Math.min(100, span * 0.3) : 0;
  const u = { x: a.x + reach * a.dx, y: a.y + reach * a.dy + sag };
  const v = { x: b.x + reach * b.dx, y: b.y + reach * b.dy + sag };
  const point = (t: number) => {
    const s = 1 - t;
    return {
      x:
        s * s * s * a.x +
        3 * s * s * t * u.x +
        3 * s * t * t * v.x +
        t * t * t * b.x,
      y:
        s * s * s * a.y +
        3 * s * s * t * u.y +
        3 * s * t * t * v.y +
        t * t * t * b.y,
    };
  };
  return { a, b, u, v, point };
}
