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
  defs,
  drives,
  generates,
  electrical,
  manualControl,
  sendsPower,
  carriesPower,
  takesPower,
  type Link,
  type Part,
  type LinkType,
} from "./registry.ts";
import { bound, fitTogether, fitsBoard } from "./builder.ts";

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
export const editable = (p: Part) => !p.locked && !p.frozen;
export const drum = (p: Part) => p.kind === "winch" || p.kind === "pulley";
export const directed = (k: LinkType) =>
  fluidLink(k) || k === "wire" || k === "drive";
export function partLabel(ps: Part[], i: number) {
  const p = ps[i],
    name = defs[p.kind].name;
  if (!ps.some((q, j) => j !== i && q.kind === p.kind)) return name;
  return (
    name + " " + (1 + ps.slice(0, i).filter((q) => q.kind === p.kind).length)
  );
}
export function linksAt(ps: Part[], id: number) {
  return ps.flatMap((p, source) =>
    (p.links ?? []).flatMap((link, index) =>
      source === id || link.to === id ? [{ source, index, link }] : [],
    ),
  );
}
export function reverseRope(ps: Part[], source: number, l: Link) {
  const q = ps[l.to],
    p = ps[source];
  return (
    l.type === "rope" &&
    !drum(p) &&
    drum(q) &&
    editable(q) &&
    editable(p) &&
    possible(q, p, "rope") &&
    !q.links?.some((other) => other.type === "rope" && other.to === source)
  );
}
export function flipRope(ps: Part[], source: number, index: number) {
  const p = ps[source],
    l = p.links?.[index];
  if (!l || !reverseRope(ps, source, l)) return;
  p.links!.splice(index, 1);
  (ps[l.to].links ??= []).push({ ...l, to: source, from: l.end, end: l.from });
}
export function blocked(ps: Part[], p: Part, q: Part, k: LinkType) {
  if (p === q) return "Choose a different part.";
  if (
    p.links?.some((l) => l.type === k && ps[l.to] === q) ||
    (!directed(k) && q.links?.some((l) => l.type === k && ps[l.to] === p))
  )
    return "Already connected. Select either part to inspect the link.";
  if (fluidLink(k)) {
    const air = k === "air";
    if (!(air ? airInlet(q.kind) : inlet(q.kind)))
      return air
        ? "Choose a part with an air inlet."
        : "Choose a part with a water inlet.";
    if (!(air ? lines(p).length < airOutlets(p.kind) : freeOutlet(p, k)))
      return air
        ? "Outlet in use. Try an air splitter."
        : "Outlet in use. Try a T-junction to split the stream.";
    const owner = ps.findIndex((a) => lines(a).some((l) => ps[l.to] === q));
    if (owner >= 0)
      return (
        "Inlet in use by " + partLabel(ps, owner) + ". Move that line first."
      );
    if (occupied(ps, p).has(q))
      return air
        ? "Air cannot loop back upstream."
        : "Catch a free stream in a funnel to return water.";
  }
  return k === "wire"
    ? "Choose a highlighted receiver or open Targets."
    : k === "drive"
      ? "Try a movable wheel or a winch."
      : "Choose a highlighted part or open Targets.";
}
export function targets(ps: Part[], p: Part, type: LinkType) {
  const used = fluidLink(type) ? occupied(ps, p) : undefined;
  const existing = new Set(
    (p.links ?? []).filter((l) => l.type === type).map((l) => ps[l.to]),
  );
  return (q: Part) =>
    (p.links?.length ?? 0) < ps.length * 6 &&
    editable(p) &&
    p !== q &&
    !existing.has(q) &&
    (directed(type) ||
      !q.links?.some((l) => l.type === type && ps[l.to] === p)) &&
    !used?.has(q) &&
    possible(p, q, type);
}
// A rope has to start at the drum or pulley to wind or share its length.
// Wires and belts may have two meaningful directions. A rod needs only one.
export function pairOptions(ps: Part[], ids: number[], allowReceiver = false) {
  const links: { type: LinkType; source: number; target: number }[] = [];
  const [a, b] = ids;
  if (
    ids.length !== 2 ||
    a === b ||
    ids.some((i) => !ps[i] || (!allowReceiver && !editable(ps[i])))
  )
    return links;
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
    const winding = (i: number) => drum(ps[i]);
    const sources =
      type === "rope" && winding(b) && !winding(a) ? [b, a] : [a, b];
    for (const source of sources) {
      const target = source === a ? b : a;
      if (
        !possible(ps[source], ps[target], type) ||
        !targets(ps, ps[source], type)(ps[target])
      )
        continue;
      links.push({ type, source, target });
      if (!directed(type)) break;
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
  p: { x: number; y: number },
  delta: number,
  board: { width: number; height: number },
  start?: Part[],
  fixedPivot = false,
) {
  const a = (delta * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  const group = ids.map((i) => ps[i]);
  const proposed = (start ?? group).map((q) => {
    const dx = q.x - p.x,
      dy = q.y - p.y;
    return {
      ...q,
      x: p.x + c * dx - s * dy,
      y: p.y + s * dx + c * dy,
      a: (q.a + delta) % 360,
    };
  });
  if (!(fixedPivot ? fitsBoard(proposed, board) : fitTogether(proposed, board)))
    return false;
  proposed.forEach((q, i) => Object.assign(group[i], q));
  return true;
}

// Test the proposed graph without freeing an actual port until the edit commits.
export function replacements(
  ps: Part[],
  source: number,
  index: number,
  start: boolean,
) {
  const owner = ps[source],
    link = owner?.links?.[index];
  if (!link || !editable(owner)) return [];
  const copy = ps.slice();
  copy[source] = {
    ...owner,
    links: owner.links!.filter((_, j) => j !== index),
  };
  const valid = targets(copy, copy[source], link.type);
  return copy.flatMap((p, i) => {
    if (i === source || i === link.to) return [];
    if (start && (!editable(p) || (p.links?.length ?? 0) >= ps.length * 6))
      return [];
    const fits = start ? targets(copy, p, link.type)(copy[link.to]) : valid(p);
    return fits ? [i] : [];
  });
}
export function moveLink(
  ps: Part[],
  source: number,
  index: number,
  start: boolean,
  id: number,
) {
  if (!replacements(ps, source, index, start).includes(id)) return false;
  const list = ps[source].links!,
    l = list[index];
  let s = source,
    j = index;
  if (start) {
    list.splice(index, 1);
    s = id;
    j = (ps[s].links ??= []).push(l) - 1;
  } else l.to = id;
  if (reverseRope(ps, s, l)) flipRope(ps, s, j);
  return true;
}
