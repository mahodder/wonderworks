import { rad, type Part } from "./registry.ts";
import { toy } from "./art.ts";

type C = CanvasRenderingContext2D;
type Cue = "place" | "remove" | "select" | "turn" | "snap" | "connect";
type Mark = {
  from?: { x: number; y: number; a: number };
  part: Part;
  cue: Cue;
  start: number;
};
const signature = (p: Part) => [p.kind, p.x, p.y, p.a, p.w, p.h].join("/");
export function placementScale(u: number) {
  if (u <= 0 || u >= 1) return 1;
  return 1 + 0.14 * Math.sin(2 * Math.PI * u) * (1 - u) ** 1.6;
}

// Paint-only copies. No references to live selection, graph or history.
export class EditorEffects {
  private marks: Mark[] = [];
  // History can reorder the parts. Match by geometry, counting stacked copies.
  history(before: Part[], after: Part[]) {
    this.clear();
    const diff = (a: Part[], b: Part[], cue: Cue) => {
      const counts = new Map<string, number>();
      for (const p of b) {
        const key = signature(p);
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      for (const p of a) {
        const key = signature(p),
          n = counts.get(key) ?? 0;
        if (n) counts.set(key, n - 1);
        else this.signal(cue, p);
        if (this.marks.length === 12) break;
      }
    };
    diff(after, before, "place");
    if (this.marks.length < 12) diff(before, after, "remove");
  }
  scale(p: Part, now: number) {
    for (const mark of this.marks) {
      const q = mark.part;
      if (
        mark.cue === "place" &&
        p.x === q.x &&
        p.y === q.y &&
        p.kind === q.kind
      )
        return placementScale((now - mark.start) / 280);
    }
    return 1;
  }
  rewind(before: Part[], after: Part[], gone: Set<number>) {
    const start = performance.now();
    for (const [i, p] of after.entries()) {
      const q = before[i];
      if (!q || q.kind !== p.kind) continue;
      if (gone.has(i)) this.signal("place", p, start);
      else if (Math.hypot(q.x - p.x, q.y - p.y) > 14)
        this.marks.push({
          part: { ...p, links: undefined },
          from: { x: q.x, y: q.y, a: q.a },
          cue: "select",
          start,
        });
      if (this.marks.length >= 12) break;
    }
  }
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
    for (const { part: p, cue, start, from } of this.marks) {
      const u = Math.max(0, (now - start) / 280),
        ease = 1 - (1 - u) ** 3;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(rad(p.a));
      c.globalAlpha = 1 - u;
      if (from) {
        c.rotate(-rad(p.a));
        c.globalAlpha *= 0.62;
        const dx = (from.x - p.x) * (1 - ease),
          dy = (from.y - p.y) * (1 - ease);
        c.setLineDash([4 / z, 6 / z]);
        c.lineWidth = 2 / z;
        c.strokeStyle = "#ffe9a8";
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(dx, dy);
        c.stroke();
        c.setLineDash([]);
        toy(c, { ...p, x: dx, y: dy, a: from.a + (p.a - from.a) * ease });
      } else if (cue === "remove") {
        const scale = 1 - 0.65 * ease;
        c.translate(0, (-ease * 10) / z);
        c.rotate(-ease * 0.2);
        c.scale(scale, scale);
        c.globalAlpha *= 0.65;
        toy(c, { ...p, x: 0, y: 0, a: 0 });
      } else if (cue === "snap" || cue === "connect") {
        c.save();
        c.rotate(-rad(p.a));
        c.scale(1 / z, 1 / z);
        const connected = cue === "connect";
        c.strokeStyle = connected ? "#ffdb68" : "#aaffea";
        c.lineWidth = 2.6;
        c.lineCap = "round";
        const r = connected ? 12 + ease * 20 : 24 - ease * 15;
        for (let j = 0; j < 4; j++) {
          c.rotate(Math.PI / 2);
          c.beginPath();
          c.moveTo(r, 0);
          c.lineTo(r + 8, 0);
          c.stroke();
        }
        if (connected) {
          c.beginPath();
          c.arc(0, 0, 12, 0, 7);
          c.fillStyle = "#126253";
          c.fill();
          c.stroke();
          c.beginPath();
          c.moveTo(-5, 0);
          c.lineTo(-1, 4);
          c.lineTo(6, -4);
          c.strokeStyle = "#fff7cd";
          c.stroke();
        }
        c.restore();
        c.strokeStyle = "#aaffea";
        c.lineWidth = 2 / z;
        c.beginPath();
        c.arc(0, 0, (5 + ease * 14) / z, 0, 7);
        c.stroke();
      } else {
        if (cue === "turn" || cue === "select") {
          c.beginPath();
          c.arc(
            0,
            -p.h / 2 - 32 / z,
            (14 + ease * 7) / z,
            -Math.PI / 2,
            Math.PI * (ease * 2 - 0.5),
          );
          c.strokeStyle = "#fff2a3";
          c.lineWidth = 2.5 / z;
          c.stroke();
        }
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
