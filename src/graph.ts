import {
  drives,
  sendsPower,
  takesPower,
  type Part,
  type LinkType,
} from "./registry.ts";
import { bound } from "./builder.ts";

export function possible(p: Part, q: Part, type: LinkType) {
  if (p.kind === "pulley" && type === "rope")
    return !q.fixed || q.kind === "pulley";
  if (type === "chain" || type === "rope") return true;
  if (type === "wire")
    return sendsPower.includes(p.kind) && takesPower.includes(q.kind);
  if (type === "drive")
    return drives.includes(p.kind) && (!q.fixed || q.kind === "winch");
  return !p.fixed || !q.fixed;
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
    "wire",
    "drive",
    "rope",
    "chain",
    "coil",
    "rod",
    "hinge",
  ] as const) {
    const directed = type === "wire" || type === "drive";
    if (!directed && (exists(a, b, type) || exists(b, a, type))) continue;
    const winding = (i: number) => ["winch", "pulley"].includes(ps[i].kind);
    const sources =
      type === "rope" && winding(b) && !winding(a) ? [b, a] : [a, b];
    for (const source of sources) {
      const target = source === a ? b : a;
      if (
        !possible(ps[source], ps[target], type) ||
        exists(source, target, type)
      )
        continue;
      links.push({ type, source, target });
      if (!directed) break;
    }
  }
  return links;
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
