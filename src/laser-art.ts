import { palette } from "./palette.ts";
import { spectrum, type Part } from "./registry.ts";

type C = CanvasRenderingContext2D;
const dark = "#18162c";
const glass = "#101931";

// Use the nominal 78 × 48 silhouette for both the cached body and live highlights.
export function laserBody(c: C, p: Part, color: string, on: boolean) {
  c.scale(100 / 78, 100 / 48);
  const { box, shape, shade, stroke, brass, steel, screw, line, stops } =
    palette(c, color);
  const beam = spectrum[p.band ?? 0];
  const shell = shade(3, 41, "#fff2dc", color, color, "#44254e", "#211831");
  const metal = shade(
    6,
    36,
    "#fff8bf",
    "#ffcc61",
    "#b55115",
    "#753019",
    "#ffbb4a",
  );
  // Feet and rear heat sink.
  for (const x of [9, 43]) {
    box(x, 39, 16, 8, 2, steel(39, 8), 1.6);
    box(x - 1, 44, 18, 3, 1, dark);
  }
  box(1, 10, 13, 28, 4, steel(10, 28), 1.8);
  for (let y = 15; y <= 33; y += 6) line(3, y, 7, y, dark, 2);
  shape(
    "M7 11Q7 4 15 3H43Q48 3 51 7L56 13V35L49 42Q47 44 42 44H15Q7 44 7 37Z",
    shell,
    2,
  );
  stroke("M10 13Q10 6 16 6H42Q46 6 48 9", "#fff7dbb0", 1.5);
  stroke("M11 35Q11 40 16 40H43L49 35", "#ffdbeb59", 1.3);
  for (const y of [10, 37]) screw(15, y, 2.25);
  for (let j = 0; j < 3; j++) {
    const x = 24 + 6 * j;
    line(x, 11, x + 2, 8, dark, 2.5);
    line(x, 12.7, x + 2, 9.7, "#ffffff60", 0.8);
  }

  // The glass tube retains its selected band even when the power is off.
  box(11, 15, 42, 18, 8, brass(15, 18), 1.5);
  box(13, 17, 39, 14, 6, glass, 1);
  box(16, 21, 32, 6, 3, shade(21, 6, dark, beam, dark));
  if (on) box(16, 23, 33, 2, 1, "#fffde5");
  for (const x of [25, 33, 41]) {
    c.save();
    c.translate(x, 24);
    stroke("M-2 -4L2 0L-2 4", dark, 4);
    stroke("M-2 -4L2 0L-2 4", on ? "#fffce4" : beam, 2);
    c.restore();
  }
  stroke("M17 19H29", "#c7faff91", 1);

  // Machined ribs and a stepped brass bezel surround the convex lens.
  box(48, 9, 20, 30, 4, steel(9, 30), 1.8);
  for (const x of [48, 54]) box(x, 7, 4, 34, 2, steel(7, 34), 1.4);
  box(60, 5, 10, 38, 3, metal, 1.8);
  line(63, 10, 63, 35, "#fff8cc99", 1);
  function rim(
    x: number,
    w: number,
    h: number,
    fill: CanvasGradient | string,
    width = 0,
  ) {
    c.beginPath();
    c.ellipse(x, 24, w, h, 0, 0, Math.PI * 2);
    c.fillStyle = fill;
    c.fill();
    if (width) {
      c.strokeStyle = dark;
      c.lineWidth = width;
      c.stroke();
    }
  }
  rim(68, 9, 18, brass(6, 36), 1.7);
  rim(69, 7.7, 15.4, glass);
  c.save();
  c.translate(70, 24);
  c.scale(1, 2);
  const lens = stops(c.createRadialGradient(1, 0, 0, 0, 0, 6.6), [
    on ? "#ffffff" : beam,
    on ? beam : beam + "bc",
    on ? beam : "#252542",
    glass,
  ]);
  c.beginPath();
  c.arc(0, 0, 6.5, 0, Math.PI * 2);
  c.fillStyle = lens;
  c.fill();
  stroke("M-4 -2Q-3 -5 0 -5", "#fff9e4", 1.2);
  stroke("M1 5Q4 4 5 1", beam, 0.9);
  c.restore();
  if (on) {
    rim(73, 4.6, 6, beam);
    rim(74, 3.8, 3, "#fffde4");
  }
}

export function laserPulse(c: C, p: Part, t: number) {
  c.save();
  c.scale(((p.mirror ? -1 : 1) * p.w) / 78, ((p.flip ? -1 : 1) * p.h) / 48);
  c.translate(-39, -24);
  const beam = spectrum[p.band ?? 0];
  const phase = (t % 96) / 96;
  const power = 0.78 + 0.18 * Math.cos(phase * Math.PI * 2);
  const g = c.createRadialGradient(74, 24, 0, 74, 24, 14);
  g.addColorStop(0, "#ffffff");
  g.addColorStop(0.35, beam + "a0");
  g.addColorStop(1, beam + "00");
  c.globalAlpha *= power;
  c.fillStyle = g;
  c.fillRect(60, 10, 28, 28);
  c.fillStyle = "#fff";
  c.beginPath();
  c.ellipse(74, 24, 1.15, 6 * power, 0, 0, Math.PI * 2);
  c.fill();
  // Pass a reflection across the glass without obscuring the arrows.
  c.globalAlpha *= Math.sin(phase * Math.PI);
  const x = 18 + 26 * phase;
  c.fillStyle = beam;
  c.beginPath();
  c.ellipse(x, 19, 3, 0.8, 0, 0, Math.PI * 2);
  c.fill();
  c.fillStyle = "#fff";
  c.fillRect(x - 1, 18.5, 2, 1);
  c.restore();
}
