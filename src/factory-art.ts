import { defs, type Part } from "./registry.ts";
import { palette } from "./palette.ts";
const kinds = new Set([
  "parcel",
  "reader",
  "stamper",
  "dispatch",
  "feeder",
  "diverter",
  "batch",
]);
export function factoryArt(
  c: CanvasRenderingContext2D,
  p: Part,
  on: boolean,
  n: number,
) {
  const k = p.kind;
  if (!kinds.has(k)) return false;
  const d = defs[k],
    {
      box,
      dot,
      line,
      stroke,
      shape,
      label,
      ink,
      cream,
      steel,
      enamel,
      brass,
      recess,
      screw,
    } = palette(c, p.color ?? d.color);
  c.scale(p.w / d.w, p.h / d.h);
  const paint = enamel(-34, 68),
    gold = brass(-12, 24),
    lit = on ? "#78ffae" : "#fff6d9";
  function mark(x: number, y: number, r: number, route = p.route ?? 0) {
    if (route === 2) {
      mark(x - r * 0.7, y, r * 0.62, 0);
      mark(x + r * 0.7, y, r * 0.62, 1);
      return;
    }
    c.save();
    c.translate(x, y);
    dot(0, 0, r + 3, cream, 1.8);
    if (route === 1) {
      c.rotate(Math.PI / 4);
      box(-0.73 * r, -0.73 * r, r * 1.46, r * 1.46, 1, "#2088e8", 1.5);
    } else dot(0, 0, r, "#ed3935", 1.5);
    c.restore();
  }
  function display(x: number, y: number, text: string) {
    box(x - 30, y - 13, 60, 26, 5, recess, 2);
    c.save();
    c.translate(x, y);
    c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
    label(text, 0, 0, 18, lit, 54);
    c.restore();
  }
  if (k === "parcel") {
    box(-21, -20, 42, 40, 4, paint, 2);
    box(-5, -20, 10, 40, 0, "#ffe099");
    line(-19, -10, 19, -10, ink, 1.5);
    mark(0, 2, 10);
  } else if (k === "dispatch") {
    shape("M-79 -37L-62 39H62L79 -37Z", paint, 3);
    box(-81, -42, 162, 15, 5, steel(-42, 15), 2);
    box(-69, -39, 138, 8, 4, on ? lit : recess);
    mark(-34, 5, 17);
    display(21, 5, String(n));
  } else if (k === "feeder") {
    box(-61, -39, 122, 70, 10, paint, 3);
    box(-44, 24, 88, 15, 5, gold, 2);
    box(-30, 29, 60, 10, 3, recess);
    mark(-34, -7, 15);
    display(20, -7, n + "/" + (p.batchSize ?? 3));
    for (const x of [-52, 52]) screw(x, -30, 3);
  } else if (k === "batch") {
    box(-56, -36, 112, 72, 12, paint, 3);
    for (const x of [-44, 44]) {
      screw(x, -24, 4);
      screw(x, 24, 4);
    }
    display(0, -6, n + "/" + (p.batchSize ?? 3));
    box(-35, 14, 70, 10, 4, recess, 1);
    if (n)
      box(-33, 16, 66 * Math.min(1, n / (p.batchSize ?? 3)), 6, 3, "#6ff6b3");
  } else if (k === "diverter") {
    box(-66, -28, 132, 56, 22, steel(-28, 56), 2);
    box(-58, -22, 116, 44, 18, recess, 2);
    c.scale((on ? 1 : -1) * (p.mirror ? -1 : 1), 1);
    shape("M-39 -8H10V-18L43 0L10 18V8H-39Z", on ? "#71ffca" : "#ffd15a", 1.5);
  } else {
    const press = k === "stamper";
    box(-64, -30, 128, 60, 9, "#1a405733", 2);
    for (const x of [-64, 42]) {
      box(x, -32, 22, 64, 6, paint, 2);
      screw(x + 11, -23, 3);
      screw(x + 11, 23, 3);
    }
    if (press) {
      box(-40, -35, 80, 16, 3, gold, 2);
      box(-31, -19, 62, on ? 21 : 8, 3, steel(-22, 24), 2);
    }
    line(-42, 5, 42, 5, on ? "#77ffcd" : "#ff795e", on ? 5 : 2);
    mark(-50, 0, 12);
    dot(53, 0, 6, lit, 2);
  }
  return true;
}
