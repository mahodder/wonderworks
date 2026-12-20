import { bound, edges, portableSize } from "./builder.ts";
import { rotateGroup } from "./graph.ts";
import { defs, type Part } from "./registry.ts";

export type BoardSize = { width: number; height: number };
export function proposeProperties(
  ps: Part[],
  id: number,
  ids: number[],
  board: BoardSize,
  patch: Partial<Part>,
) {
  if (!ids.includes(id)) return;
  const parts = ps.slice();
  for (const i of ids) parts[i] = { ...ps[i] };
  const p = parts[id];
  const { a, ...rest } = patch;
  Object.assign(p, rest);
  if (defs[p.kind].round && patch.w !== undefined) p.h = p.w;
  if (
    (patch.w !== undefined || patch.h !== undefined) &&
    !portableSize(p, board)
  )
    return;
  if (
    a !== undefined &&
    a !== p.a &&
    !rotateGroup(parts, ids, p, (a % 360) - p.a, board)
  )
    return;
  if (p.fixed) delete p.motion;
  if (a === undefined && patch.w === undefined && patch.h === undefined)
    return parts;
  const [w, h] = edges(p);
  if (2 * w > board.width + 0.001 || 2 * h > board.height + 0.001) return;
  bound(p, board);
  return parts;
}
