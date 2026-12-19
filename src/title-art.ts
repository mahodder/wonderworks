import {
  type Brush,
  glow,
  cog,
  dot,
  tau,
  beams,
  enamel,
  box,
} from "./scenery-art.ts";

// Match the cover crop in style.css. Illustration coordinates are 1672 × 941.
export function coverFrame(w: number, h: number) {
  const ratio = w / h,
    portrait = ratio <= 0.8;
  const z = portrait ? (h * 0.57) / 941 : Math.max(w / 1672, h / 941);
  return {
    z,
    x: (w - 1672 * z) * (portrait ? 0.85 : ratio <= 1.2 ? 0.6 : 0.5),
    y: portrait ? 0 : (h - 941 * z) * 0.5,
  };
}

const track = [
  [0, 971, 261],
  [0.56, 971, 261],
  [0.94, 1019, 275],
  [1.12, 1030, 292],
  [1.33, 1004, 310],
  [1.84, 899, 342],
  [2.02, 885, 359],
  [2.23, 919, 377],
  [2.82, 1056, 403],
  [3.04, 1071, 421],
  [3.24, 1046, 442],
  [3.87, 910, 490],
  [4.07, 898, 505],
  [4.31, 946, 529],
  [4.84, 1077, 553],
  [5.01, 1093, 564],
  [5.29, 1128, 604],
  [5.65, 1128, 639],
  [6.11, 1128, 651],
];
// Smooth the bends with a cubic interpolant and reverse spin as the marble changes direction.
export function marbleAt(time: number) {
  const t = Math.min(track.at(-1)![0], Math.max(0, time));
  let i = 0;
  while (i < track.length - 2 && t > track[i + 1][0]) i++;
  const a = track[i],
    b = track[i + 1],
    u = (t - a[0]) / (b[0] - a[0]);
  const sample = (axis: number) => {
    const l = track[Math.max(i - 1, 0)][axis],
      r = track[Math.min(i + 2, track.length - 1)][axis],
      x = a[axis],
      y = b[axis];
    if (x === y) return x;
    return (
      x +
      (y - x) * u * u * (3 - 2 * u) +
      0.5 * u * (1 - u) * ((1 - u) * (y - l) - u * (r - x))
    );
  };
  const x = sample(1),
    y = sample(2);
  return { x, y, spin: (x - track[0][1]) / 29 };
}
function eye(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  look: number,
  down: number,
  blink: number,
) {
  c.save();
  c.translate(x, y);
  c.rotate(0.42);
  c.scale(w / 32, h / 38);
  dot(c, 0, 0, 40, "#25150e");
  c.scale(1, Math.max(0.05, 1 - blink));
  const g = c.createRadialGradient(3, 1, 4, 0, 0, 39);
  g.addColorStop(0, "#fffbd5");
  g.addColorStop(0.82, "#ffdb83");
  g.addColorStop(1, "#ffa843");
  c.beginPath();
  c.ellipse(0, 0, 32, 38, 0, 0, tau);
  c.fillStyle = g;
  c.fill();
  c.clip();
  c.translate(look, down);
  c.beginPath();
  c.ellipse(0, 0, 16, 22, 0, 0, tau);
  c.fillStyle = "#532608";
  c.fill();
  dot(c, 0, -4, 15, "#180e0d");
  dot(c, -6, -11, 4.3, "#fff");
  dot(c, 6, -8, 2.7, "#ffedd1");
  c.restore();
}
const armPath =
  "M107 45 Q114 13 144 11 L165 13 Q201 15 198 46 Q213 39 222 51 L264 95 Q272 107 262 117 Q286 133 255 160 Q238 168 226 148 Q201 160 190 146 L166 103 L159 95 L151 95 L149 83 L140 84 L134 90 Q119 85 112 66 L122 62 L142 77 L150 72 L154 44 L149 35 L136 37 L128 33 L117 46Z";
// Pivot the original enamel forearm at the elbow, keeping the shoulder fixed.
function wave(c: Brush, cover: HTMLImageElement, angle: number) {
  if (angle < 0.001) return;
  const arm = new Path2D(armPath);
  c.save();
  c.translate(909, 192);
  // Fill the whole patch behind the claw, including the gaps between its fingers.
  // Feather the light into the existing shaft of sunlight above the marble track.
  c.save();
  c.translate(180, 77);
  c.rotate(0.78);
  c.scale(1.68, 1);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 92);
  g.addColorStop(0, "#855e31");
  g.addColorStop(0.69, "#634828");
  g.addColorStop(1, "#60412200");
  c.fillStyle = g;
  c.fillRect(-95, -95, 190, 190);
  c.restore();
  dot(c, 245, 140, 21, "#43200c");
  dot(c, 245, 140, 16, "#c3833e");
  c.translate(244, 139);
  c.rotate(angle);
  c.translate(-244, -139);
  c.clip(arm);
  c.drawImage(cover, -909, -192);
  c.restore();
}
function runner(c: Brush, cover: HTMLImageElement, t: number) {
  // A brass-lined return chute covers the original stationary ball.
  c.save();
  c.translate(970, 250);
  const metal = enamel(c, 42, ["#fff1a7", "#e6993e", "#7a3b0a", "#e88c1d"]);
  box(c, -39, -24, 78, 69, "#784014", 7);
  box(c, -38, -27, 76, 66, metal, 6);
  box(c, -34, -25, 68, 62, "#185552", 4);
  dot(c, 0, -2, 41, "#552504");
  dot(c, 0, -4, 40, metal);
  dot(c, 0, -4, 33, "#8a420a");
  dot(c, 0, -4, 30, "#351b09");
  dot(c, 0, -6, 26, "#191608");
  for (let i = 0; i < 6; i++) {
    c.rotate(tau / 6);
    dot(c, 0, -36, 2.5, "#894004");
    dot(c, 0, -37, 1.4, "#ffe399");
  }
  c.restore();
  const { x, y, spin } = marbleAt(t);
  const scale =
    t < 0.38
      ? Math.sin(((t / 0.38) * Math.PI) / 2)
      : Math.min(1, Math.max(0, (6.11 - t) * 2.8));
  if (scale <= 0) {
    c.save();
    c.clip(new Path2D("M908 283L962 283L1014 300V316L912 311Z"));
    c.drawImage(cover, 0, 0);
    c.restore();
    return;
  }
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  c.fillStyle = "#39160480";
  c.beginPath();
  c.ellipse(-3, 28, 27, 6, 0, 0, tau);
  c.fill();
  const ruby = c.createRadialGradient(10, -15, 2, 0, 0, 32);
  ruby.addColorStop(0, "#ff7f37");
  ruby.addColorStop(0.28, "#fc2917");
  ruby.addColorStop(0.75, "#b30512");
  ruby.addColorStop(1, "#600917");
  dot(c, 0, 0, 32, ruby);
  c.save();
  c.rotate(spin);
  c.lineWidth = 4;
  c.strokeStyle = "#ffdb7a9a";
  c.beginPath();
  c.ellipse(0, 0, 29, 10, 0.4, 0.14, Math.PI);
  c.stroke();
  c.restore();
  c.fillStyle = "#fffcdc";
  c.beginPath();
  c.ellipse(13, -16, 5, 9, -0.74, 0, tau);
  c.fill();
  dot(c, 22, -5, 2, "#fff4bb");
  c.restore();
  c.save();
  const rail = new Path2D(
    "M844 284 L950 282 L1007 299 L1004 328 L939 311 L844 315Z M871 386 L1042 341 L1040 355 L871 407Z M864 392 L1034 425 L1062 450 L1039 454 L870 421Z M889 517 L1084 443 L1086 468 L913 540Z M889 526 L1045 558 L1040 579 L892 553Z M1046 587 L1099 570 L1099 605 L1047 620Z M1121 650H1172V687H1121Z",
  );
  c.clip(rail);
  c.drawImage(cover, 0, 0);
  c.restore();
}
export function titleArt(
  c: Brush,
  cover: HTMLImageElement,
  w: number,
  h: number,
  seconds: number,
  greeting = false,
) {
  const { x, y, z } = coverFrame(w, h),
    t = seconds % 8;
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  beams(c, seconds, 1140, "#ffe47d");
  const u = Math.min(1, Math.max(0, (t - 5.15) / 2.65));
  const lift = Math.sin(u * Math.PI) ** 2;
  wave(c, cover, lift * (0.38 + 0.16 * Math.sin(4 * Math.PI * u)));
  const blink = Math.max(
    0,
    1 - Math.abs(t - 1.52) / 0.115,
    1 - Math.abs(t - 5.42) / 0.14,
    1 - Math.abs(t - 7.1) / 0.12,
  );
  const { x: mx, y: my } = marbleAt(t);
  const watch = 1 - Math.min(1, Math.max(0, (t - 4.8) / 0.65));
  const look =
    watch * (-13 + (mx - 970) * 0.036) + (1 - watch) * (greeting ? 4 : 1);
  const down = watch * (3 + (my - 260) * 0.035) - 4;
  eye(c, 1283, 289, 29, 38, look, down, blink);
  eye(c, 1382, 330, 36, 40, look, down, blink);
  const pulse = 0.5 + 0.5 * Math.cos(seconds * 4);
  glow(c, 1484, 136, 39 + 12 * pulse, "#ff4d18");
  dot(c, 1476, 125, 5, "#ffe0c3");
  if (greeting || lift > 0.22) {
    glow(c, 1350, 365, 33, "#ff9577");
    glow(c, 1246, 316, 27, "#ff9577");
    c.strokeStyle = "#ffe784";
    c.lineWidth = 4;
    c.lineCap = "round";
    for (let j = -1; j <= 1; j++) {
      c.beginPath();
      c.moveTo(1514, 130 + j * 15);
      c.lineTo(1524 + pulse * 11, 130 + j * 25);
      c.stroke();
    }
  }
  c.save();
  c.translate(1351, 501);
  c.scale(1, 0.99);
  cog(c, 0, 0, 36, seconds * 0.76);
  c.restore();
  c.save();
  c.translate(858, 611);
  c.scale(0.94, 1);
  cog(c, 0, 0, 58, -seconds * 1.15, 14);
  c.restore();
  runner(c, cover, t);
  glow(c, 1043, 61, 105 + pulse * 18, "#ffb337");
  for (let i = 0; i < 36; i++) {
    const v = (i * 0.617 + seconds * (0.043 + (i % 4) * 0.009)) % 1;
    c.globalAlpha = Math.sin(v * Math.PI) * 0.82;
    const px = 676 + i * 26 + 25 * Math.sin(i + v * 6),
      py = 670 - v * 655;
    if (i % 4 === 0) glow(c, px, py, 10, "#ffc45c");
    dot(c, px, py, 1 + (i % 3) * 0.6, "#fff2a6");
  }
  c.restore();
}
