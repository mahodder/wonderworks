import { rad, type Part } from "./registry.ts";
import { toy } from "./art.ts";

type C = CanvasRenderingContext2D;
type Cue = "place" | "remove" | "select" | "turn" | "snap";
type Mark = { part: Part; cue: Cue; start: number };

// Paint-only copies. No references to live selection, graph or history.
export class EditorEffects {
  private marks: Mark[] = [];
  clear() {
    this.marks.length = 0;
  }
  signal(cue: Cue, p: Part, now = performance.now()) {
    if (this.marks.length >= 12) this.marks.shift();
    this.marks.push({ cue, part: { ...p, links: undefined }, start: now });
  }
  get pending() {
    return this.marks.length > 0;
  }
  draw(c: C, z: number, now = performance.now()) {
    this.marks = this.marks.filter((m) => now - m.start < 280);
    for (const { part: p, cue, start } of this.marks) {
      const u = Math.max(0, (now - start) / 280),
        ease = 1 - (1 - u) ** 3;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(rad(p.a));
      c.globalAlpha = 1 - u;
      if (cue === "remove") {
        const scale = 1 - 0.65 * ease;
        c.scale(scale, scale);
        c.globalAlpha *= 0.65;
        toy(c, { ...p, x: 0, y: 0, a: 0 });
      } else if (cue === "snap") {
        c.strokeStyle = "#aaffea";
        c.lineWidth = 2 / z;
        c.beginPath();
        c.arc(0, 0, (5 + ease * 14) / z, 0, 7);
        c.stroke();
      } else {
        const offset = (cue === "select" ? 16 - 12 * ease : 5 + ease * 12) / z;
        corners(c, p, z, offset, cue === "place" ? "#90ffdc" : "#ffeb94");
      }
      c.restore();
    }
  }
}
export const editorFx = new EditorEffects();
function corners(c: C, p: Part, z: number, pad: number, col: string) {
  c.lineWidth = 3 / z;
  c.lineCap = "round";
  c.strokeStyle = col;
  const x = p.w / 2 + pad,
    y = p.h / 2 + pad,
    l = Math.min(10 / z, x * 0.65, y * 0.65);
  c.beginPath();
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      c.moveTo(sx * (x - l), sy * y);
      c.lineTo(sx * x, sy * y);
      c.lineTo(sx * x, sy * (y - l));
    }
  c.stroke();
}
export function editorGuide(
  c: C,
  p: Part,
  z: number,
  ghost: boolean,
  turning: boolean,
  gx: number,
  gy: number,
) {
  const snap = Number.isFinite(gx) || Number.isFinite(gy);
  if (ghost || turning) {
    c.save();
    c.translate(p.x, p.y);
    if (turning) {
      const angle = rad(p.a) - Math.PI / 2,
        r = p.h / 2 + 19 / z;
      c.lineWidth = 1.5 / z;
      c.strokeStyle = "#fff1ae9e";
      c.beginPath();
      for (let j = 0; j < 24; j++) {
        const a = (j * Math.PI) / 12,
          inner = r - (j % 6 === 0 ? 8 : 4) / z;
        c.moveTo(inner * Math.cos(a), inner * Math.sin(a));
        c.lineTo(r * Math.cos(a), r * Math.sin(a));
      }
      c.stroke();
      c.strokeStyle = "#ffdc69";
      c.lineWidth = 3 / z;
      c.beginPath();
      c.arc(0, 0, r, -Math.PI / 2, angle, p.a < 0);
      c.stroke();
    }
    if (ghost) {
      c.rotate(rad(p.a));
      corners(c, p, z, 4 / z, snap ? "#98ffe3" : "#ffe79d");
    }
    c.restore();
  }
  if (snap) {
    c.save();
    c.translate(Number.isFinite(gx) ? gx : p.x, Number.isFinite(gy) ? gy : p.y);
    c.rotate(Math.PI / 4);
    c.fillStyle = "#99ffe4";
    c.strokeStyle = "#103738";
    c.lineWidth = 1.5 / z;
    c.fillRect(-4 / z, -4 / z, 8 / z, 8 / z);
    c.strokeRect(-4 / z, -4 / z, 8 / z, 8 / z);
    c.restore();
  }
}
