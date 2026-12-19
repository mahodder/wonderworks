import { visitorArt } from "./visitor-art.ts";
import type { Visit } from "./part-animation.ts";
import {
  type Brush as C,
  beams,
  box,
  cog,
  dot,
  enamel,
  glow,
  line,
  oval,
  shape,
  tau,
} from "./scenery-art.ts";

const ink = "#352423",
  gold = "#ffcb62",
  cream = "#fff4c1";
const { sin, cos } = Math;
// Anchor props to the frame while keeping their own proportions on tall boards.
function mount(c: C, x: number, y: number) {
  c.translate(x, y);
  const { a, d } = c.getTransform();
  c.scale(Math.min(1, d / a), Math.min(1, a / d));
}
// Small polished surfaces share the same upper-left light as the cabinets.
function jewel(
  c: C,
  x: number,
  y: number,
  r: number,
  tint: string,
  base = ink,
) {
  const g = c.createRadialGradient(x - 0.32 * r, y - 0.45 * r, 0, x, y, r);
  g.addColorStop(0, "#fffbd3");
  g.addColorStop(0.28, tint);
  g.addColorStop(0.85, base);
  g.addColorStop(1, tint);
  dot(c, x, y, r, g);
  dot(c, x - 0.3 * r, y - 0.45 * r, r * 0.14, "#fff");
}
function glint(c: C, x: number, y: number, t: number, r: number) {
  const pulse = Math.max(0, cos(t)) ** 18;
  if (pulse < 0.01) return;
  c.save();
  mount(c, x, y);
  c.globalAlpha *= pulse;
  glow(c, 0, 0, r * 1.7, "#ffd679");
  c.rotate(0.24 * sin(t));
  c.scale(r, r);
  shape(
    c,
    "M0 -1 Q.07 -.06 .76 0 Q.07 .06 0 1 Q-.07 .06 -.76 0 Q-.07 -.06 0 -1",
    "#fffce2",
  );
  c.restore();
}
function cloud(c: C, x: number, y: number, s: number, color: string) {
  c.save();
  mount(c, x, y);
  c.scale(s, s);
  shape(c, "M-65 0Q-62-12-41-11Q-26-46 2-29Q23-24 27-13Q56-17 66 0Z", color);
  c.restore();
}
function bulb(c: C, x: number, y: number, t: number, col: string) {
  const pulse = 0.65 + 0.35 * sin(t * 2.5);
  line(c, x, 0, x, y, ink, 3);
  box(c, x - 7, y - 15, 14, 10, "#6a3513");
  for (let i = 0; i < 3; i++)
    line(c, x - 6, y - 14 + i * 3, x + 6, y - 14 + i * 3, gold, 1.4);
  glow(c, x, y, 36 + pulse * 14, col);
  jewel(c, x, y, 9, col, "#b56319");
  line(c, x - 3, y - 4, x, y + 3, cream, 1);
  line(c, x + 3, y - 4, x, y + 3, cream, 1);
  dot(c, x - 2, y - 3, 3, cream);
}
function bench(c: C, t: number) {
  beams(c, t, 891, "#ffd581");
  glow(c, 34, 116, 58 + 7 * sin(t * 4) + 3 * sin(11 * t), "#ffac40");
  glint(c, 954, 83, t * 1.7, 14);
  c.save();
  mount(c, 110, 47);
  line(c, -54, -5, 0, -5, "#8f511e", 13);
  line(c, -54, -9, 0, -9, gold);
  cog(c, 0, 0, 35, t * 0.62);
  cog(c, 45, -16, 17, -t * 1.24, 6);
  c.restore();
  bulb(c, 83, 116, t, "#ffbe4f");
  // A clockwork firefly surveys the workbench.
  c.save();
  mount(c, 817 + 54 * sin(t * 0.84), 94 + 13 * cos(2 * t) + 5 * sin(5 * t));
  c.rotate(0.13 * cos(t * 2));
  glow(c, 11, 1, 30 + 9 * sin(t * 4), "#ffd243");
  for (let j = 0; j < 2; j++) {
    oval(c, 2, -8, 13, 4, "#b5fafebf", -0.72 + 0.53 * sin(t * 20 + j * 2));
  }
  oval(c, 3, 0, 14, 8, ink);
  jewel(c, 10, 0, 7, "#ffe76d", "#b45010");
  dot(c, 11, -2, 3, cream);
  cog(c, -1, 0, 7, t * 3, 8);
  dot(c, -10, 0, 7, "#384541");
  jewel(c, -12, -2, 4, "#8ee7fa");
  line(c, -14, -4, -20, -10, ink);
  dot(c, -20, -10, 2, gold);
  c.restore();
}
function leaves(
  c: C,
  x: number,
  y: number,
  s: number,
  t: number,
  dark = false,
) {
  c.save();
  mount(c, x, y);
  c.scale(s, s);
  for (let j = 0; j < 8; j++) {
    c.save();
    c.rotate(j * 0.38 - 1.26 + 0.12 * sin(t * 1.7 + j));
    const length = 21 + ((j * 17) % 29);
    oval(
      c,
      0,
      length,
      10,
      length * 0.86,
      enamel(
        c,
        length,
        dark
          ? ["#50a644", "#164b35", "#082e25"]
          : ["#d4eb5a", j % 2 ? "#70a727" : "#2c8543", "#113b1c"],
      ),
      0.1,
    );
    line(c, 0, 5, -1, 1.55 * length, dark ? "#27614b" : "#9fc653", 1.5);
    for (let k = 1; k <= 3; k++) {
      const a = length * k * 0.33;
      for (const d of [-1, 1]) line(c, 0, a, d * 7, a + 6, "#c0ee763f", 0.95);
    }
    c.restore();
  }
  c.restore();
}
function bird(c: C, t: number, toucan: boolean) {
  const head = toucan ? "#132d36" : "#248ba7";
  c.save();
  c.rotate(0.1 * sin(3 * t));
  shape(c, "M-13 5L-42 26L-25 25L-5 19Z", head, ink);
  oval(
    c,
    0,
    2,
    22,
    25,
    enamel(c, 24, [toucan ? "#387588" : "#62d8f5", head, "#06202a"]),
  );
  oval(c, 8, 6, 14, 17, toucan ? "#ffdc63" : "#ff9355");
  oval(
    c,
    -11,
    5,
    10,
    19,
    toucan ? "#1f4d56" : "#52cce0",
    1 + 0.28 * sin(5 * t),
  );
  for (let j = 0; j < 3; j++)
    oval(
      c,
      -14 + j * 5,
      7 - j * 3,
      10,
      3,
      "#c0feff50",
      -0.5 + 0.2 * sin(t * 5),
    );
  c.translate(9, -18);
  c.rotate(0.18 * sin(t * 2));
  jewel(c, 0, 0, 17, toucan ? "#34596b" : "#4ac6ea", head);
  oval(c, -4, -11, 7, 2, "#ffffee55", -0.3);
  oval(c, 5, 0, 10, 12, cream);
  if (toucan) {
    shape(c, "M11-5 Q46-15 51 12 Q37 5 11 6Z", "#ff9d23", ink);
    shape(c, "M37-6 Q49-2 51 12L39 8Z", "#ea492a");
    line(c, 16, 0, 37, 1, "#ffe578");
  } else shape(c, "M13-1L28 4L12 7Z", gold, ink);
  oval(
    c,
    5 + 1.4 * sin(t * 1.9),
    -2,
    5,
    Math.cos(t * 2 + 1) > 0.99 ? 1 : 6,
    ink,
  );
  if (Math.cos(t * 2 + 1) <= 0.99)
    dot(c, 6 + 1.4 * sin(t * 1.9), -4, 1.8, "white");
  c.restore();
}
function forest(c: C, t: number, jungle: boolean) {
  if (jungle) glow(c, 34, 123, 61 + 7 * sin(t * 3), "#ff9a21");
  else glow(c, 34, 351, 52 + 6 * sin(t * 3), "#ffbf3b");
  glint(c, jungle ? 962 : 30, jungle ? 233 : 273, 1.2 * t, 12);
  beams(c, t, jungle ? 420 : 790, jungle ? "#c0ff72" : "#fff380");
  for (let i = 0; i < 11; i++) {
    const x = 50 + i * 89;
    oval(c, x, 557, 94, 20 + (i % 3) * 14, "#062f274a");
    if (i % 3 === 1) oval(c, x, 553, 59, 24, "#123c265c");
  }
  leaves(c, 78, 0, 1.23, t, true);
  leaves(c, 931, 4, 1.22, t);
  leaves(c, 813, -12, 0.87, t, true);
  if (jungle) {
    for (let i = 0; i < 3; i++) {
      const x = 782 + 54 * i;
      c.beginPath();
      c.moveTo(x, 0);
      c.quadraticCurveTo(x, 160 - i * 32, x + 87, 8);
      c.strokeStyle = "#123929";
      c.lineWidth = 5;
      c.stroke();
      for (let j = 0; j < 4; j++)
        oval(
          c,
          x + 7 + j * 4,
          27 + j * 12,
          6,
          12,
          j % 2 ? "#619934" : "#438532",
          0.7 * sin(j + t),
        );
    }
    leaves(c, 931, 487, 0.96, -t);
    for (let i = 0; i < 6; i++) {
      const x = 863 + 45 * cos(t + i * 2),
        y = 418 + 42 * sin(i * 31 + t * 0.76);
      glow(c, x, y, 15, "#beff42");
      dot(c, x, y, 2, cream);
    }
  }
  c.save();
  mount(c, 121, jungle ? 112 : 95);
  c.rotate(0.025 * sin(t * 1.6));
  shape(c, "M-84 11Q-21 33 59 13Q22 39 -84 36Z", "#76411e", "#452919");
  line(c, -58, 24, 28, 23, "#d49246", 3);
  for (let i = -1; i <= 1; i += 2) line(c, i * 7, 16, i * 7, 26, "#ea9c36", 4);
  bird(c, t, jungle);
  c.restore();
  leaves(c, 57, 76, 0.61, t);
  if (!jungle) bulb(c, 903, 107, t, "#ffcf62");
}
function clock(c: C, t: number) {
  glow(c, 966, 230, 85 + 9 * sin(1.2 * t), "#ff7722");
  glint(c, 953, 92, 1.6 * t, 15);
  c.save();
  c.beginPath();
  c.rect(80, 390, 840, 150);
  c.clip();
  // Receding rooftops and lit workshop windows.
  for (let i = 0; i < 23; i++) {
    const x = 50 + i * 40,
      y = 538 - ((i * 37) % 35);
    box(c, x, y, 39, 70, "#2d15285e");
    c.fillStyle = "#25182959";
    c.beginPath();
    c.moveTo(x - 4, y);
    c.lineTo(x + 19, y - 16);
    c.lineTo(x + 43, y);
    c.fill();
    for (let j = 0; j < 3; j++)
      box(c, x + 6 + j * 11, y + 6, 5, 10, "#ffb75042", 1);
  }
  c.restore();
  c.save();
  mount(c, 867, 70);
  c.save();
  c.rotate(0.36 * sin(t * Math.PI));
  line(c, 0, 0, 0, 109, "#764321", 8);
  line(c, 0, 0, 0, 109, gold, 3);
  dot(c, 0, 110, 19, ink);
  jewel(c, 0, 110, 17, gold, "#a24b0c");
  line(c, -12, 110, 12, 110, "#ffde8270", 1);
  dot(c, -4, 104, 5, "#ffeb9c");
  c.restore();
  line(c, 0, -80, 0, 0, "#49291d", 12);
  line(c, -2, -80, -2, 0, gold, 4);
  cog(c, 40, -26, 26, t * 0.58);
  cog(c, 0, 0, 47, -t * 0.29, 24);
  dot(c, 0, 0, 35, ink);
  dot(c, 0, 0, 32, enamel(c, 32, ["#ffdc88", "#fff1ba", "#d89347"]));
  for (let j = 0; j < 12; j++) {
    c.rotate(tau / 12);
    line(c, 0, -29, 0, j % 3 ? -25 : -21, ink, 2.4);
  }
  for (const [a, l] of [
    [t * 0.07 - 1, 15],
    [t * 0.84, 21],
  ]) {
    line(c, 0, 0, sin(a) * l, -cos(a) * l, ink, 3.5);
  }
  const sec =
    (Math.floor(t) * tau) / 60 +
    0.105 * (1 - (1 - Math.min(1, (t % 1) * 7)) ** 3);
  line(
    c,
    -sin(sec) * 5,
    cos(sec) * 5,
    sin(sec) * 26,
    -cos(sec) * 26,
    "#c13721",
    1.5,
  );
  jewel(c, 0, 0, 4, gold);
  oval(c, -9, -18, 15, 4, "#fff9dc77", -0.44);
  c.restore();
  glow(c, 50, 246 + 22 * sin(t * 0.6), 89, "#ff8249");
}
function orbit(c: C, t: number) {
  const x = 166,
    y = 102;
  c.save();
  mount(c, x, y);
  c.rotate(-0.39);
  glow(c, 0, 0, 84, "#8271ce");
  oval(c, 0, 0, 86, 15, "#baa0fa73");
  const g = c.createRadialGradient(-21, -27, 3, 0, 0, 51);
  g.addColorStop(0, "#b4c7ff");
  g.addColorStop(0.52, "#866ddc");
  g.addColorStop(1, "#271c58");
  dot(c, 0, 0, 49, g);
  c.save();
  c.clip();
  for (let j = -2; j <= 2; j++)
    oval(c, -18 + 6 * sin(t * 0.55), j * 14, 68, 3, "#ffe6fd34", 0.04);
  c.restore();
  c.beginPath();
  c.ellipse(0, 0, 84, 15, 0, 0, Math.PI);
  c.lineWidth = 6;
  c.strokeStyle = "#e2b8ff";
  c.stroke();
  for (const r of [74, 80, 91]) {
    c.beginPath();
    c.ellipse(0, 0, r, r * 0.19, 0, 0, Math.PI);
    c.lineWidth = 1.3;
    c.strokeStyle = "#fff4d6ab";
    c.stroke();
  }
  const moon = t * 0.72;
  if (sin(moon) > 0 || Math.abs(cos(moon)) > 0.52)
    jewel(c, 98 * cos(moon), 22 * sin(moon), 6, "#f0dfca", "#73659a");
  c.restore();
  const a = t * 0.68;
  c.save();
  mount(c, 788 + 96 * sin(a), 86 + 40 * cos(a));
  c.rotate(0.42 + 0.28 * sin(t));
  for (const d of [-1, 1]) {
    box(c, d * 23 - 13, -9, 26, 18, "#a9ddfc");
    box(c, d * 23 - 12, -8, 24, 16, "#2252a3");
    for (let j = -1; j <= 1; j++)
      line(c, d * 23 + 6 * j, -8, d * 23 + 6 * j, 8, "#87cbea", 1);
    line(c, d * 23 - 12, 0, d * 23 + 12, 0, "#87cbea", 1);
  }
  box(c, -9, -13, 18, 26, "#ffce6a");
  box(c, -6, -10, 12, 19, "#f5efe3");
  jewel(c, 0, 0, 6, "#68cbff", "#1b3965");
  oval(c, 0, -13, 10, 3, "#db9029");
  line(c, 0, -12, 0, -22, cream);
  dot(c, 0, -22, 3, "#ff7053");
  glow(c, 0, -22, 10 + 3 * sin(t * 5), "#ff7549");
  c.restore();
  const u = (t % 7) / 7;
  if (u < 0.19) {
    const xx = 420 + u * 1600,
      yy = 10 + u * 540;
    c.save();
    c.globalAlpha = Math.sin((Math.PI * u) / 0.19);
    for (let i = 0; i < 15; i++)
      line(
        c,
        xx - i * 6,
        yy - i * 2,
        xx - (i + 1) * 6,
        yy - (i + 1) * 2,
        "#bbeaff",
        3 - i * 0.2,
      );
    glow(c, xx, yy, 17, "#9feaff");
    c.restore();
  }
}
function factory(c: C, t: number) {
  glow(c, 967, 118, 10 + 5 * cos(5 * t), "#ff4b29");
  glint(c, 32, 58, t * 1.6, 16);
  const colors = ["#f4624c", "#ffcf53", "#40babe", "#8f91ec"];
  for (let i = 0; i < 11; i++) {
    const x = 106 + i * 34,
      y = 13 + 32 * sin((i * Math.PI) / 10);
    if (i < 10)
      line(
        c,
        x,
        y,
        x + 34,
        13 + 32 * sin(((i + 1) * Math.PI) / 10),
        cream,
        1.5,
      );
    c.save();
    mount(c, x, y);
    c.rotate(0.13 * sin(t * 2 + i));
    shape(c, "M-12 0H12L0 22Z", colors[i % 4], ink);
    shape(c, "M-10 1L0 2V19Z", "#ffffef42");
    line(c, -10, 1, 10, 1, gold, 1.5);
    c.restore();
  }
  const x = 726 + 91 * sin(t * 0.92),
    y = 73 + 28 * cos(t * 1.84);
  line(c, 616, 28, 834, 28, "#07162c", 9);
  line(c, 616, 26, 834, 26, "#c39b72", 2);
  line(c, x, 28, x, y, "#b8d3ed", 4);
  c.save();
  mount(c, x, y);
  const steel = enamel(c, 25, ["#719ec3", "#ebfeff", "#6a98ab", "#29486a"]);
  const grab = 0.34 + 0.28 * cos(t * 1.84);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    c.rotate(-grab);
    shape(c, "M4 0L18 10L17 24L11 30L12 14L0 9Z", steel, ink);
    line(c, 16, 11, 15, 21, "#f3fbff", 1.6);
    c.restore();
  }
  box(c, -16, -8, 32, 18, ink, 5);
  box(c, -15, -7, 30, 16, enamel(c, 10, ["#ffc674", "#eb4021", "#811815"]), 4);
  line(c, -11, -5, 11, -5, "#ffd69a", 1.8);
  for (const j of [-10, 0, 10]) jewel(c, j, 1, j ? 2 : 6, gold);
  c.restore();
  c.save();
  c.beginPath();
  c.rect(114, 451, 318, 89);
  c.clip();
  box(c, 114, 510, 318, 21, "#0b1c32");
  line(c, 114, 511, 432, 511, gold, 2);
  line(c, 114, 529, 432, 529, "#b36b2e", 3);
  for (let i = 0; i < 14; i++) {
    c.save();
    mount(c, 122 + i * 24, 520);
    c.rotate(t * 3);
    dot(c, 0, 0, 7, gold);
    dot(c, 0, 0, 5, "#974628");
    line(c, -3, 0, 3, 0, cream, 2);
    c.restore();
  }
  for (let i = 0; i < 5; i++) {
    const x = 75 + ((t * 31 + i * 84) % 420);
    c.save();
    c.globalAlpha *= Math.max(0, Math.min(1, (x - 113) / 26, (396 - x) / 26));
    const wrap = c.createLinearGradient(x, 0, x + 36, 0);
    wrap.addColorStop(0, colors[i % 4]);
    wrap.addColorStop(0.14, "#fff3ba");
    wrap.addColorStop(0.28, colors[i % 4]);
    wrap.addColorStop(1, colors[i % 4]);
    box(c, x, 481, 36, 30, wrap);
    box(c, x + 26, 481, 10, 30, "#46162c55");
    box(c, x, 482, 36, 5, "#46162c44");
    box(c, x - 2, 477, 40, 8, colors[(i + 2) % 4]);
    box(c, x + 15, 477, 6, 34, cream);
    line(c, x, 478, x + 36, 478, "#fffdda", 1.3);
    for (const d of [-1, 1]) {
      oval(c, x + 18 + d * 6, 474, 8, 4, gold, d * -0.52);
      oval(c, x + 18 + d * 6, 474, 5, 2, "#ac561b", d * -0.52);
    }
    jewel(c, x + 18, 476, 4, gold);
    c.restore();
  }
  c.restore();
}
function laboratory(c: C, t: number) {
  for (const [x, y, color] of [
    [33, 152, "#beff3a"],
    [33, 290, "#21dfff"],
    [966, 142, "#cc65ff"],
    [966, 363, "#ff9832"],
  ] as const) {
    glow(c, x, y, 41 + 10 * sin(t * 2 + x), color);
    for (let j = 0; j < 5; j++) {
      const u = (t * 0.38 + j * 0.213) % 1;
      dot(
        c,
        x + 8 * sin(j * 2 + u),
        y + 10 - 37 * u,
        2.6 * (1 - u) + 0.3,
        cream,
      );
    }
  }
  c.save();
  mount(c, 168, 95);
  glow(c, 0, 0, 88, "#359aff");
  for (let i = 0; i < 3; i++) {
    c.rotate(Math.PI / 3);
    const a = t * 1.6 + i * 2;
    c.beginPath();
    c.ellipse(0, 0, 58, 18, 0, 0, tau);
    c.strokeStyle = "#86fffa99";
    c.lineWidth = 2;
    c.stroke();
    const x = 58 * cos(a),
      y = 18 * sin(a);
    glow(c, x, y, 14, "#7affff");
    dot(c, x, y, 5, "#d6fff9");
  }
  jewel(c, 0, 0, 13, "#ffae3d", "#ad281b");
  for (let j = 0; j < 3; j++)
    jewel(
      c,
      12 * cos(j * 2.1 + t),
      11 * sin(j * 2.1 + t),
      6,
      j % 2 ? "#ff6655" : "#5adff7",
      "#842537",
    );
  dot(c, 5, -5, 6, "#fff2bb");
  c.restore();
  for (let i = 0; i < 6; i++) {
    c.save();
    mount(c, 870 - (i % 2) * 33, 316 + i * 36);
    c.strokeStyle = "#75eec550";
    c.lineWidth = 2;
    c.beginPath();
    for (let j = 0; j < 6; j++)
      c.lineTo(23 * cos((j * tau) / 6), 23 * sin((j * tau) / 6));
    c.closePath();
    c.stroke();
    dot(c, 23, 0, 3, "#cbfff6");
    c.restore();
  }
}
function sea(c: C, t: number) {
  beams(c, t, 714, "#8dfff6");
  beams(c, t, 335, "#a5eaff");
  for (let i = 0; i < 12; i++) {
    const x = 125 + i * 64,
      y = 27 + 7 * sin(i + t * 1.2);
    c.beginPath();
    c.moveTo(x - 18, y);
    c.quadraticCurveTo(x + 12, y + 10 * sin(i + t), x + 54, y - 5);
    c.strokeStyle = "#a7eaff41";
    c.lineWidth = 3;
    c.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.068 + i * 0.055) % 1;
    c.save();
    mount(
      c,
      928 - 860 * u,
      105 + 24 * sin(u * 6 + i * 4) + 16 * sin(t + i * 2),
    );
    c.globalAlpha = Math.min(1, u * 14, (1 - u) * 14) * 0.88;
    c.scale(0.7 + 0.22 * sin(i), 0.7 + 0.22 * sin(i));
    c.rotate(0.1 * cos(t * 4 + i));
    const col = i % 2 ? "#67e4ed" : "#ffbe43";
    c.save();
    c.translate(17, 0);
    c.scale(0.8 + 0.2 * cos(t * 9 + i), 1);
    shape(c, "M0 0L20-13Q16 0 20 13Z", col);
    c.restore();
    oval(c, 0, -10, 10, 5, col, -0.2);
    oval(
      c,
      0,
      0,
      21,
      13,
      enamel(c, 14, ["#ffffcf", col, i % 2 ? "#0e628a" : "#be4417"]),
    );
    oval(c, 1, 0, 3, 13, "#fff6ce", -0.22);
    oval(c, 10, 0, 2, 10, "#fff6ce", -0.2);
    oval(c, -3, 3, 8, 4, "#fff5ce9c", 0.42 * sin(8 * t + i));
    oval(c, -6, -9, 7, 1.6, "#fff9cc99", -0.16);
    dot(c, -11, -3, 4, cream);
    dot(c, -12, -3, 2.5, ink);
    dot(c, -13, -4, 0.9, "#fff");
    c.restore();
  }
  for (let i = 0; i < 14; i++) {
    const x = i < 7 ? 103 + i * 13 : 902 - (i - 7) * 14;
    const top = 448 + 61 * sin(i * 13.74),
      lean = 14 * sin(t * 1.8 + i);
    c.fillStyle = i % 3 === 1 ? "#247e84" : "#126570";
    c.beginPath();
    c.moveTo(x - 9, 534);
    c.quadraticCurveTo(x + lean, 485, x + lean * 1.2, top);
    c.quadraticCurveTo(x + lean + 10, 483, x + 7, 534);
    c.fill();
    if (i % 2)
      for (let j = -1; j <= 1; j++) {
        line(c, x, 533, x + 10 * j, 503 + j * 6, "#fd826e", 4);
        dot(c, x + 10 * j, 503 + j * 6, 4, "#ffbd9d");
      }
  }
}
function sweet(c: C, t: number) {
  c.save();
  c.beginPath();
  c.rect(82, 25, 836, 509);
  c.clip();
  for (let i = 0; i < 22; i++) {
    const x = 104 + i * 37;
    const h = 10 + 6 * (1 + sin(i * 13.4 + t * 0.94));
    oval(c, x, 24, 22, h + 4, "#bd5773");
    oval(c, x, 23, 22, h, "#fff4cf");
    oval(c, x, 24 + h * 0.4, 5, 2, i % 2 ? "#ea6377" : "#5cc1be", sin(i));
  }
  for (const [x, y, d] of [
    [159, 403, 1],
    [825, 442, -1],
  ]) {
    line(c, x, 530, x, y, "#762847", 14);
    line(c, x, 530, x, y, "#fff7c7", 9);
    c.save();
    mount(c, x, y);
    c.rotate(d * t * 0.75);
    dot(c, 0, 0, 44, "#8a3246");
    dot(c, 0, 0, 41, cream);
    for (let j = 0; j < 10; j++) {
      c.rotate(tau / 10);
      shape(
        c,
        "M0 0 Q34-4 40 0 A40 40 0 0 1 32 23 Q30 4 0 0",
        j % 2 ? "#fa5471" : "#ffa33b",
      );
    }
    jewel(c, 0, 0, 8, cream, "#d95749");
    for (let j = 0; j < 12; j++) {
      c.rotate(tau / 12);
      dot(c, 0, 38, 1.5, cream);
    }
    c.restore();
    c.save();
    mount(c, x, y);
    oval(c, -15, -18, 16, 6, "#fff8e697", -0.56);
    dot(c, 0, 0, 41, enamel(c, 41, ["#fff8cf88", "#ffefbd00", "#78103644"]));
    c.restore();
  }
  for (let i = 0; i < 17; i++) {
    const x = 96 + i * 50,
      y = 528 + 6 * sin(t * 1.4 + i * 0.74);
    oval(
      c,
      x,
      y,
      27,
      16 + (i % 4) * 3,
      ["#e46480", "#ffba68", "#67c9bb"][i % 3],
    );
    const icing = c.createLinearGradient(x, y - 17, x, y + 10);
    icing.addColorStop(0, "#fff7b855");
    icing.addColorStop(0.4, "#ffffff00");
    icing.addColorStop(1, "#53082c99");
    oval(c, x, y, 27, 16 + (i % 4) * 3, icing);
    oval(c, x - 8, y - 9, 9, 3, "#fff5d895", -0.34);
  }
  c.restore();
}
function airship(c: C, t: number) {
  glow(c, 969, 432, 39 + 9 * sin(5 * t), "#ff6d1d");
  glint(c, 964, 53, 1.7 * t, 18);
  beams(c, t, 394, "#ffd898");
  for (let i = 0; i < 10; i++) {
    const u = (i * 0.382 + t * (0.027 + (i % 3) * 0.009)) % 1;
    c.save();
    c.globalAlpha *= Math.min(1, u * 8, (1 - u) * 8);
    cloud(
      c,
      70 + u * 874,
      464 + 63 * sin(i * 4),
      0.9 + (i % 4) * 0.35,
      "#ffe5bf28",
    );
    c.restore();
  }
  c.save();
  mount(c, 715 + 112 * sin(0.53 * t), 107 + 12 * cos(t * 1.45));
  c.rotate(0.07 * sin(t));
  shape(c, "M-48 0L-78-32L-69 0L-78 29Z", "#a33f26", ink);
  line(c, -28, 6, -14, 37, ink);
  line(c, 30, 6, 16, 37, ink);
  box(c, -20, 33, 44, 14, "#d4924b", 5);
  box(c, -16, 34, 36, 8, "#522e21");
  for (let i = 0; i < 4; i++) dot(c, -11 + i * 9, 38, 2.4, "#a4eff8");
  oval(c, 0, 0, 63, 28, enamel(c, 30, ["#fff4be", "#f2b456", "#8b3b1e"]));
  for (let j = -1; j <= 1; j++) {
    c.save();
    c.translate(27 * j, 0);
    c.beginPath();
    c.ellipse(0, 0, 7, 27 - 3 * j * j, 0, -Math.PI / 2, Math.PI / 2);
    c.strokeStyle = "#9d4023";
    c.lineWidth = 6;
    c.stroke();
    c.restore();
  }
  line(c, -61, 0, 61, 0, "#7c361d", 3);
  line(c, -60, -1, 60, -1, gold, 1);
  for (let i = -2; i <= 2; i++) jewel(c, i * 14, 0, 2.4, gold);
  oval(c, -2, -15, 31, 4, "#fff5d999", 0.06);
  line(c, -76, 0, -61, 0, ink, 4);
  oval(c, -77, 0, 3, 2 + 14 * Math.abs(sin(16 * t)), "#ffe09c");
  c.restore();
  c.save();
  mount(c, 965, 290);
  cog(c, 0, 0, 23, t * 0.68);
  c.restore();
  for (let i = 0; i < 5; i++) {
    const u = (i / 5 + t * 0.33) % 1;
    c.save();
    c.globalAlpha = 0.54 * sin(Math.PI * u);
    dot(c, 39 + 10 * sin(i + u * 4), 342 - u * 84, 6 + u * 13, "#fff6db");
    c.restore();
  }
}
const rooms = [
  bench,
  (c: C, t: number) => forest(c, t, false),
  clock,
  orbit,
  factory,
  laboratory,
  sea,
  sweet,
  (c: C, t: number) => forest(c, t, true),
  airship,
];
const light = [
  "#ffa64a",
  "#bcff71",
  "#ff9437",
  "#7695ff",
  "#ff9d6d",
  "#7afddf",
  "#5dfff8",
  "#ff91aa",
  "#b8ff56",
  "#ffe2ac",
];

// Pin the scenery to the painted frame, independent of camera zoom and panning.
export function worldArt(
  c: C,
  scene: number,
  tick: number,
  w: number,
  h: number,
  visit?: Visit,
) {
  if (!rooms[scene] || w <= 0 || h <= 0) return;
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  c.lineCap = c.lineJoin = "round";
  c.scale(w / 1000, h / 560);
  const hue = light[scene];
  c.globalAlpha = 0.33;
  glow(c, 160, 45, 239, hue);
  glow(c, 920, 487, 204, hue);
  c.globalAlpha = 0.95;
  rooms[scene](c, tick / 120);
  if (visit && tick >= visit.at && tick - visit.at < 264) {
    mount(c, scene >= 6 && scene <= 8 ? 690 : 758, 538);
    visitorArt(c, scene, (tick - visit.at) / 120, visit);
  }
  c.restore();
}
