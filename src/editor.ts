import { subset, translate } from "./graph.ts";
import { fitsBoard, portableSize } from "./builder.ts";
import { fitGroup } from "./placement.ts";
import type { Part } from "./registry.ts";

export function copySelection(parts: Part[], ids: number[]) {
  return subset(parts, ids);
}
export function deleteSelection(parts: Part[], selected: ReadonlySet<number>) {
  return {
    parts: subset(
      parts,
      parts.flatMap((_, i) => (selected.has(i) ? [] : [i])),
    ),
    selection: -1,
  };
}
// A block uses local endpoints. Only the inserted copies receive the destination offset.
export function stampBlock(
  parts: Part[],
  block: Part[],
  board: { width: number; height: number },
  center: boolean,
  stock: Record<string, number> | undefined,
  group: number,
) {
  if (!block.length) return;
  if (stock) {
    const remaining = new Map(Object.entries(stock));
    for (const p of parts)
      if (!p.locked) remaining.set(p.kind, (remaining.get(p.kind) ?? 0) - 1);
    for (const p of block) {
      const left = remaining.get(p.kind) ?? 0;
      if (left <= 0) return;
      remaining.set(p.kind, left - 1);
    }
  }
  const copy = subset(
    block,
    block.map((_, i) => i),
    parts.length,
  );
  if (copy.length === 1) delete copy[0].group;
  else copy.forEach((p) => (p.group = group));
  if (center) {
    if (!fitGroup(copy, board)) return;
  } else
    translate(
      copy,
      (copy[0].x > board.width * 0.65 ? -1 : 1) * Math.min(100, copy[0].w + 8),
      22,
      board,
    );
  if (!fitsBoard(copy, board) || copy.some((p) => !portableSize(p, board)))
    return;
  return { parts: parts.concat(copy), selection: parts.length };
}
