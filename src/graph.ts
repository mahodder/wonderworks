import {
  inlet,
  freeOutlet,
  waterLink,
  occupied,
  fluidLink,
  airOutlets,
  airInlet,
  lines,
} from "./water-links.ts";
import {
  drives,
  generates,
  electrical,
  manualControl,
  sendsPower,
  carriesPower,
  takesPower,
  type Part,
  type LinkType,
} from "./registry.ts";
import { bound } from "./builder.ts";

export function possible(p: Part, q: Part, type: LinkType) {
  if (type === "air")
    return p !== q && airInlet(q.kind) && lines(p).length < airOutlets(p.kind);
  if (waterLink(type)) return p !== q && inlet(q.kind) && freeOutlet(p, type);
  if (p.kind === "pulley" && type === "rope")
    return !q.fixed || q.kind === "pulley";
  if (type === "chain" || type === "rope") return true;
  if (type === "wire" && q.kind === "battery")
    return (
      generates(p.kind) ||
      manualControl(p.kind) ||
      (electrical.includes(p.kind) &&
        p.kind !== "cell" &&
        p.kind !== "capacitor")
    );
  if (
    type === "wire" &&
    (manualControl(q.kind) || electrical.includes(q.kind)) &&
    !carriesPower(p.kind)
  )
    return false;
  if (type === "wire")
    return sendsPower.includes(p.kind) && takesPower.includes(q.kind);
  if (type === "drive")
    return drives.includes(p.kind) && (!q.fixed || q.kind === "winch");
  return !p.fixed || !q.fixed;
}
// Keep legacy designs playable. Warn before editing an unsupported link.
// Fluid port counts and directions have already been checked during decode.
export function unsupportedLink(ps: Part[]) {
  for (const from of ps)
    for (const l of from.links ?? []) {
      const to = ps[l.to];
      if (!fluidLink(l.type) && !possible(from, to, l.type))
        return { from, to };
    }
}
export function targets(ps: Part[], p: Part, type: LinkType) {
  const used = fluidLink(type) ? occupied(ps, p) : undefined;
  return (q: Part) => p !== q && !used?.has(q) && possible(p, q, type);
}
// A rope has to start at the drum or pulley to wind or share its length.
// Wires and belts may have two meaningful directions. A rod needs only one.
export function pairOptions(ps: Part[], ids: number[]) {
  const links: { type: LinkType; source: number; target: number }[] = [];
  const [a, b] = ids;
  if (
    ids.length !== 2 ||
    a === b ||
    ids.some((i) => !ps[i] || ps[i].locked || ps[i].frozen)
  )
    return links;
  const exists = (i: number, j: number, k: LinkType) =>
    ps[i].links?.some((l) => l.to === j && l.type === k);
  for (const type of [
    "tube",
    "hose",
    "air",
    "overflow",
    "wire",
    "drive",
    "rope",
    "chain",
    "coil",
    "rod",
    "hinge",
  ] as const) {
    const directed = fluidLink(type) || type === "wire" || type === "drive";
    if (!directed && (exists(a, b, type) || exists(b, a, type))) continue;
    const winding = (i: number) => ["winch", "pulley"].includes(ps[i].kind);
    const sources =
      type === "rope" && winding(b) && !winding(a) ? [b, a] : [a, b];
    for (const source of sources) {
      const target = source === a ? b : a;
      if (
        !targets(ps, ps[source], type)(ps[target]) ||
        exists(source, target, type)
      )
        continue;
      links.push({ type, source, target });
      if (!directed) break;
    }
  }
  return links;
}
// A direct feed in parallel will keep the device on. Offer an explicit,
// undoable change instead of silently moving the player's existing wires.
export function routesThrough(ps: Part[], control: number) {
  const q = ps[control];
  if (!q || !manualControl(q.kind) || q.locked || q.frozen) return [];
  const targets = new Set(
    q.links?.filter((l) => l.type === "wire").map((l) => l.to),
  );
  const options: { supply: number; target: number; second?: number }[] = [];
  // Offer a two-control route only for an unambiguous pair of loose controls.
  // Leave any existing input paths and branched outputs alone.
  const incoming = new Set(
    ps.flatMap((p) =>
      (p.links ?? []).filter((l) => l.type === "wire").map((l) => l.to),
    ),
  );
  const loose = (p: Part, i: number) =>
    manualControl(p.kind) &&
    !incoming.has(i) &&
    !p.locked &&
    !p.frozen &&
    p.links?.filter((l) => l.type === "wire").length === 1;
  const others = loose(q, control)
    ? ps.flatMap((p, i) =>
        i !== control &&
        loose(p, i) &&
        p.links?.some((l) => l.type === "wire" && targets.has(l.to))
          ? [i]
          : [],
      )
    : [];
  for (const [supply, p] of ps.entries()) {
    if (
      p.locked ||
      p.frozen ||
      (p.kind !== "battery" && p.kind !== "cell" && !generates(p.kind))
    )
      continue;
    for (const l of p.links ?? []) {
      if (
        l.type !== "wire" ||
        !targets.has(l.to) ||
        !ps[l.to] ||
        manualControl(ps[l.to].kind)
      )
        continue;
      options.push({ supply, target: l.to });
      if (others.length === 1)
        options.push({ supply, target: l.to, second: others[0] });
    }
  }
  return options;
}
export function routeThrough(ps: Part[], control: number, option: number) {
  const route = routesThrough(ps, control)[option];
  if (!route) return false;
  const p = ps[route.supply];
  p.links = p.links!.filter((l) => l.type !== "wire" || l.to !== route.target);
  if (!p.links.some((l) => l.type === "wire" && l.to === control))
    p.links.push({ type: "wire", to: control });
  if (route.second !== undefined) {
    const wire = ps[control].links!.find(
      (l) => l.type === "wire" && l.to === route.target,
    )!;
    wire.to = route.second;
  }
  return true;
}
// Preserve only internal endpoints when copying a subset or removing parts.
export function subset(ps: Part[], ids: number[], offset = 0) {
  const mapping = new Map(ids.map((id, i) => [id, i + offset]));
  return ids.map((i) => {
    const p = structuredClone(ps[i]);
    if (p.links)
      p.links = p.links
        .filter((l) => mapping.has(l.to))
        .map((l) => ({ ...l, to: mapping.get(l.to)! }));
    return p;
  });
}
export function translate(
  ps: Part[],
  dx: number,
  dy: number,
  board: { width: number; height: number },
) {
  for (const p of ps) {
    const q = { ...p, x: p.x + dx, y: p.y + dy };
    bound(q, board);
    dx = q.x - p.x;
    dy = q.y - p.y;
  }
  ps.forEach((p) => {
    p.x += dx;
    p.y += dy;
  });
}
export function rotateGroup(
  ps: Part[],
  ids: number[],
  p: Part,
  delta: number,
  board: { width: number; height: number },
) {
  const a = (delta * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  const group = ids.map((i) => ps[i]);
  const proposed = group.map((q) => {
    const dx = q.x - p.x,
      dy = q.y - p.y;
    return {
      ...q,
      x: p.x + c * dx - s * dy,
      y: p.y + s * dx + c * dy,
      a: (q.a + delta) % 360,
    };
  });
  translate(proposed, 0, 0, board);
  proposed.forEach((q, i) => Object.assign(group[i], q));
}
