import { defs, type Part } from "./registry.ts";
import { palette } from "./palette.ts";

export function airArt(
  c: CanvasRenderingContext2D,
  p: Part,
  on: boolean,
  value: number,
) {
  const k = p.kind,
    d = defs[k],
    {
      box,
      dot,
      line,
      stroke,
      shape,
      steel,
      brass,
      enamel,
      shade,
      cream,
      ink,
      recess,
      label,
      screw,
    } = palette(c, p.color ?? d.color);
  c.scale(p.w / d.w, p.h / d.h);
  const gold = brass(-16, 32),
    paint = enamel(-32, 64),
    lit = "#70ffd4";
  function readout(y: number) {
    box(-25, y - 11, 50, 22, 5, recess, 2);
    c.save();
    c.translate(0, y);
    c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
    label(value + "%", 0, 0, 15, lit, 44);
    c.restore();
  }
  if (k === "inflatable") {
    const s = 1 + value * 0.011;
    c.scale(s, s);
    dot(0, 0, 31, enamel(-31, 62), 2);
    stroke("M-21 -7 Q-18 -19 -7 -21", "#fff8", 5);
    shape("M0 25L-7 33H7Z", gold, 1.5);
    if (value) readout(0);
    if (!on && value) stroke("M-6 14L0 21L6 14", cream, 3);
    return;
  }
  if (k === "airnozzle" || k === "airlauncher") {
    const gun = k === "airlauncher",
      h = d.h / 2;
    box(-11, 0, 22, h, 3, steel(0, h), 2);
    if (gun)
      dot(0, -h + 12, 13, shade(-42, 26, "#fff3bb", "#f3a537", "#de6033"), 2);
    shape(gun ? "M-23 -33H23L28 22H-28Z" : "M-15 -19H15L29 15H-29Z", paint, 2);
    box(-31, gun ? -32 : -25, 62, 10, 4, gold, 2);
    if (gun) readout(0);
    else if (on)
      for (const x of [-14, 0, 14])
        line(x, -30, x * 1.35, -34 - value * 0.58, "#bb86fc", 4);
    stroke("M-6 9L0 3L6 9", cream, 2);
    return;
  }
  const w = d.w / 2;
  box(-w, -10, k === "compressor" ? w * 2 : w, 20, 3, steel(-10, 20), 2);
  if (k === "airvalve" || k === "pressureswitch" || k === "airtank")
    box(0, -10, w, 20, 3, gold, 2);
  if (k === "airvalve") {
    dot(0, 0, 28, gold, 2);
    dot(0, 0, 22, on ? lit : "#ff7258", 2);
    if (!on) c.rotate(Math.PI / 2);
    box(-29, -6, 58, 12, 5, recess, 2);
    line(-21, 0, 21, 0, cream, 3);
    return;
  }
  if (k === "airsplit") {
    for (const y of [-19, 19]) {
      line(0, 0, 28, y, ink, 20);
      line(0, 0, 28, y, "#b997ee", 15);
      box(24, y - 10, 15, 20, 3, gold, 2);
    }
    dot(-7, 0, 19, paint, 2);
    screw(-7, 0, 6);
    return;
  }
  if (k === "airwhistle") {
    shape("M-23 31V-13L-35 -33H35L23 -13V31Z", paint, 2);
    box(-39, -37, 78, 12, 4, gold, 2);
    box(-14, -15, 28, 11, 3, recess, 2);
    if (on) stroke("M-16 -43Q0 -54 16 -43 M-25 -53Q0 -69 25 -53", "#b872ef", 4);
    dot(0, 14, 8, on ? lit : gold, 2);
    return;
  }
  if (k === "airtank") {
    box(-68, -45, 136, 90, 38, paint, 3);
    for (const x of [-48, 38]) box(x, -42, 10, 84, 5, steel(-42, 84), 2);
    box(-33, -24, 66, 16, 6, recess, 2);
    if (value) box(-31, -22, 0.62 * value, 12, 4, lit);
    readout(12);
    return;
  }
  box(-45, -35, 90, 70, 13, paint, 2);
  if (k === "compressor") {
    dot(-10, 0, 28, gold, 2);
    dot(-10, 0, 22, recess, 2);
    for (let y = -12; y <= 12; y += 8) line(-23, y, 3, y, cream, 3);
    dot(29, 0, 9, on ? lit : "#fa8f61", 2);
  } else {
    readout(10);
    dot(0, -17, 10, on ? lit : gold, 2);
  }
}
