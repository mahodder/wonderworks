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
  box(c, x - 5, y - 12, 10, 9, gold);
  glow(c, x, y, 36 + pulse * 14, col);
  dot(c, x, y, 7, col);
  dot(c, x - 2, y - 3, 3, cream);
}
function bench(c: C, t: number) {
  beams(c, t, 891, "#ffd581");
  glow(c, 34, 245, 85, "#ffac40");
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
  dot(c, 10, 0, 6, "#ffdd5d");
  dot(c, 11, -2, 3, cream);
  cog(c, -1, 0, 7, t * 3, 8);
  dot(c, -10, 0, 7, "#384541");
  dot(c, -12, -2, 3, "#8ee7fa");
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
      dark ? "#164b35" : j % 2 ? "#539639" : "#2e753b",
      0.1,
    );
    line(c, 0, 5, -1, 1.55 * length, dark ? "#27614b" : "#9fc653", 1.5);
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
  c.translate(9, -18);
  c.rotate(0.18 * sin(t * 2));
  dot(c, 0, 0, 17, head);
  oval(c, -4, -11, 7, 2, "#ffffee55", -0.3);
  oval(c, 5, 0, 10, 12, cream);
  if (toucan) {
    shape(c, "M11-5 Q46-15 51 12 Q37 5 11 6Z", "#ff9d23", ink);
    shape(c, "M37-6 Q49-2 51 12L39 8Z", "#ea492a");
    line(c, 16, 0, 37, 1, "#ffe578");
  } else shape(c, "M13-1L28 4L12 7Z", gold, ink);
  oval(c, 5, -2, 5, Math.cos(t * 2 + 1) > 0.99 ? 1 : 6, ink);
  if (Math.cos(t * 2 + 1) <= 0.99) dot(c, 6, -4, 1.8, "white");
  c.restore();
}
function forest(c: C, t: number, jungle: boolean) {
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
  c.save();
  mount(c, 867, 70);
  c.save();
  c.rotate(0.36 * sin(t * Math.PI));
  line(c, 0, 0, 0, 109, "#764321", 8);
  line(c, 0, 0, 0, 109, gold, 3);
  dot(c, 0, 110, 19, ink);
  dot(c, 0, 110, 17, enamel(c, 125, [cream, gold, "#85421d"]));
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
  dot(c, 0, 0, 4, "#8d3d15");
  c.restore();
  glow(c, 50, 246 + 22 * sin(t * 0.6), 89, "#ff8249");
}
function orbit(c: C, t: number) {
  const x = 166,
    y = 102;
  c.save();
  mount(c, x, y);
  c.rotate(-0.39);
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
    c.restore();
  }
  const x = 726 + 91 * sin(t * 0.92),
    y = 73 + 28 * cos(t * 1.84);
  line(c, 616, 28, 834, 28, "#07162c", 9);
  line(c, 616, 26, 834, 26, "#c39b72", 2);
  line(c, x, 28, x, y, "#b8d3ed", 4);
  c.save();
  mount(c, x, y);
  const grab = 0.34 + 0.28 * cos(t * 1.84);
  for (const d of [-1, 1]) {
    c.save();
    c.scale(d, 1);
    c.rotate(-grab);
    shape(c, "M4 0L18 10L17 24L11 30L12 14L0 9Z", "#a8e1eb", ink);
    c.restore();
  }
  box(c, -14, -5, 28, 15, "#ef6143");
  dot(c, 0, 2, 4, gold);
  c.restore();
  c.save();
  c.beginPath();
  c.rect(114, 451, 318, 89);
  c.clip();
  box(c, 114, 511, 318, 18, "#0b1c32");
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
    box(c, x, 481, 36, 30, colors[i % 4]);
    box(c, x + 26, 481, 10, 30, "#46162c55");
    box(c, x, 482, 36, 5, "#46162c44");
    box(c, x - 2, 477, 40, 8, colors[(i + 2) % 4]);
    box(c, x + 15, 477, 6, 34, cream);
    for (const d of [-1, 1])
      oval(c, x + 18 + d * 6, 474, 8, 4, gold, d * -0.52);
  }
  c.restore();
}
function laboratory(c: C, t: number) {
  for (const [x, y, color] of [
    [25, 254, "#beff3a"],
    [27, 482, "#21dfff"],
    [973, 152, "#cc65ff"],
    [973, 487, "#ff9832"],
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
  dot(c, 0, 0, 13, "#f58742");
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
    oval(c, 0, 0, 21, 13, col);
    oval(c, 1, 0, 3, 13, "#fff6ce", -0.22);
    oval(c, 10, 0, 2, 10, "#fff6ce", -0.2);
    dot(c, -11, -3, 4, cream);
    dot(c, -12, -3, 2.5, ink);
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
    dot(c, 0, 0, 8, "#fff4c1");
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
    oval(c, x - 8, y - 9, 9, 3, "#fff5d895", -0.34);
  }
  c.restore();
}
function airship(c: C, t: number) {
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
  oval(c, -2, -15, 31, 4, "#fff5d999", 0.06);
  line(c, -76, 0, -61, 0, ink, 4);
  oval(c, -77, 0, 3, 2 + 14 * Math.abs(sin(16 * t)), "#ffe09c");
  c.restore();
  c.save();
  mount(c, 969, 374);
  cog(c, 0, 0, 23, t * 0.68);
  c.restore();
  for (let i = 0; i < 5; i++) {
    const u = (i / 5 + t * 0.33) % 1;
    c.save();
    c.globalAlpha = 0.54 * sin(Math.PI * u);
    dot(c, 39 + 10 * sin(i + u * 4), 307 - u * 116, 6 + u * 13, "#fff6db");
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
  c.globalAlpha = 0.82;
  rooms[scene](c, tick / 120);
  c.restore();
}
