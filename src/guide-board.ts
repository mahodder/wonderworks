import { edges, fitsBoard, partBounds, portableSize } from "./builder.ts";
import { subset, linksAt } from "./graph.ts";
import { carriesPower, electricLoad, defs, type Part } from "./registry.ts";
import { linkName } from "./assembly.ts";
import { partners } from "./part-selection.ts";
import { lessonFor, stage } from "./guide-scenes.ts";
import { maxProjectParts } from "./share.ts";

// Keep the whole experiment clear, including the fall path and space beyond the prism.
export function propose(
  ps: Part[],
  block: Part[],
  board: { width: number; height: number },
) {
  if (
    !block.length ||
    ps.length + block.length > maxProjectParts ||
    block.some((p) => !portableSize(p, board))
  )
    return;
  const b = partBounds(block),
    w = Math.max(stage.width, b.w + 16),
    h = Math.max(stage.height, b.h + 16);
  const occupied = ps.map((p) => {
    const [x, y] = edges(p);
    return { x: p.x, y: p.y, w: x + w / 2 + 6, h: y + h / 2 + 6 };
  });
  const places = [];
  for (let x = w / 2; x <= board.width - w / 2; x += 20)
    for (let y = h / 2; y <= board.height - h / 2; y += 20)
      places.push({
        x,
        y,
        d: Math.hypot(x - board.width / 2, y - board.height / 2),
      });
  const place = places
    .sort((a, b) => a.d - b.d)
    .find(
      (q) =>
        !occupied.some(
          (o) => Math.abs(q.x - o.x) < o.w && Math.abs(q.y - o.y) < o.h,
        ),
    );
  if (!place) return;
  const copy = subset(
    block,
    block.map((_, i) => i),
    ps.length,
  );
  let group = Date.now();
  while (ps.some((p) => p.group === group)) group++;
  for (const p of copy) {
    p.x += place.x - w / 2;
    p.y += place.y - h / 2;
    p.group = group;
  }
  if (fitsBoard(copy, board)) return [...ps, ...copy];
}

export function onBoard(ps: Part[], id: number) {
  const p = ps[id],
    links = linksAt(ps, id);
  const wires = links.filter((e) => e.link.to === id && e.link.type === "wire");
  const missing =
    electricLoad(p.kind) &&
    wires.length &&
    !wires.some((e) => carriesPower(ps[e.source].kind));
  const recipe = lessonFor(p.kind);
  const keys = [
    ...(missing || p.kind === "lamp" ? ["battery"] : []),
    ...partners(p.kind)
      .slice(0, 1)
      .map(([key]) => key)
      .filter((k) => recipe?.keys.includes(k)),
    ...(recipe?.keys ?? []),
    ...partners(p.kind).map((a) => a[0]),
  ];
  const next = keys.find((k) => !ps.some((q) => q.kind === k));
  const settings = [
    p.locked || p.frozen ? "Locked" : p.fixed ? "Fixed" : "Movable",
    Math.round(p.w) + " × " + Math.round(p.h),
    Math.round(p.a) + "°",
    p.flip ? "Flipped" : "",
    p.mirror ? "Mirrored" : "",
    p.kind === "tank"
      ? (p.initialWater ?? 0) + "% full · drain " + (p.open ? "open" : "closed")
      : "",
    p.kind === "pump" && p.autoFill ? "Auto-fill" : "",
    p.kind === "laser" ? ["Red", "Green", "Blue", "White"][p.band ?? 0] : "",
    p.kind === "battery" ? (p.initialCharge ?? 100) + "% charge" : "",
  ];
  const routes = links.map(
    ({ source, link }) =>
      defs[ps[source].kind].name +
      " → " +
      defs[ps[link.to].kind].name +
      " · " +
      linkName(ps[source], link.type),
  );
  return {
    next,
    description: [
      settings.filter(Boolean).join(" · "),
      ...(routes.length ? routes : ["No connections yet."]),
      ...(missing ? ["Add a gold power wire alongside the blue signal."] : []),
    ],
  };
}
