import { defs, rad, type Part } from "./registry.ts";
import { palette } from "./palette.ts";

export function hydraulicArt(
  c: CanvasRenderingContext2D,
  p: Part,
  pressure: number,
  travel: number,
) {
  const d = defs[p.kind],
    {
      ink,
      steel,
      brass,
      cream,
      enamel,
      recess,
      box,
      dot,
      line,
      stroke,
      shape,
      screw,
      label,
      shade,
    } = palette(c, p.color ?? d.color);
  const blue =
    pressure > 0
      ? p.kind.startsWith("air")
        ? "#efbaff"
        : "#4decff"
      : "#538ca9";
  if (p.kind === "gauge") {
    c.scale(p.w / d.w, p.h / d.h);
    box(-46, -10, 92, 20, 3, steel(-10, 20), 2);
    box(-46, -5, 92, 10, 2, blue, 1.5);
    dot(0, 0, 40, brass(-40, 80), 2.5);
    dot(0, 0, 34, recess, 2);
    dot(0, 0, 31, shade(-30, 60, "#bde4ee", "#fffbe3", "#eacb8e"), 1.5);
    for (let i = 0; i <= 12; i++) {
      const a = ((i - 6) * Math.PI) / 9;
      const r = i % 2 ? 25 : 21;
      line(
        r * Math.sin(a),
        -r * Math.cos(a),
        28 * Math.sin(a),
        -28 * Math.cos(a),
        i > 8 ? "#d95527" : ink,
        2,
      );
    }
    const a = ((pressure - 3) * Math.PI * 2) / 9;
    line(0, 0, 23 * Math.sin(a), -23 * Math.cos(a), "#d53324", 3.5);
    dot(0, 0, 4, brass(-4, 8), 1.5);
    box(-17, 9, 34, 17, 5, recess, 1.5);
    c.translate(0, 18);
    c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
    label(pressure.toFixed(1), 0, 0, 14, cream, 30);
    return;
  }
  if (p.kind === "watermotor" || p.kind === "airmotor") {
    c.scale(p.w / 112, p.h / 112);
    // The hose stays on the stationary housing while the shaft turns.
    const a = rad(p.a) * (p.mirror ? -1 : 1) * (p.flip ? -1 : 1);
    c.rotate(-a);
    box(-11, -56, 22, 112, 3, brass(-56, 112), 2);
    box(-6, -56, 12, 112, 2, blue, 1.5);
    dot(0, 0, 51, steel(-51, 102), 2.5);
    dot(0, 0, 45, enamel(-45, 90), 2);
    dot(0, 0, 39, recess, 2);
    for (const s of [-1, 1]) for (const t of [-1, 1]) screw(31 * s, 31 * t, 4);
    c.rotate(a);
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      shape(
        "M-5 -9 Q-21 -25 -6 -36 L5 -34 Q-8 -24 5 -10Z",
        brass(-36, 26),
        1.5,
      );
      stroke("M-4 -15Q-11 -23 -6 -30", blue, 2.6);
    }
    dot(0, 0, 15, steel(-15, 30), 2);
    dot(0, 0, 9, brass(-9, 18), 2);
    screw(0, 0, 5);
    return;
  }
  const x = p.w / 2,
    y = p.h / 2,
    top = -y - travel;
  const lift = p.kind === "hydrolift" || p.kind === "airpiston";
  const barrel = Math.min(x - 5, (lift ? 26 : 19) * Math.sqrt(p.area ?? 1));
  // Fixed housing stays behind the striped plate as the shaft extends.
  box(-x + 1, -y + 1, p.w - 2, p.h - 2, 5, steel(-y, p.h), 2);
  box(-x + 5, -y + 6, p.w - 10, p.h - 13, 4, recess, 1.5);
  if (lift && x > barrel + 30) {
    for (const sign of [-1, 1]) {
      const u = (sign * (x + barrel)) / 2;
      for (let j = 0; j < 3; j++)
        line(u - 8, 3 + j * 5, u + 8, 3 + j * 5, "#7198a8", 2);
    }
  }
  box(-x, -8, x, 16, 3, brass(-8, 16), 2);
  line(-x, 0, 0, 0, blue, 5);
  const shaft = barrel * 0.56;
  box(
    -shaft,
    top + 8,
    shaft * 2,
    travel + 20,
    3,
    shade(top, travel + 25, "#f3fffe", "#9cbaca", "#58738b"),
    2,
  );
  line(-shaft / 2, top + 12, -shaft / 2, -y + 22, cream, 3);
  box(-barrel, -y + 17, 2 * barrel, p.h - 20, 5, enamel(-y + 17, p.h - 20), 2);
  box(-barrel - 3, -y + 15, barrel * 2 + 6, 9, 3, brass(-y + 15, 9), 1.5);
  box(-x + 2, y - 11, p.w - 4, 11, 3, steel(y - 11, 11), 2);
  for (const s of [-1, 1]) screw(s * (x - 9), y - 6, 3);
  dot(0, 5, Math.min(11, barrel - 1), brass(-6, 22), 1.5);
  dot(0, 5, 7, blue, 1.5);
  stroke("M-4 6L0 2L4 6M0 2V9", ink, 2);
  box(-x, top, p.w, 14, 3, steel(top, 14), 2);
  box(-x + 4, top + 3, p.w - 8, 8, 2, recess);
  for (let j = 6 - x; j < x - 10; j += 15)
    line(j, top + 9, j + 5, top + 5, "#ffc74b", 3);
}
