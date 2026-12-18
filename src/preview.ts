import { miniView } from "./board.ts";
import { Run } from "./physics.ts";
import { defs, type Part } from "./registry.ts";
import { thumbnail } from "./art.ts";
import M from "matter-js";

import type { Design } from "./storage.ts";
export function previewRun(
  d: Design,
  gravity: number,
  board: { width: number; height: number },
  img: HTMLImageElement,
  index = -1,
) {
  const { x, y, z } = miniView(d.portrait, d.scale, d.frame);
  const r = new Run(d.parts, gravity, undefined, board),
    path: Part[] = [];
  const c = document.createElement("canvas");
  c.width = 360;
  c.height = 216;
  const ctx = c.getContext("2d")!,
    frame = new Image();
  frame.onload = () => {
    ctx.drawImage(frame, 0, 0);
    ctx.fillStyle = "#ffe784";
    for (const q of path) {
      ctx.beginPath();
      ctx.arc(x + q.x * z, y + q.y * z, 1.6, 0, 7);
      ctx.fill();
    }
    img.src = c.toDataURL();
  };
  const next = () => {
    if (!img.isConnected || !img.closest("dialog")?.open) return;
    for (let j = 0; j < 6; j++) r.step();
    if (index >= 0 && !r.gone.has(index)) path.push({ ...r.parts[index] });
    const picture = thumbnail(r.parts, false, d.portrait, r, d.scale, d.frame);
    if (index < 0) img.src = picture;
    else frame.src = picture;
    if (r.ticks < (index < 0 ? 600 : 360))
      setTimeout(next, index < 0 ? 50 : 24);
  };
  next();
}
export function overlaps(ps: Part[], id: number) {
  const p = ps[id];
  if (!p) return false;
  const body = (q: Part) =>
    defs[q.kind].round
      ? M.Bodies.circle(q.x, q.y, q.w / 2)
      : M.Bodies.rectangle(q.x, q.y, q.w, q.h, {
          angle: (q.a * Math.PI) / 180,
        });
  const solid = (q: Part) =>
    ![
      "pool",
      "gravity",
      "wind",
      "drag",
      "vortex",
      "repel",
      "orbit",
      "float",
      "blackhole",
      "wormhole",
      "whitehole",
      "portal",
      "cage",
      "curve",
      "bucket",
      "bin",
      "pipe",
      "cart",
      "scissors",
    ].includes(q.kind);
  if (!solid(p)) return false;
  const a = body(p);
  return ps.some((q, i) => {
    if (
      i === id ||
      !solid(q) ||
      (p.fixed && q.fixed) ||
      Math.abs(p.x - q.x) + Math.abs(p.y - q.y) > p.w + p.h + q.w + q.h
    )
      return false;
    return (M.Collision.collides(a, body(q))?.depth ?? 0) > 3;
  });
}
