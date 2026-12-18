import type { PartFrame } from "./part-animation.ts";
import { palette } from "./palette.ts";
import { spectrum, defs, type Part } from "./registry.ts";
type C = CanvasRenderingContext2D;
const ink = "#291f32",
  gold = "#ffb32b",
  steel = "#99b4c7",
  ivory = "#fff1c7";
export function actionArt(
  c: C,
  p: Part,
  t: number,
  on: boolean,
  v: number,
  frame?: PartFrame,
) {
  const k = p.kind,
    col = p.color ?? defs[k].color;
  c.scale(p.w / 100, p.h / 100);
  c.translate(-50, -50);
  c.lineJoin = c.lineCap = "round";
  const {
    brass,
    steel: chrome,
    screw,
    stroke,
    shape,
    shade,
    dot,
    box: panel,
  } = palette(c, col);
  function finish(color: string, y: number, h: number, lw = 2.7) {
    const g =
      color === gold
        ? brass(y, h)
        : color === steel
          ? chrome(y, h)
          : shade(y, h, "#fff5cf", color, color, ink);
    c.fillStyle = g;
    c.fill();
    c.lineWidth = lw;
    c.strokeStyle = ink;
    if (lw) c.stroke();
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    color: string,
    r = 5,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    finish(color, y, h);
  }
  function disc(x: number, y: number, r: number, color: string, h = r) {
    c.beginPath();
    c.ellipse(x, y, r, h, 0, 0, 7);
    finish(color, y - h, h * 2);
  }
  function path(d: string, color: string, y = 0, h = 100) {
    // Flame paths contain live coordinates and must not enter the static cache.
    const outline = new Path2D(d);
    c.fillStyle =
      color === steel ? chrome(y, h) : shade(y, h, ivory, color, color, ink);
    c.fill(outline);
    c.lineWidth = 2.5;
    c.strokeStyle = ink;
    c.stroke(outline);
  }
  function line(d: string, color: string, w: number) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke(new Path2D(d));
  }
  function star(x: number, y: number, r: number) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5,
        s = i % 2 ? r * 0.47 : r;
      c.lineTo(x + s * Math.sin(a), y - s * Math.cos(a));
    }
    c.closePath();
    finish(gold, y - r, 2 * r, 1.6);
  }
  function bolt(x: number, y: number) {
    screw(x, y, 4.6);
  }
  const age = frame?.age ?? 1000;
  const ring = (rate: number, decay: number) =>
    Math.sin(age * rate) * Math.exp(-age * decay);
  if (k === "receiver" || k === "gong") {
    if (k === "gong" && age < 90) {
      c.translate(50, 50);
      c.scale(1 - 0.1 * ring(0.3, 0.039), 1);
      c.translate(-50, -50);
    }
    disc(50, 50, 48, gold);
    disc(50, 50, 42, col);
    if (k === "receiver") {
      disc(50, 50, 34, ink);
      c.shadowBlur = on ? 22 : 0;
      c.shadowColor = "#8affad";
      disc(50, 50, 27, on ? "#88ff91" : "#e74770");
      disc(50, 50, 14 - 6 * (frame?.level ?? 0), ink);
      disc(41, 40, 8, ivory);
      stroke("M36 66Q55 80 70 56", "#ffedb8", 3);
      for (const x of [20, 80]) for (const y of [20, 80]) screw(x, y, 3.6);
    } else {
      for (let j = 0; j < 24; j++) {
        const a = (j * Math.PI) / 12;
        dot(50 + 37 * Math.cos(a), 50 + 37 * Math.sin(a), 2.1, "#87350f9e");
      }
      for (const r of [33, 30, 26, 22]) dot(50, 50, r, brass(16, 65), 1);
      stroke("M23 43Q28 26 44 23", ivory, 2.2);
      disc(50, 50, 14, col);
      bolt(50, 50);
    }
  } else if (["ratchet", "turbine", "generator"].includes(k)) {
    disc(50, 50, 48, gold);
    disc(50, 50, 42, ink);
    c.save();
    c.translate(50, 50);
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4);
      if (k === "ratchet")
        path("M-12 0 L-17 -32 L8 -47 L10 -12 Z", col, -47, 56);
      else if (k === "generator") {
        box(-9, -41, 18, 36, col);
        for (let a = -37; a < -19; a += 5)
          panel(-9, a, 18, 5, 2, shade(a, 5, ivory, "#ff962b", "#ad3718"), 1);
      } else path("M0 0 Q-22 -30 0 -41 L15 -38 Q0 -32 6 0 Z", col, -41, 50);
      if (k === "turbine") stroke("M-5 -16Q-9 -32 3 -39", ivory, 2.3);
      if (k === "ratchet") screw(-7, -30, 4);
    }
    c.restore();
    if (k === "ratchet") {
      c.save();
      if (frame) {
        const a =
          (((p.a - frame.mount) * Math.PI) / 180) *
          (p.mirror !== p.flip ? -1 : 1);
        c.translate(50, 50);
        c.rotate(-a);
        c.translate(35, -20);
        c.rotate(0.14 * Math.sin(a * 8));
        c.translate(-85, -30);
      }
      shape("M86 16L67 31L93 41Z", chrome(16, 26), 2);
      screw(85, 30, 5);
      c.restore();
    }
    if (k === "turbine") disc(50, 50, 24, steel);
    disc(50, 50, 18, on ? "#99ffb4" : gold);
    bolt(50, 50);
    if (k === "generator")
      path("M54 35 L38 52 L49 52 L44 66 L63 47 L53 47Z", ivory, 27, 72);
  } else if (k === "drum" || k === "snare") {
    if (age < 70) {
      c.translate(50, 94);
      const v = k === "drum" ? ring(0.31, 0.065) : ring(0.68, 0.081);
      c.scale(1 + 0.045 * v, 1 - 0.16 * v);
      c.translate(-50, -94);
    }
    box(3, 6, 94, 88, col);
    for (let j = 0; j < 4; j++)
      line("M" + (5 + j * 22) + " 14 l11 70 11 -70", ivory, 3);
    for (const y of [3, 81]) box(1, y, 98, 16, k === "snare" ? steel : gold);
    for (const x of [8, 30, 52, 74, 92]) {
      panel(x - 3, 14, 6, 13, 2, chrome(14, 13), 1.3);
      panel(x - 3, 72, 6, 13, 2, chrome(72, 13), 1.3);
    }
    if (k === "snare") {
      for (const x of [13, 23, 35, 64, 76, 87])
        panel(x, 23, 2.5, 55, 1, chrome(23, 55), 1);
      panel(36, 25, 28, 50, 5, brass(25, 50), 2);
      stroke("M42 38H58M42 49H58M42 60H58", ink, 3);
      return;
    }
    disc(50, 50, 14, gold, 18);
    star(50, 50, 10);
  } else if (k === "chimes") {
    for (let j = 0; j < 5; j++) {
      const x = 7 + 18 * j;
      c.save();
      c.translate(x + 6, 10);
      c.rotate(
        0.22 *
          Math.sin(Math.max(0, age - j * 2) * (0.16 + j * 0.012)) *
          Math.exp(-0.027 * age),
      );
      c.translate(-x - 6, -10);
      line("M" + (x + 6) + " 10 v18", ink, 3);
      const end = 97 - j * 8;
      box(x, 25, 12, end - 25, j % 2 ? gold : col);
      line("M" + (x + 3) + " 31V" + (end - 6), ivory, 2);
      disc(x + 6, end - 3, 5, ink, 2);
      disc(x + 6, 31, 2, gold);
      c.restore();
    }
    box(2, 3, 96, 15, gold);
    bolt(14, 10);
    bolt(86, 10);
  } else if (k === "cymbal") {
    c.save();
    c.translate(50, 29);
    c.rotate(0.39 * ring(0.46, 0.043));
    c.translate(-50, -29);
    path("M1 60 Q31 38 40 10 L60 10 Q70 39 99 60 Q50 113 1 60Z", col);
    stroke(
      "M12 56Q50 85 88 56M22 49Q50 71 78 49M31 40Q50 57 69 40",
      "#ab5020",
      3,
    );
    stroke("M8 60Q50 98 92 60", ivory, 3);
    c.restore();
    box(43, 24, 14, 17, gold);
    box(46, 1, 8, 28, steel);
  } else if (k === "scissors") {
    for (const sign of [-1, 1]) {
      c.save();
      c.translate(50, 50);
      c.scale(1, sign);
      c.rotate(-0.53 + 0.48 * (frame?.level ?? v));
      path("M-29 -6 L47 -5 Q43 7 -8 8 L-29 5Z", steel, -6, 14);
      stroke("M2 -3L40 -3L7 3", ivory, 1.5);
      c.beginPath();
      c.ellipse(-34, 0, 13, 19, 0, 0, 7);
      c.strokeStyle = ink;
      c.lineWidth = 10;
      c.stroke();
      c.strokeStyle = shade(-21, 41, "#ffc8a0", col, "#9f2030");
      c.lineWidth = 7;
      c.stroke();
      c.restore();
    }
    disc(50, 50, 7, gold, 11);
    bolt(50, 50);
  } else if (k === "cage") {
    c.save();
    c.globalAlpha *= 0.9;
    for (let x = 18; x < 90; x += 13) box(x, 5, 3, 89, steel);
    c.restore();
    for (const x of [2, 90]) box(x, 3, 8, 92, col);
    box(1, 90, 98, 9, col);
    if (!p.open || (frame && frame.level < 0.995)) {
      c.save();
      const openness = frame?.level ?? 0;
      c.globalAlpha *= 1 - openness;
      c.translate(0, -27 * openness);
      box(1, 1, 98, 9, col);
      box(43, 1, 14, 14, gold);
      bolt(50, 8);
      c.restore();
    }
    for (const x of [18, 31, 44, 57, 70, 83]) {
      panel(x - 1, 83, 6, 7, 1, brass(83, 8), 1);
      if (!p.open) panel(x - 1, 10, 6, 6, 1, brass(10, 6), 1);
    }
    for (const x of [6, 94])
      for (const y of [25, 70]) panel(x - 5, y, 10, 9, 1, brass(y, 9), 1.4);
    for (const x of [6, 94]) for (const y of [6, 94]) bolt(x, y);
  } else if (k === "plunger") {
    c.save();
    c.translate(0, 25 * v);
    if (frame) {
      const dt = (frame.clock ?? 0) - (frame.edge ?? -100);
      c.translate(50, 17);
      c.scale(1 + 0.08 * Math.sin(dt * 0.42) * Math.exp(-dt * 0.11), 1);
      c.translate(-50, -17);
    }
    box(43, 8, 14, 49, steel);
    box(13, 2, 74, 17, col);
    for (const x of [18, 75]) panel(x, 2, 7, 17, 2, brass(2, 18), 1.3);
    stroke("M29 7H69", ivory, 2);
    stroke("M47 21V46", ivory, 2);
    c.restore();
    box(4, 45, 92, 52, col);
    box(1, 41, 98, 9, gold);
    box(1, 90, 98, 9, gold);
    panel(10, 53, 80, 33, 5, shade(53, 33, "#502534", col, "#592a33"), 1.7);
    disc(50, 69, 18, ink);
    star(50, 69, 16);
    bolt(15, 69);
    bolt(85, 69);
  } else if (k === "tnt" || k === "dynamite") {
    const remote = k === "tnt";
    if (!remote) {
      line("M50 29 Q43 5 68 8", ink, 6);
      if (v < 0) {
        path("M68 0 Q52 18 68 19 Q84 18 68 0Z", "#57d8ff", 2);
      } else star(68, 9, 8);
    }
    for (let i = 0; i < 3; i++)
      box(4 + 31 * i, remote ? 10 : 21, 30, remote ? 87 : 76, col, 12);
    for (const x of [10, 41, 72]) {
      line("M" + x + " 29v10M" + x + " 80v8", "#fff8", 2.5);
    }
    panel(2, 35, 96, 47, 5, remote ? chrome(35, 47) : brass(35, 47), 2);
    box(2, 41, 96, 35, ivory);
    if (remote) {
      stroke("M13 17V5H29", ink, 3);
      dot(29, 5, 4, "#ffcb40", 1);
    } else stroke("M51 18Q51 9 62 9", ivory, 2);
    c.fillStyle = ink;
    c.font = "900 32px sans-serif";
    c.textAlign = "center";
    c.fillText(remote ? "TNT" : "POP", 50, 70);
    if (remote) {
      box(34, 1, 32, 18, steel);
      disc(50, 9, 6, v > 0 ? "#ffb63c" : "#7eff6d");
    }
    if (v > 0) {
      c.fillStyle = gold;
      c.fillRect(3, 77, 94 * v, 7);
    }
  } else if (k === "candle") {
    disc(50, 90, 48, gold, 9);
    box(19, 29, 62, 59, col, 10);
    path(
      "M19 29 Q41 22 81 29 L81 49 Q67 60 64 43 Q53 32 47 58 Q36 65 33 42 L19 44Z",
      ivory,
      25,
      48,
    );
    stroke("M26 53V76", "#fffac7", 4);
    box(14, 81, 72, 10, gold);
    line("M50 30 L50 17", ink, 5);
    if (on || !t) {
      c.shadowColor = "#ffbe24";
      c.shadowBlur = 16;
      if (frame) {
        c.translate(50, 25);
        c.transform(
          1,
          0,
          Math.sin(t * 0.12) * 0.23,
          0.99 + 0.145 * Math.sin(t * 0.19) + 0.065 * Math.sin(t * 0.41),
          0,
          0,
        );
        c.translate(-50, -25);
      } else c.translate(3 * Math.sin(Math.abs(t) * 0.2), 0);
      path("M50 25 Q21 21 53 0 Q84 22 50 25Z", "#ff9623", 0, 34);
      shape("M50 23Q39 22 51 9Q62 23 50 23", ivory);
    } else if (frame && v > 0) {
      c.save();
      for (let n = 0; n < 3; n++) {
        const age = v - n * 0.14;
        if (age <= 0) continue;
        c.globalAlpha = (1 - v) * 0.72;
        disc(
          50 + Math.sin(age * 8) * 10,
          17 - 65 * age,
          5 + age * 10,
          "#a7b1bf",
        );
      }
      c.restore();
    }
  } else if (k === "rocket") {
    if (v) {
      c.save();
      for (let i = 0; i < 12; i++) {
        const u = (Math.abs(t) * 0.038 + i / 12) % 1;
        c.globalAlpha = (1 - u) * 0.63;
        c.fillStyle = i % 2 ? "#fff1bb" : "#ccdbea";
        c.beginPath();
        c.arc(
          50 + Math.sin(i * 61) * (5 + u * 24),
          118 + u * 78,
          5 + u * 12,
          0,
          7,
        );
        c.fill();
        c.fillStyle = "#ffae21";
        c.fillRect(49 + Math.sin(i * 23) * (16 + 15 * u), 98 + u * 57, 3, 8);
      }
      c.restore();
      if (frame) {
        c.save();
        c.translate(50, 91);
        c.transform(
          1,
          0,
          0.13 * Math.sin(t * 0.22),
          0.88 + 0.24 * Math.sin(t * 0.32),
          0,
          0,
        );
        c.translate(-50, -91);
      }
      const tip = 135 + 9 * Math.sin(Math.abs(t) * 0.78);
      path("M31 90Q29 115 50 " + tip + "Q68 111 69 90Z", "#fc6724", 90, 60);
      path("M41 92L50 " + (tip - 13) + "L59 92Z", "#fff256", 90, 49);
      if (frame) c.restore();
    }
    path("M37 48 Q3 56 3 98 L50 82 L97 98 Q97 56 63 48Z", col, 46, 60);
    box(29, 78, 42, 18, steel);
    path("M50 1 Q12 22 28 84 L72 84 Q88 22 50 1Z", ivory);
    path("M50 1 Q31 11 27 26 L73 26 Q69 11 50 1Z", col, 0, 32);
    disc(50, 48, 19, gold, 12);
    disc(50, 48, 13, "#358ac9", 8);
    stroke("M31 27H68M34 79H66", ink, 1.8);
    stroke("M43 47L52 43", ivory, 3);
    for (const a of [34, 66]) {
      dot(a, 31, 2, ink);
      dot(a, 76, 2, ink);
    }
    for (const a of [36, 45, 54, 63]) panel(a, 85, 4, 9, 1, ink);
    star(50, 70, 9);
  } else if (k === "popgun" || k === "cannon") {
    if (k === "popgun") {
      path("M16 42 L47 49 L30 97 L3 91Z", col, 40, 62);
      disc(47, 56, 13, gold, 15);
      disc(47, 56, 6, ink, 8);
      c.translate(-11 * ring(0.24, 0.084), 0);
      box(6, 14, 82, 34, col);
      disc(32, 32, 19, gold, 25);
      star(32, 32, 14);
      stroke("M17 61L31 66M14 70L28 75M11 79L25 84", ink, 3);
      stroke("M64 47Q68 94 94 46", "#fdd572", 2.4);
      for (const x of [56, 65]) panel(x, 15, 5, 32, 2, chrome(15, 32), 1.2);
    } else {
      box(7, 56, 73, 29, gold);
      c.save();
      const age = frame?.age ?? 1000;
      const recoil =
        age < 36
          ? Math.sin(Math.PI * Math.min(1, age / 5) * 0.5) *
            Math.exp(-Math.max(0, age - 5) / 9) *
            12
          : 0;
      c.translate(-recoil, 0);
      c.translate(27, 56);
      c.rotate(recoil * 0.005);
      c.translate(-27, -56);
      box(3, 7, 86, 54, col, 23);
      star(42, 34, 18);

      for (const x of [11, 65]) panel(x, 10, 7, 49, 3, brass(10, 50), 1.8);
      stroke("M21 16H55", ivory, 2.5);
    }
    box(81, 8, 13, 51, gold);
    disc(94, 34, 5, ink, 18);
    if (k === "cannon") {
      c.restore();
      disc(28, 74, 18, "#c45932", 24);
      disc(28, 74, 11, gold, 15);
      bolt(28, 74);
      screw(71, 73, 4);
      const age = frame?.age ?? 1000;
      if (age < 58) {
        c.save();
        c.translate(99, 34);
        for (let j = 0; j < 7; j++) {
          const u = (age - j * 1.8) / 45;
          if (u < 0 || u > 1) continue;
          const x = 6 + u * (36 + j * 6),
            y = Math.sin(j * 4 + u * 2) * u * 28 - u * u * 54;
          c.save();
          c.globalAlpha *= 0.65 * (1 - u) ** 2;
          dot(x, y, 5 + u * 16, j % 2 ? "#ffefd4" : "#d5e4ec");
          dot(x - 2, y - 3, 3 + u * 9, "#fffee6");
          c.restore();
        }
        if (age < 10) {
          c.save();
          const q = 1 - age / 10;
          c.scale(q, q);
          shape(
            "M-3 -10L19 -25L15 -9L48 -18L30 -2L61 6L24 11L29 27L6 13L-3 9Z",
            "#ff9730",
          );
          shape("M-4 -7L14 -13L9 -5L40 1L13 6L18 15L-4 7Z", "#ffface");
          c.restore();
        }
        if (age < 25)
          for (let j = 0; j < 6; j++) {
            c.save();
            c.rotate((j - 2.5) * 0.34);
            c.globalAlpha *= 1 - age / 25;
            panel(10 + (2 + (j % 3)) * age, 0, 10, 2.6, 1.3, "#ffdc66");
            c.restore();
          }
        c.restore();
      }
    }
    if (k === "popgun") {
      panel(
        88,
        23,
        11,
        23,
        2,
        shade(23, 23, "#ffdf9f", "#cb894b", "#82482c"),
        1.5,
      );
      dot(92, 30, 1, ink);
      dot(96, 39, 1, ink);
    }
  } else if (k === "glove") {
    box(1, 8, 22, 84, steel);
    bolt(12, 22);
    bolt(12, 77);
    const extension = 15 + 100 * v;
    box(20, 44, extension, 12, steel);
    let coil = "M20 50";
    for (let j = 0; j < 16; j++)
      coil +=
        "L" + (20 + ((j + 0.5) * extension) / 16) + " " + (j % 2 ? 66 : 34);
    line(coil, ink, 7);
    line(coil, gold, 3.5);
    if (v > 0.58) {
      const x = v * 100 + 99;
      for (const s of [-1, 1])
        line("M" + x + " " + (50 + 18 * s) + "l15 " + s * 12, ivory, 4);
    }
    c.translate(v * 100, 0);
    if (frame) {
      const touch = Math.max(0, v - 0.6);
      c.translate(31, 50);
      c.scale(1 - 0.21 * touch, 1 + 0.29 * touch);
      c.translate(-31, -50);
    }
    box(31, 18, 26, 67, col);
    box(35, 18, 10, 67, ivory);
    path("M49 20 Q61 -5 86 8 Q102 14 97 62 Q95 94 71 92 Q48 91 49 65Z", col);
    disc(61, 70, 16, col, 23);
    stroke("M56 52Q80 60 96 49", "#98243b", 2.3);
    stroke("M55 62Q48 68 56 76", ivory, 2);
    c.setLineDash([3, 4]);
    stroke("M39 24V80M74 84Q92 81 93 60", ivory, 2);
    c.setLineDash([]);
    line("M64 17 Q71 11 81 17", "#fff8", 5);
  } else if (k === "mixer") {
    box(1, 20, 98, 60, col, 18);
    for (const x of [1, 85]) box(x, 3, 14, 94, gold, 7);
    for (const x of [5, 87]) panel(x, 18, 8, 64, 2, chrome(18, 64), 1.8);
    for (const x of [20, 29, 65, 74]) line("M" + x + " 26l5 48", ink, 3);
    disc(50, 50, 10, steel, 47);
    disc(50, 50, 5, gold, 25);
  } else if (k === "laser") {
    box(2, 9, 72, 82, col, 18);
    box(67, 17, 22, 66, gold);
    panel(71, 19, 9, 62, 3, chrome(19, 62), 1.4);
    disc(88, 50, 11, ink, 30);
    disc(89, 50, 9, spectrum[p.band ?? 0], 24);
    stroke("M86 46L89 33", "white", 2);
    for (const y of [22, 78]) screw(12, y, 3.4);
    star(25, 50, 16);
    for (const x of [46, 55]) box(x, 22, 4, 54, steel);
  } else if (k === "teapot") {
    if (on)
      for (let i = 0; i < 8; i++) {
        const a = (Math.abs(t) * 0.014 + i / 8) % 1;
        c.globalAlpha = 0.7 * (1 - a);
        c.fillStyle = "#edffff";
        c.beginPath();
        c.arc(
          90 +
            8 * Math.sin(a * 15) +
            (frame ? Math.sin(t * 0.061 + a * 7) * a * 30 : 0),
          14 - (a * 17000) / p.h,
          5 + 14 * a,
          0,
          7,
        );
        c.fill();
      }
    c.globalAlpha = 1;
    line("M28 32 C-5 13 -4 84 35 75", ink, 12);
    line("M28 32 C-5 13 -4 84 35 75", gold, 7);
    path("M65 52 Q79 53 82 16 L99 16 Q87 78 64 78Z", col, 13, 75);
    disc(45, 60, 33, col, 38);
    c.save();
    if (on) {
      c.translate(45, 21 - 5 * Math.abs(Math.sin(Math.abs(t) * 0.37)));
      c.rotate(0.075 * Math.sin(Math.abs(t) * 0.49));
      c.translate(-45, -21);
    }
    box(19, 21, 52, 12, gold);
    disc(45, 13, 9, col, 11);
    c.restore();
    panel(80, 14, 19, 8, 3, brass(14, 8), 1.8);
    panel(25, 87, 40, 9, 4, brass(87, 10), 2);
    stroke("M83 31Q81 49 74 57M20 51Q22 42 30 39", ivory, 2.3);
    disc(45, 62, 22, gold, 24);
    disc(45, 62, 18, "#39bed0", 20);
    if (on)
      for (let j = 0; j < 6; j++) {
        const u = (Math.abs(t) * 0.024 + j / 6) % 1;
        c.fillStyle = "#dafcff";
        c.beginPath();
        c.arc(45 + Math.sin(j * 4 + u * 5) * 9, 76 - 28 * u, 1 + u * 3, 0, 7);
        c.fill();
      }
    line("M33 53Q37 46 43 47", "#ffffff99", 3);
  }
}
