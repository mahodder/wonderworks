import M from "matter-js";
import type { Part } from "./registry.ts";
import { defs } from "./registry.ts";

export type Motion = { x: number; y: number; spin: number };
export function restoreMotion(b: M.Body, p: Part) {
  if (p.motion && !b.isStatic) {
    M.Body.setVelocity(b, { x: p.motion.x, y: p.motion.y });
    M.Body.setAngularVelocity(b, p.motion.spin);
  }
}
export function captureMotion(p: Part, b: M.Body) {
  if (b.isStatic) return;
  p.motion = { x: b.velocity.x, y: b.velocity.y, spin: b.angularVelocity };
}
type Point = { x: number; y: number; at: number };
export class Trails {
  paths = new Map<number, Point[]>();
  constructor(ps: Part[]) {
    ps.forEach((p, i) => {
      if (
        this.paths.size < 32 &&
        !p.fixed &&
        defs[p.kind].round &&
        !["gear", "wheel", "motor"].includes(p.kind)
      )
        this.paths.set(i, []);
    });
  }
  sample(ps: Part[], gone: Set<number>, tick: number) {
    if (tick % 4) return;
    for (const [i, path] of this.paths) {
      while (path.length && tick - path[0].at >= 180) path.shift();
      const p = ps[i],
        prev = path[path.length - 1];
      if (gone.has(i) || (prev && Math.hypot(prev.x - p.x, prev.y - p.y) < 3))
        continue;
      path.push({ x: p.x, y: p.y, at: tick });
    }
  }
  draw(c: CanvasRenderingContext2D, tick: number, z: number) {
    c.save();
    c.fillStyle = "#ffe792";
    for (const path of this.paths.values())
      for (const pt of path) {
        const life = 1 - (tick - pt.at) / 180;
        c.globalAlpha = Math.max(0, life * 0.83);
        c.beginPath();
        c.arc(pt.x, pt.y, (1 + 1.7 * life) / z, 0, Math.PI * 2);
        c.fill();
      }
    c.restore();
  }
}
