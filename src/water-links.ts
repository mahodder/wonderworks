import { rad, type Link, type LinkType, type Part } from "./registry.ts";

export const cylinder = (kind: string) =>
  kind === "ram" || kind === "hydrolift" || kind === "airpiston";
export const hydraulic = (kind: string) =>
  (kind !== "airpiston" && cylinder(kind)) ||
  kind === "watermotor" ||
  kind === "gauge";
export const reservoir = (kind: string) => kind === "tank" || kind === "basin";
export const vessel = (kind: string) =>
  reservoir(kind) || kind === "tipper" || kind === "bucket";
// Leave room for both walls, the drain switch and the level gauge.
// Keep the original size range for existing bucket designs.
export const vesselMinimum = (kind: string) =>
  cylinder(kind) ? 44 : reservoir(kind) ? 76 : kind === "tipper" ? 58 : 12;
export const waterLink = (type: LinkType) =>
  type === "tube" || type === "hose" || type === "overflow";
export const fluidLink = (type: LinkType) => type === "air" || waterLink(type);
export const lines = (p: Part) =>
  p.links?.filter((l) => fluidLink(l.type)) ?? [];
export const airOutlets = (k: string) =>
  k === "airsplit"
    ? 2
    : ["compressor", "airvalve", "airtank", "pressureswitch"].includes(k)
      ? 1
      : 0;
export const airInlet = (k: string) =>
  k !== "compressor" &&
  (airOutlets(k) > 0 ||
    [
      "airmotor",
      "airpiston",
      "airnozzle",
      "inflatable",
      "airlauncher",
      "airwhistle",
    ].includes(k));
export const airPart = (k: string) => k === "compressor" || airInlet(k);
export const outlets = (kind: string) =>
  kind === "junction" || reservoir(kind)
    ? 2
    : ["pump", "tap", "elbow", "funnel", "gauge"].includes(kind)
      ? 1
      : 0;
export const inlet = (kind: string) =>
  hydraulic(kind) ||
  reservoir(kind) ||
  ["tap", "elbow", "junction", "nozzle", "tipper", "drain"].includes(kind);
export function freeOutlet(p: Part, type: LinkType) {
  const links = pipes(p);
  if (reservoir(p.kind))
    return !links.some(
      (l) => (l.type === "overflow") === (type === "overflow"),
    );
  return type !== "overflow" && links.length < outlets(p.kind);
}
export const pipes = (p: Part) =>
  p.links?.filter((l) => waterLink(l.type)) ?? [];

// One inlet per fitting. Tracing upstream also excludes any return to an
// ancestor. To recirculate water, catch a free stream in a funnel.
function parents(ps: Part[]) {
  const upstream = new Map<Part, Part>();
  for (const p of ps) for (const l of lines(p)) upstream.set(ps[l.to], p);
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
    const links = lines(p);
    if (airPart(p.kind)) {
      if (
        links.length > airOutlets(p.kind) ||
        links.some((l) => l.type !== "air" || !airInlet(ps[l.to].kind))
      )
        return false;
    } else if (
      links.some((l) => l.type === "air") ||
      links.length > outlets(p.kind) ||
      (reservoir(p.kind)
        ? links.length === 2 &&
          (links[0].type === "overflow") === (links[1].type === "overflow")
        : links.some((l) => l.type === "overflow")) ||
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
export function port(p: Part, output: boolean, branch = 0, type?: LinkType) {
  if (output && type === "overflow") {
    const sign = p.mirror ? -1 : 1,
      s = Math.sin(rad(p.a)),
      c = Math.cos(rad(p.a));
    const h = (p.flip ? 1 : -1) * (p.h / 2 - 10);
    return {
      x: p.x + (sign * c * p.w) / 2 - s * h,
      y: p.y + (sign * s * p.w) / 2 + c * h,
      dx: sign * c,
      dy: sign * s,
    };
  }
  if (p.kind === "watermotor" || p.kind === "airmotor")
    return { x: p.x, y: p.y - p.h / 2, dx: 0, dy: -1 };
  if (cylinder(p.kind)) {
    const side = p.mirror ? -1 : 1;
    const dx = -side * Math.cos(rad(p.a)),
      dy = -side * Math.sin(rad(p.a));
    return { x: p.x + (dx * p.w) / 2, y: p.y + (dy * p.w) / 2, dx, dy };
  }
  if (airPart(p.kind)) {
    const vertical = ["airlauncher", "airnozzle", "inflatable"].includes(
      p.kind,
    );
    const x = vertical ? 0 : (output ? 1 : -1) * (p.mirror ? -1 : 1),
      y = vertical ? (p.flip ? -1 : 1) : 0;
    const v =
      output && p.kind === "airsplit"
        ? (((branch ? 1 : -1) * p.h) / 4) * (p.flip ? -1 : 1)
        : 0;
    const c = Math.cos(rad(p.a)),
      s = Math.sin(rad(p.a)),
      dx = x * c - y * s,
      dy = x * s + y * c,
      r = (vertical ? p.h : p.w) / 2;
    return { x: p.x + r * dx - s * v, y: p.y + r * dy + c * v, dx, dy };
  }
  const horizontal =
    p.kind === "tap" ||
    p.kind === "gauge" ||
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
  const a = port(p, true, lines(p).indexOf(link), link.type),
    b = port(q, false);
  const span = Math.hypot(b.x - a.x, b.y - a.y);
  const hose = link.type === "hose" || link.type === "air";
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
