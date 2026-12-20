import { vesselMinimum } from "./water-links.ts";
import { defs, rad, type Part } from "./registry.ts";
export const clamp = (v: number, l: number, h: number) =>
  Math.max(l, Math.min(h, v));
export function edges(p: Part) {
  if (defs[p.kind].round) return [p.w / 2, p.w / 2];
  const c = Math.abs(Math.cos(rad(p.a))),
    s = Math.abs(Math.sin(rad(p.a)));
  return [(c * p.w + s * p.h) / 2, (c * p.h + s * p.w) / 2];
}
export function partBounds(ps: Part[]) {
  const boxes = ps.map((p) => {
    const [w, h] = edges(p);
    return [p.x - w, p.y - h, p.x + w, p.y + h];
  });
  const x = Math.min(...boxes.map((b) => b[0])),
    y = Math.min(...boxes.map((b) => b[1]));
  const w = Math.max(...boxes.map((b) => b[2])) - x,
    h = Math.max(...boxes.map((b) => b[3])) - y;
  return { x, y, w, h };
}
type Board = { width: number; height: number };

// Validate the whole proposal before translating any member. A single
// displacement keeps both distances and connection endpoints intact.
export function fitTogether(proposal: Part[], board: Board) {
  if (!proposal.length) return false;
  const box = partBounds(proposal);
  if (!(box.w <= board.width + 1e-7 && box.h <= board.height + 1e-7))
    return false;
  const dx = clamp(box.x, 0, board.width - box.w) - box.x;
  const dy = clamp(box.y, 0, board.height - box.h) - box.y;
  for (const p of proposal) {
    p.x += dx;
    p.y += dy;
  }
  return true;
}

export function portableSize(p: Part, board: Board) {
  const min = vesselMinimum(p.kind);
  return (
    p.w >= min &&
    p.h >= min &&
    p.w <= board.width &&
    p.h <= board.height &&
    (!defs[p.kind].round || (p.w === p.h && p.w <= 200))
  );
}

export function bound(p: Part, board: { width: number; height: number }) {
  const [w, h] = edges(p);
  p.x = clamp(p.x, w, board.width - w);
  p.y = clamp(p.y, h, board.height - h);
}
export function local(p: Part, x: number, y: number) {
  const a = rad(p.a),
    c = Math.cos(a),
    s = Math.sin(a);
  return [(x - p.x) * c + (y - p.y) * s, (y - p.y) * c - (x - p.x) * s];
}
export class History {
  frame?: number;
  fit(frame: number) {
    if (this.frame === frame) return;
    this.back.push({ frame: this.frame });
    this.frame = frame;
    this.forward = [];
    if (this.back.length > 150) this.back.shift();
  }
  back: (string | number | { frame?: number })[] = [];
  forward: (string | number | { frame?: number })[] = [];
  size = 1;
  resize(next: number) {
    if (this.size === next) return;
    this.back.push(this.size);
    this.size = next;
    this.forward = [];
    if (this.back.length > 150) this.back.shift();
  }
  record(before: string, after: Part[]) {
    if (before === JSON.stringify(after)) return;
    this.back.push(before);
    this.forward = [];
    if (this.back.length > 150) this.back.shift();
  }
  move(parts: Part[], redo: boolean) {
    const [from, to] = redo
      ? [this.forward, this.back]
      : [this.back, this.forward];
    if (!from.length) return parts;
    const entry = from.pop()!;
    if (typeof entry === "object") {
      to.push({ frame: this.frame });
      this.frame = entry.frame;
      return parts;
    }
    if (typeof entry === "number") {
      to.push(this.size);
      this.size = entry;
      return parts;
    }
    to.push(JSON.stringify(parts));
    return JSON.parse(entry) as Part[];
  }
}

export function fitsBoard(
  parts: Part[],
  board: { width: number; height: number },
) {
  return parts.every((p) => {
    const [w, h] = edges(p);
    if (2 * w > board.width + 1e-7 || 2 * h > board.height + 1e-7) return false;
    const q = { ...p };
    bound(q, board);
    return Math.hypot(q.x - p.x, q.y - p.y) <= 0.01;
  });
}
