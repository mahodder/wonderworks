import { defs, rad, type Part } from "./registry.ts";
import { palette } from "./palette.ts";
import { surface } from "./water.ts";
type C = CanvasRenderingContext2D;

export function liquid(c: C, p: Part, f: number) {
  if (!f || p.w <= 24 || p.h <= 12) return;
  const w = p.w - 24,
    h = p.h - 12,
    span = w + h;
  const a =
    rad(p.a) * (p.mirror ? -1 : 1) * (p.flip ? -1 : 1) + (p.flip ? Math.PI : 0);
  const y = surface(w, h, a, f);
  c.save();
  c.translate(0, -6);
  c.beginPath();
  c.rect(-w / 2, -h / 2, w, h);
  c.clip();
  c.rotate(-a);
  const g = c.createLinearGradient(0, y, 0, Math.max(y + 4, h / 2));
  g.addColorStop(0, "#51eeffd9");
  g.addColorStop(0.23, "#139fe8c9");
  g.addColorStop(1, "#1353b9cc");
  c.fillStyle = g;
  c.fillRect(-span, y, span * 2, span);
  c.fillStyle = "#dbffff";
  c.fillRect(-span, y, span * 2, 2.5);
  c.restore();
}
export function vesselArt(c: C, p: Part, open: boolean, level: number) {
  const {
    brass,
    enamel,
    steel,
    box,
    screw,
    dot,
    stroke,
    line,
    shade,
    recess,
    cream,
    ink,
    label,
  } = palette(c, p.color ?? defs[p.kind].color);
  const x = p.w / 2,
    y = p.h / 2;
  if (p.kind === "drain") {
    c.scale(p.w / 108, p.h / 30);
    box(-53, -14, 106, 28, 7, steel(-14, 28), 2);
    box(-47, -10, 94, 20, 6, recess, 2);
    for (let i = -36; i <= 36; i += 9)
      line(i - 2, -8, i + 2, 8, steel(-9, 18), 4);
    for (const s of [-1, 1]) screw(s * 49, 0, 3);
    return;
  }
  if (p.w <= 30 || p.h <= 24) {
    box(-x, -y, p.w, p.h, 3, enamel(-y, p.h), 2);
    return;
  }
  const tip = p.kind === "tipper";
  box(
    -x + 4,
    -y + 3,
    p.w - 8,
    p.h - 8,
    7,
    shade(-y, p.h, "#bbf9ff40", "#2f8cac42", "#94ebff66"),
    1.5,
  );
  liquid(c, p, level);
  const gold = brass(-y, p.h);
  for (const side of [-1, 1]) {
    const u = side * (x - 6);
    box(u - 6, -y + 1, 12, p.h - 2, 4, steel(-y, p.h), 2);
    box(u - 10, -y + 1, 20, 10, 3, brass(-y, 10), 2);
    screw(u, y - 7, 4);
  }
  box(-x + 10, y - 12, p.w - 20, 12, 3, enamel(y - 12, 12), 2);
  if (tip) {
    dot(0, 0, 19, gold, 2);
    dot(0, 0, 14, recess, 1.5);
    stroke("M-8 3A9 9 0 1 1 9 0M3 -2L9 3L13 -4", cream, 2.8);
    screw(0, 0, 3);
    return;
  }
  for (let i = 1; i <= 9; i++) {
    const v = y - 12 - (i * (p.h - 12)) / 10;
    line(13 - x, v, (i === 5 ? 31 : 21) - x, v, "#112d47", 4);
    line(13 - x, v, (i === 5 ? 31 : 21) - x, v, cream, 1.6);
  }
  box(x - 15, -y + 5, 18, 13, 3, brass(-y + 5, 13), 2);
  line(x - 13, -y + 11, x + 1, -y + 11, recess, 4);
  box(-29, y - 17, 58, 18, 5, steel(y - 17, 18), 2);
  box(-25, y - 14, 50, 12, 3, recess);
  label(Math.round(100 * level) + "%", 0, y - 7, 12, cream, 42);
  c.translate(0, y - 34);
  dot(0, 0, 15, brass(-15, 30), 2);
  dot(0, 0, 11, open ? "#47ffc9" : "#eb5346", 1.5);
  if (open) stroke("M0 -6V6M-6 1L0 7L6 1", ink, 3);
  else line(-6, 0, 6, 0, cream, 3);
}
