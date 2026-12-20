import { partBounds, edges, clamp, local } from "./builder.ts";
import { defs, rad, type Part } from "./registry.ts";
import { beltRatio, meshPair } from "./drives.ts";
import { anchor } from "./sockets.ts";
import { arrange } from "./precision.ts";

export function units(selection: Part[]) {
  const map = new Map<number | Part, Part[]>();
  for (const p of selection) {
    const key = p.group || p;
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(p);
  }
  return [...map.values()];
}

export function lineUp(
  selection: Part[],
  operations: string[],
  board: { width: number; height: number },
  individual = false,
) {
  const sets = individual ? selection.map((p) => [p]) : units(selection);
  if (sets.some((group) => group.some((p) => p.frozen || p.locked)))
    return false;
  // Each box goes through the same edge and spacing rules as a single part.
  const boxes = sets.map((group) => {
    const { x, y, w, h } = partBounds(group);
    return {
      ...group[0],
      kind: "crate",
      a: 0,
      x: x + w / 2,
      y: y + h / 2,
      w,
      h,
    };
  });
  const start = boxes.map(({ x, y }) => ({ x, y }));
  if (!operations.every((op) => arrange(boxes, op, board))) return false;
  sets.forEach((group, i) =>
    group.forEach((p) => {
      p.x += boxes[i].x - start[i].x;
      p.y += boxes[i].y - start[i].y;
    }),
  );
  return true;
}

export function interval(ps: Part[], heading: number) {
  const a = rad(heading);
  let min = Infinity,
    max = -Infinity;
  for (const p of ps) {
    const centre = p.x * Math.cos(a) + p.y * Math.sin(a);
    const [half] = edges({ ...p, a: p.a - heading });
    min = Math.min(min, centre - half);
    max = Math.max(max, centre + half);
  }
  return Math.max(
    Math.ceil(max - min - 1e-7) + 8,
    ps.length === 1 && ps[0].kind === "domino" ? 36 : 0,
  );
}

function touches(p: Part, q: Part) {
  if (defs[p.kind].round) {
    if (defs[q.kind].round)
      return Math.hypot(p.x - q.x, p.y - q.y) < (p.w + q.w) / 2 - 1e-6;
    const [x, y] = local(q, p.x, p.y);
    return (
      Math.hypot(
        x - clamp(x, -q.w / 2, q.w / 2),
        y - clamp(y, -q.h / 2, q.h / 2),
      ) <
      p.w / 2 - 1e-6
    );
  }
  if (defs[q.kind].round) return touches(q, p);
  // A gap on either rectangle's local axes separates the two.
  for (const [a, b] of [
    [p, q],
    [q, p],
  ]) {
    const [x, y] = local(a, b.x, b.y);
    const [w, h] = edges({ ...b, a: b.a - a.a });
    if (Math.abs(x) >= a.w / 2 + w - 1e-6 || Math.abs(y) >= a.h / 2 + h - 1e-6)
      return false;
  }
  return true;
}

export function copyOverlaps(ps: Part[], original: number, size: number) {
  const collisions = new Set<number>();
  const boxes = ps.map((p) => edges(p));
  let example = "";
  for (let i = original; i < ps.length; i++) {
    const start = i - ((i - original) % size);
    const p = ps[i];
    for (let j = 0; j < start; j++) {
      const q = ps[j];
      if (
        Math.abs(p.x - q.x) >= boxes[i][0] + boxes[j][0] ||
        Math.abs(p.y - q.y) >= boxes[i][1] + boxes[j][1] ||
        !touches(p, q)
      )
        continue;
      collisions.add(i);
      collisions.add(j);
      if (!example)
        example = defs[p.kind].name + " overlaps " + defs[q.kind].name;
      break;
    }
  }
  return { collisions, example };
}

export function linkChanges(
  before: Part[],
  after: Part[],
  ids: number[],
  repeat: boolean,
) {
  const selected = new Set(ids),
    notes = new Set<string>(),
    marks = new Set<number>();
  const name = (i: number) => defs[before[i].kind].name + " " + (i + 1);
  function flag(i: number, j: number, message: string) {
    marks.add(i);
    marks.add(j);
    notes.add(message + " · " + name(i) + " ↔ " + name(j));
  }
  before.forEach((p, i) => {
    for (const l of p.links ?? []) {
      const j = l.to;
      if (!before[j] || (!selected.has(i) && !selected.has(j))) continue;
      if (repeat) {
        if (selected.has(i) !== selected.has(j))
          flag(i, j, "Only the original keeps this link");
        continue;
      }
      if (
        l.type === "drive" &&
        Math.abs(
          beltRatio(p, before[j], l.belt) -
            beltRatio(after[i], after[j], l.belt),
        ) > 1e-6
      )
        flag(i, j, "Belt speed ratio changes");
      if (l.type === "rope" && l.length) {
        const distance = (ps: Part[]) => {
          const a = anchor(ps[i], l.from),
            b = anchor(ps[j], l.end);
          return Math.hypot(a.x - b.x, a.y - b.y);
        };
        const length =
          after[i].links?.find((k) => k.type === "rope" && k.to === j)
            ?.length ?? l.length;
        if (
          distance(after) > length + 0.01 &&
          distance(after) - length > distance(before) - l.length + 0.01
        )
          flag(i, j, "Rope pulled tight");
      }
    }
  });
  const gears = before.flatMap((p, i) => (p.kind === "gear" ? [i] : []));
  const mesh = (p: Part, q: Part) =>
    Math.abs(Math.hypot(p.x - q.x, p.y - q.y) - (p.w + q.w) / 2) < 12;
  if (!repeat)
    before.forEach((p, i) => {
      for (const j of gears) {
        if (
          i === j ||
          (!selected.has(i) && !selected.has(j)) ||
          !meshPair(p, before[j])
        )
          continue;
        if (p.kind === "gear" && i > j) continue;
        if (mesh(p, before[j]) && !mesh(after[i], after[j]))
          flag(i, j, "Gear contact lost");
      }
    });
  return { notes: [...notes], marks };
}
