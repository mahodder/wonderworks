import { palette } from "./palette.ts";
import { defs, spectrum, type Part } from "./registry.ts";

export function scienceArt(
  c: CanvasRenderingContext2D,
  p: Part,
  t: number,
  on: boolean,
) {
  const k = p.kind,
    tau = Math.PI * 2,
    ink = "#17273d",
    light = "#d9ffff",
    pulse = 0.5 + 0.5 * Math.sin(t * 0.1);
  c.scale(p.w / 100, p.h / 100);
  const width = (2.2 * 100) / Math.max(p.w, p.h);
  c.lineCap = "round";
  c.lineJoin = "round";
  const grad = (...colors: string[]) => {
    const g = c.createLinearGradient(-18, -45, 18, 45);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  type Paint = string | CanvasGradient;
  const brass =
      p.color && p.color !== defs[k].color
        ? grad("#fff", p.color, "#ffe8b1", p.color)
        : grad("#ac5921", "#ffde70", "#fff5bf", "#b8671d", "#ffbf42"),
    steel = grad("#8bafc8", "#34526f", "#17253e", "#58708b"),
    glass = grad("#fff", "#7beaffaa", "#e5feffbb", "#2b9ee5cc");
  function finish(fill: Paint, edge: Paint = ink, w = width) {
    c.fillStyle = fill;
    c.fill();
    if (w) {
      c.strokeStyle = edge;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function disc(
    x: number,
    y: number,
    r: number,
    fill: Paint,
    edge: Paint = ink,
    w = width,
  ) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    finish(fill, edge, w);
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: Paint,
    edge: Paint = ink,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    finish(fill, edge);
  }
  function line(color: Paint, w: number, ...points: number[]) {
    c.beginPath();
    for (let j = 0; j < points.length; j += 2)
      c.lineTo(points[j], points[j + 1]);
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  function glow(color: string) {
    c.shadowColor = color;
    c.shadowBlur = 10;
  }
  const { screw, stroke, shape, shade } = palette(c, p.color ?? defs[k].color);
  if (k === "mirror" || k === "splitter" || k === "forcefield") {
    const field = k === "forcefield",
      split = k === "splitter";
    c.scale(1, ((100 / p.h) * p.w) / 100);
    const h = (50 * p.h) / p.w;
    if (field) {
      if (on) glow("#36ffed");
      else c.setLineDash([3, 4]);
      line(on ? "#0089bf" : "#748ba6", on ? 7 + pulse : 2, -42, 0, 42, 0);
      if (on) {
        const wave: number[] = [];
        for (let i = -42; i <= 42; i += 3)
          wave.push(i, Math.sin(i * 0.74 + t * 0.36) * 3);
        line("#31ffed", 2, ...wave);
        line(light, 1.7, -42, 0, 42, 0);
      }
      c.shadowBlur = 0;
      c.setLineDash([]);
    } else {
      box(
        -48,
        -h + 1,
        96,
        2 * h - 2,
        3,
        split ? grad("#9effed", "#20c9be", "#16688b") : glass,
      );
      box(
        -42,
        h * 0.53,
        84,
        h * 0.4,
        0.7,
        shade(h * 0.53, h * 0.4, light, "#304368", "#81b4d0"),
      );
      line("#fff", 1, -43, -h + 2, 43, -h + 2);
      if (split)
        for (const a of [-30, -20, 20, 30]) disc(a, 0, 1.7, light, ink, 0.7);
      for (let x = -34; x <= 29; x += 20)
        line("#ffffffa8", 3, x, h - 3, x + 6, -h + 3);
      line(split ? "#92ffce" : "#3374ac", 1, -43, 0, 43, 0);
      if (split) {
        line(ink, 2, -6, 0, 6, 0);
        line(ink, 2, 0, 0, 0, 6);
        disc(0, 0, 2.6, "#fffcc0");
      }
    }
    for (const x of [-45, 45]) {
      if (field) {
        const s = Math.sign(x);
        box(s * 39 - 3, -h * 0.72, 6, 1.44 * h, 1, steel);
        line(on ? light : ink, 1.6, s * 39, -h * 0.55, s * 39, h * 0.55);
      }
      box(x - 4, -h, 8, h * 2, 2, brass);
      disc(x, 0, 2.5, steel);
      line(light, 0.7, x - 1, 1, x + 1, -1);
    }
  } else if (k === "prism") {
    c.beginPath();
    c.moveTo(0, -48);
    c.lineTo(49, 41);
    c.lineTo(-49, 41);
    c.closePath();
    finish(
      grad("#ffffffdb", "#bbf8ff80", "#738aed66", "#e8adff99"),
      p.color ?? ink,
      4,
    );
    line(light, 3, -42, 36, 0, -39, 19, -5);
    line("#f6ffffb8", 5, -31, 23, -12, -10);
    shape("M0 -44L-5 16L-44 38H45L-5 16Z", "#c49dff48");
    stroke("M0 -39L-5 16L-40 36M-5 16L40 36", "#ffffff77", 1.8);
    stroke("M-41 37H42L24 4", "#b1efff", 2.7);
    // Let the live ray show through, even when it has only one colour.
    if (!t) {
      for (let i = 0; i < 3; i++) line(spectrum[i], 3, 0, 0, 21, 2 + i * 6);
      line("#fff", 3, -20, 0, 0, 0);
      disc(0, 0, 3, "white", light);
    }
  } else if (k === "lens") {
    c.scale(1, p.w / p.h);
    const h = (50 * p.h) / p.w,
      edge = p.reverse ? 35 : 12,
      curve = p.reverse ? 4 : 61;
    c.beginPath();
    c.moveTo(-edge, -h + 12);
    c.bezierCurveTo(-curve, -h * 0.6, -curve, h * 0.6, -edge, h - 12);
    c.lineTo(edge, h - 12);
    c.bezierCurveTo(curve, h * 0.6, curve, -h * 0.6, edge, -h + 12);
    c.closePath();
    finish(
      shade(-h, 2 * h, "#3580be", "#ddffff", "#79edffc9", "#317ac8", "#91faff"),
      ink,
      5,
    );
    c.save();
    c.clip();
    for (const a of [-42, -16, 74])
      line("#ffffff96", a === -16 ? 6 : 14, -45, a + 55, 45, a - 10);
    c.restore();
    line("white", 4, -edge + 4, -h + 30, p.reverse ? -13 : -34, -h * 0.45);
    for (const s of [-1, 1]) {
      box(-36, s * (h - 13) - 11, 72, 22, 7, brass);
      screw(0, s * (h - 13), 8);
    }
  } else if (k === "solar") {
    box(-49, -48, 98, 96, 9, brass);
    box(-44, -41, 88, 82, 5, grad("#129ce7", "#2e4199", "#142659"));
    for (let i = -33; i <= 33; i += 11) line("#9ec5f7", 1, i, -39, i, 39);
    for (let i = -20; i <= 20; i += 20) line(light, 1, -42, i, 42, i);
    for (let i = -33; i < 42; i += 22) line("#fff7", 1, i, -40, i, 40);
    shape("M-42 -38H1L-29 38H-42Z", "#b0f6ff40");
    for (const x of [-45, 45]) for (const y of [-42, 42]) screw(x, y, 3);
    c.scale(1, p.w / p.h);
    if (on) glow("#ffe340");
    disc(0, 0, 15, steel);
    for (let i = 0; i < 8; i++) {
      line("#ffdb55", 1.8, 0, 9, 0, 12);
      c.rotate(tau / 8);
    }
    disc(0, 0, 7, on ? "#fffccb" : "#ffb12b", "#ffec68", 1);
  } else if (k === "colorsensor") {
    const col = spectrum[p.band ?? 0];
    disc(0, 0, 48, steel, ink, 4);
    disc(0, 0, 39, brass);
    for (let i = 0; i < 4; i++) {
      screw(30, 30, 4);
      for (const a of [-8, 0, 8]) line(light, 1.8, a, -36, a, -33);
      c.rotate(tau / 4);
    }
    if (on) glow(col);
    disc(0, 0, 32, ink);
    disc(0, 0, 27, col);
    disc(0, 0, 18, on ? light : "#17233faa", light, 2);
    disc(-8, -10, 6, "#ffffffca", light, 0);
    stroke("M5 23Q20 20 23 5", "#fff9", 2.3);
  } else if (k === "planet") {
    const g = c.createRadialGradient(-16, -24, 5, 6, 4, 54);
    g.addColorStop(0, "#caffff");
    g.addColorStop(0.43, "#2dd4de");
    g.addColorStop(1, "#213574");
    disc(0, 0, 46, on ? g : steel, p.color ?? ink, 4);
    c.save();
    c.clip();
    c.rotate(-0.38);
    for (let i = -2; i <= 2; i++) {
      c.beginPath();
      c.moveTo(-48, i * 17);
      c.quadraticCurveTo(0, 22 + i * 17, 48, i * 17);
      c.strokeStyle = i % 2 ? "#20368863" : "#b6fffa69";
      c.lineWidth = i % 2 ? 9 : 4;
      c.stroke();
    }
    stroke("M-38 -10Q-28 1 -14 -5T18 -3T44 -11", "#afffffaf", 3);
    stroke("M-39 17Q-28 22 -17 22M8 -20Q24 -19 36 -28", "#fffbd7", 2);
    disc(20, 19, 6, "#385bc5aa", "#afffff", 1.3);
    c.restore();
    c.rotate(-0.38);
    c.beginPath();
    c.ellipse(0, 0, 56, 14, 0, -0.77, 3.92);
    c.strokeStyle = ink;
    c.lineWidth = 9;
    c.stroke();
    c.strokeStyle = brass;
    c.lineWidth = 5;
    c.stroke();
    stroke("M-50 11Q0 32 49 11", "#ffe598", 1.8);
    const a = on ? t * 0.024 : 0;
    disc(52 * Math.cos(a), 14 * Math.sin(a), 6, brass);
  } else {
    const white = k === "whitehole",
      col = white ? "#ffec8c" : on ? "#45ffe1" : "#95a0ac";
    disc(0, 0, 48, steel);
    disc(0, 0, 43, brass);
    for (let j = 0; j < 8; j++) {
      c.rotate(tau / 8);
      screw(0, -43, 3.2);
    }
    disc(
      0,
      0,
      38,
      white
        ? grad("#ffffff", "#85ddff", "#3572b2")
        : grad("#101033", "#362973", "#102348"),
    );
    if (!white)
      for (let j = 0; j < 4; j++) {
        c.rotate(tau / 4);
        line(col, 2, 0, -48, 0, -39);
      }
    if (white || on) glow(col);
    c.save();
    c.rotate((on || white ? t : 0) * 0.027);
    for (let i = 0; i < 8; i++) {
      c.rotate(tau / 8);
      c.beginPath();
      c.moveTo(36, 0);
      c.bezierCurveTo(28, 23, 10, 28, 0, 10);
      c.strokeStyle = i % 2 ? col : light;
      c.lineWidth = i % 2 ? 3 : 1.5;
      c.stroke();
    }
    c.restore();
    c.shadowBlur = 0;
    disc(0, 0, 23, steel, ink, 1.5);
    disc(0, 0, 19, white ? "#fffef7" : ink, col, 2.5);
    if (white) {
      line(ink, 8, 18, 0, 45, 0);
      line(ink, 8, 36, -9, 45, 0, 36, 9);
      line(col, 4, 18, 0, 45, 0);
      line(col, 4, 36, -9, 45, 0, 36, 9);
    }
    c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
    c.rotate((-p.a * Math.PI) / 180);
    c.shadowBlur = 0;
    c.fillStyle = white ? ink : col;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.font = "bold 24px sans-serif";
    c.fillText(String(p.channel ?? 1), 0, 1);
  }
}
