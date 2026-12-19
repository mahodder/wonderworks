import { palette } from "./palette.ts";
import { hubY } from "./wind.ts";
import type { PartFrame } from "./part-animation.ts";

export function windTurbineArt(
  c: CanvasRenderingContext2D,
  color: string,
  on: boolean,
  frame?: PartFrame,
) {
  const {
    shape,
    stroke,
    box,
    dot,
    screw,
    stops,
    shade,
    brass,
    enamel,
    cream,
    recess,
    shadow,
    clear,
    line,
  } = palette(c, color);
  const pearl = stops(c.createLinearGradient(-11, 0, 12, 0), [
    "#839faf",
    "#e0f4f0",
    "#fffef2",
    "#bdd9df",
    "#66839e",
  ]);
  // A tapered porcelain mast with a cast, bolted generator foot.
  shadow();
  shape("M-6 -27H6L12 83H-12Z", pearl, 2.3);
  clear();
  stroke("M-3 -11L-6 78", "#fffdf1bd", 1.6);
  shape("M-7 -10H7L7.5 1Q0 3 -7.5 1Z", "#34476651");
  box(-12, 62, 24, 21, 4, enamel(62, 21), 2);
  box(-20, 76, 40, 13, 4, brass(76, 13), 2);
  shadow();
  box(-36, 84, 72, 15, 5, shade(84, 15, "#728ba1", "#27415c", "#17233b"), 2);
  clear();
  box(-34, 80, 68, 13, 5, enamel(80, 14), 2);
  screw(-26, 86, 3.4);
  screw(26, 86, 3.4);
  box(-16, 82, 32, 9, 3, recess, 1);
  const level = frame?.level ?? Number(on);
  for (let i = 0; i < 5; i++)
    box(
      -13 + i * 5.5,
      84,
      4.1,
      5,
      1,
      level > i * 0.21 ? (i > 2 ? "#fff38c" : "#70ffdd") : "#47657a",
    );
  c.translate(0, hubY);
  const speed = Math.abs(frame?.speed ?? 0);
  if (speed > 0.23 && !frame?.reduced) {
    c.save();
    c.globalAlpha *= Math.min(0.52, 0.37 * speed);
    for (let k = 0; k < 3; k++) {
      const a = (frame?.travel ?? 0) + (k * 2 * Math.PI) / 3 - Math.PI / 2;
      const sign = Math.sign(frame!.speed);
      c.beginPath();
      c.arc(0, 0, 68, a - sign * 0.22, a - sign * 0.71, sign > 0);
      c.lineWidth = 1.4;
      c.strokeStyle = "#c4f9ff";
      c.stroke();
    }
    c.restore();
  }
  dot(0, 0, 17.5, brass(-18, 36), 2);
  dot(0, 0, 14, recess, 1);
  c.save();
  c.rotate(frame?.travel ?? 0);
  const blade = stops(c.createLinearGradient(-10, 0, 9, 0), [
    "#bcd8e5",
    "#fffef6",
    "#e0f7f3",
    "#89b4c8",
    "#436781",
  ]);
  for (let i = 0; i < 3; i++) {
    shadow();
    shape(
      "M-4 -9Q-5 -17 -9 -23C-14 -32 1 -57 6 -66Q8 -70 10 -66L6 -24L4 -9Z",
      blade,
      2.25,
    );
    clear();
    shape("M-8 -24Q-2 -30 9 -64L6 -24L4 -11H1Q4 -22 -8 -24Z", "#3a627648");
    stroke("M-6 -29Q-6 -37 3 -53", "#fffef4", 2);
    shape(
      "M1 -56L6 -66Q8 -69 9 -65L8.4 -55Z",
      shade(-67, 13, "#ffe6a7", "#ff7843", "#d3432c"),
      1.15,
    );
    shape("M-2 -50L0 -54L8.4 -53L8 -49Z", color, 0.7);
    shape("M-6 -18L5 -20L4 -12L-4 -11Z", enamel(-20, 9), 1.4);
    line(-4, -17, 3, -18, cream, 1);
    c.rotate((2 * Math.PI) / 3);
  }
  c.restore();
  // Fixed lightning emblem stays readable through the entire turn.
  dot(0, 0, 14.6, enamel(-15, 31), 2);
  dot(0, 0, 10.6, brass(-11, 22), 1.6);
  dot(0, 0, 8.7, recess, 1);
  if (on && !frame?.reduced) {
    c.shadowColor = "#ffcf4a";
    c.shadowBlur = 7;
  }
  shape("M1 -7L-5 1H-1L-2 7L5 -2H1L3 -7Z", on ? "#fff470" : "#a2c2cd");
  clear();
  stroke("M-11 -4Q-10 -9 -5 -11", "#ffffeea3", 1.6);
}
