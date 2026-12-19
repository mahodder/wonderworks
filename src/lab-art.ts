import { palette } from "./palette.ts";
import { curvePoint, fibreLinks } from "./light.ts";
import { defs, spectrum, rad, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";
type C = CanvasRenderingContext2D;
type Paint = string | CanvasGradient;
export function labArt(
  c: C,
  p: Part,
  t: number,
  on: boolean,
  value: number,
  needle = value,
) {
  const k = p.kind,
    X = p.w / 2,
    Y = p.h / 2,
    tau = Math.PI * 2,
    ink = "#142537",
    ivory = "#fff8d8",
    aqua = "#71ffef",
    colour = p.color ?? defs[k].color;
  c.lineJoin = "round";
  c.lineCap = "round";
  const {
    shade,
    stroke,
    shape,
    screw,
    brass: gold,
    steel,
    stops,
  } = palette(c, colour);
  function gradient(...colors: string[]) {
    const g = c.createLinearGradient(0, -Y, 0, Y);
    colors.forEach((col, i) => g.addColorStop(i / (colors.length - 1), col));
    return g;
  }
  const brass = gradient("#fff3ba", "#d49028", "#ffe58e", "#af591b", "#ffbc46"),
    metal = gradient("#d2e4ed", "#6b8ba3", "#324d68", "#18253a", "#687e8d"),
    enamel = gradient("#ffffff", colour, colour, "#23354d");
  function fill(f: Paint, s: Paint = ink, w = 2) {
    c.fillStyle = f;
    c.fill();
    if (w) {
      c.strokeStyle = s;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    f: Paint,
    s: Paint = ink,
    l = 2,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(f, s, l);
  }
  function disc(
    x: number,
    y: number,
    r: number,
    f: Paint,
    s: Paint = ink,
    w = 2,
  ) {
    c.beginPath();
    c.arc(x, y, r, 0, tau);
    fill(f, s, w);
  }
  function line(f: Paint, w: number, ...pts: number[]) {
    c.strokeStyle = f;
    c.lineWidth = w;
    c.beginPath();
    for (let n = 0; n < pts.length; n += 2) c.lineTo(pts[n], pts[n + 1]);
    c.stroke();
  }
  function label(text: string, x: number, y: number, size = 14, col = ivory) {
    c.font = "bold " + size + "px Nunito,sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = col;
    c.fillText(text, x, y);
  }
  function bolt(x: number, y: number) {
    screw(x, y, 3.4);
  }
  function coil(x: number, y: number, w: number, h: number) {
    for (let j = 0; j < 7; j++) {
      const dx = x + (w * j) / 7;
      box(
        dx,
        y,
        w / 7 + 1,
        h,
        3,
        gradient("#75321a", "#ed732c", "#ffe3a0", "#da5d22", "#833312"),
        "#702c1c",
        1,
      );
      line("#fffac588", 1.2, dx + 2, y + 6, dx + 2, y + h * 0.45);
      line("#75281388", 1, dx + 2, y + h * 0.75, dx + w / 7 - 1, y + h * 0.86);
    }
  }
  function bulb(x: number, y: number, r: number, color: string) {
    c.save();
    c.shadowColor = color;
    c.shadowBlur = on ? 13 : 0;
    disc(
      x,
      y,
      r,
      stops(c.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r), [
        ivory,
        color,
        color,
        ink,
      ]),
    );
    disc(x - r * 0.3, y - r * 0.28, r * 0.25, "#ffffffb3", ink, 0);
    c.restore();
  }
  if (k === "concave" || k === "convex") {
    for (const [w, s] of [
      [14, ink],
      [10, metal],
      [6, "#a9e7ff"],
      [2, "#fff"],
    ] as const) {
      c.beginPath();
      for (let n = -20; n <= 20; n++) {
        const v = curvePoint(p, n / 20);
        c.lineTo(v.x * (p.mirror ? -1 : 1), v.y);
      }
      c.lineWidth = w;
      c.strokeStyle = s;
      c.stroke();
    }
    for (const u of [-0.72, -0.55, 0.55, 0.72]) {
      const q = curvePoint(p, u);
      const a = q.x * (p.mirror ? -1 : 1);
      line("#2871a0", 3, a - 4, q.y + 3, a + 4, q.y - 3);
    }
    for (const s of [-1, 1]) {
      const v = curvePoint(p, s),
        x = v.x * (p.mirror ? -1 : 1);
      box(x - 10, v.y - 7, 20, 14, 4, gold(v.y - 7, 14));
      bolt(x, v.y);
    }
    return;
  }
  c.scale(p.w / defs[k].w, p.h / defs[k].h);
  const x = defs[k].w / 2,
    y = defs[k].h / 2;
  if (k === "glassblock") {
    box(
      -x + 2,
      -y + 2,
      x * 2 - 4,
      y * 2 - 4,
      8,
      gradient("#dcffffac", "#60f0ff38", "#4caee64a", "#a6f5ffc0"),
      "#177599",
      3,
    );
    box(-x + 9, -y + 9, x * 2 - 18, y * 2 - 18, 4, "#bbf4ff18", "#d9ffff", 1.5);
    line("#fff9", 5, -37, -16, 4, -57);
    line("#fff8", 2, -37, -2, 19, -57);
    line("#fff6", 6, 12, 54, 37, 29);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) line("#fff9", 2, a * 48, b * 62, a * 40, b * 54);
    shape("M-39 35L39 -43V-18L-36 58H-39Z", "#caffff38");
  } else if (k === "filter" || k === "grating") {
    const film = k === "filter" ? spectrum[p.band ?? 0] : "#cbfffe";
    box(-x + 4, -y + 3, 2 * x - 8, y * 2 - 6, 4, film + "90", ink, 2);
    if (k === "grating")
      box(
        -9,
        -48,
        18,
        96,
        1,
        shade(-48, 96, "#fb6e84", "#ffdc6a", "#6be6ce", "#6183f5", "#dd8bf2"),
        ink,
        1,
      );
    else {
      line("#fff8", 3, -9, 11, 9, -12);
      line("#fff9", 2, -9, 21, 9, -2);
    }
    if (k === "grating")
      for (let i = -48; i < 50; i += 4)
        line(i % 8 ? ink : "#fefefe", 1, -8, i, 8, i);
    else line("#fff9", 2, -6, -42, -6, 40);
    for (const s of [-1, 1]) {
      box(1 - x, s * (y - 8) - 7, 2 * x - 2, 14, 4, gold(s * (y - 8) - 7, 14));
      bolt(0, s * (y - 8));
    }
  } else if (k === "polarizer") {
    disc(0, 0, 44, brass);
    disc(0, 0, 39, metal);
    disc(0, 0, 34, gradient("#568598", "#14455e", "#0d2038"));
    for (let i = 0; i < 12; i++) {
      c.rotate(tau / 12);
      line(ivory, 2, 0, -41, 0, -36);
    }
    c.rotate(rad((p.polar ?? 0) * (p.flip !== p.mirror ? -1 : 1)));
    for (let i = -28; i <= 28; i += 7) {
      const dx = Math.sqrt(32 * 32 - i * i);
      line(aqua, 1.5, -dx, i, dx, i);
    }
    line(ivory, 3, -37, 0, 37, 0);
    line(ivory, 3, 30, -6, 37, 0, 30, 6);
  } else if (k === "combiner") {
    box(-33, -68, 63, 136, 14, metal);
    box(
      -28,
      -60,
      52,
      120,
      12,
      gradient("#cffbff", "#61669c", "#17243f"),
      brass,
    );
    for (let i = 0; i < 3; i++) {
      const h = (i - 1) * 46;
      line(spectrum[i], 4, -23, h, 16, 0);
      disc(-22, h, 10, gold(h - 10, 20));
      bulb(-22, h, 6.8, spectrum[i]);
    }
    for (const y of [-52, 52]) bolt(17, y);
    box(15, -18, 21, 36, 6, gold(-18, 36));
    bulb(28, 0, 9, spectrum[value - 1] ?? spectrum[3]);
  } else if (k === "fibre") {
    disc(0, 0, 29, metal);
    disc(0, 0, 24, brass);
    for (let j = 0; j < 8; j++) {
      c.rotate(tau / 8);
      line(ink, 2.5, 0, -27, 0, -22);
    }
    disc(0, 0, 19, gradient("#3f707a", "#112844", ink));
    line(aqua, 3, 17, -6, 25, 0, 17, 6);
    c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
    c.rotate(-rad(p.a));
    label(String(p.channel ?? 1), 0, 1, 20, aqua);
  } else if (k === "photocell") {
    box(-32, -34, 64, 68, 12, enamel);
    for (const a of [-23, 23]) {
      bolt(a, -24);
      bolt(a, 23);
    }
    disc(0, -4, 24, gold(-28, 48));
    disc(0, -4, 19, ink);
    bulb(0, -4, 15, on ? aqua : "#37547a");
    for (let j = -1; j <= 1; j++) disc(j * 11, 24, 3, on ? aqua : ink);
  } else if (k === "flashlight") {
    box(-48, -16, 79, 32, 8, enamel);
    box(-49, -18, 11, 36, 4, metal);
    for (let j = -30; j < 0; j += 6) line("#694623", 2, j, -10, j, 10);
    box(-6, -21, 17, 8, 3, "#fb4d48");
    box(14, -21, 20, 42, 5, metal);
    box(26, -27, 18, 54, 5, brass);
    box(40, -22, 9, 44, 4, spectrum[p.band ?? 3]);
    box(-35, -13, 31, 26, 5, metal);
    for (let j = -30; j < 0; j += 6) line("#b5cad5", 2, j, -9, j - 3, 9);
    bolt(20, 0);
    line(ivory, 2, 31, -18, 31, 11);
    line("#fff9", 2, 44, -14, 44, -6);
  } else if (k === "voltmeter" || k === "ammeter") {
    const amp = k === "ammeter",
      limit = amp ? 4 : 40;
    box(-49, -41, 98, 82, 12, enamel);
    box(-45, -37, 90, 53, 9, gold(-37, 53));
    box(-42, -35, 84, 48, 8, shade(-35, 48, "#f9d99b", ivory, "#fffcf1"));
    label(amp ? "A" : "V", 0, -10, 14, "#60493b");
    stroke("M-35 -25L-29 -31M-35 -16L-21 -30", "#fff9", 3);
    for (let j = -5; j <= 5; j++) {
      const a = j * 0.19;
      line(
        j > 3 ? "#e84d34" : ink,
        1.7,
        Math.sin(a) * 35,
        9 - Math.cos(a) * 35,
        Math.sin(a) * 40,
        9 - Math.cos(a) * 40,
      );
    }
    const a = Math.min(1, needle / limit) * 1.9 - 0.95;
    line("#b52425", 2.6, 0, 8, Math.sin(a) * 34, 8 - Math.cos(a) * 34);
    disc(0, 7, 4, brass);
    box(-35, 16, 70, 20, 5, ink);
    label(value.toFixed(amp ? 2 : 1) + (amp ? " A" : " V"), 0, 27, 14, aqua);
    bolt(-41, 26);
    bolt(41, 26);
  } else if (k === "north" || k === "south") {
    box(-40, -21, 80, 42, 8, metal);
    box(-23, -21, 46, 42, 5, enamel);
    for (const a of [-1, 1]) {
      line(ink, 2, a * 26, -17, a * 26, 17);
      line("#fff9", 1.7, a * 29, -17, a * 29, 16);
    }
    box(-20, -13, 40, 27, 4, "#23193465", ink, 1);
    label(k === "north" ? "N +" : "S −", 0, 2, 17);
    bolt(-32, 0);
    bolt(32, 0);
  } else if (k === "electro" || k === "transformer") {
    box(-x + 2, -y + 2, x * 2 - 4, y * 2 - 4, 8, metal);
    if (k === "electro") coil(-30, -24, 60, 48);
    else {
      box(-38, -24, 76, 48, 4, ink);
      coil(-36, -30, 29, 60);
      coil(7, -30, 29, 60);
    }
    for (const s of [-1, 1])
      for (let j = -1; j <= 1; j++)
        line(ink, 2, s * (x - 11), j * 5 + 16, s * (x - 6), j * 5 + 16);
    disc(0, 0, 9, gold(-9, 18), ink, 1.3);
    bulb(0, 0, 6, on ? aqua : ink);
    bolt(-x + 9, 0);
    bolt(x - 9, 0);
  } else if (k === "copper") {
    box(-67, -11, 134, 22, 5, enamel);
    box(
      -50,
      -8,
      100,
      16,
      2,
      shade(-8, 16, "#ffdd94", colour, "#85381b", "#ff9962"),
      ink,
      1,
    );
    for (const a of [-58, 58]) box(a - 7, -10, 14, 20, 2, steel(-10, 20));
    line(on ? "#fff694" : "#ffc28d", 2, -47, -4, 47, -4);
    bolt(-58, 0);
    bolt(58, 0);
  } else if (k === "cell" || k === "capacitor") {
    box(-x + 6, -y + 2, 12, 15, 3, brass);
    box(x - 18, -y + 2, 12, 15, 3, brass);
    box(-x + 2, -y + 11, x * 2 - 4, y * 2 - 12, 10, enamel);
    if (k === "cell") {
      shape("M3 -21L-8 -11H-2L-4 -4L8 -15H2Z", ivory, 1.2);
      box(-36, 24, 72, 6, 2, steel(24, 6), ink, 1.3);
    } else {
      stroke("M-12 -16H-3M-3 -22V-10M3 -22V-10M3 -16H12", ivory, 2.5);
      for (const h of [23, 29]) box(-24, h, 48, 5, 2, steel(h, 5), ink, 1.2);
    }
    label("+", -x + 12, -y + 24);
    label("−", x - 12, -y + 24);
    box(-x + 8, 0, x * 2 - 16, 20, 4, ink);
    for (let i = 0; i < 5; i++)
      box(
        -x + 11 + (i * (2 * x - 21)) / 5,
        4,
        (2 * x - 21) / 5 - 2,
        12,
        2,
        value * 5 > i ? aqua : "#47626c",
        ink,
        0.6,
      );
  } else if (k === "tesla") {
    box(-39, 36, 78, 22, 6, metal);
    box(-10, -35, 20, 77, 4, brass);
    for (let j = -17; j < 32; j += 7) box(-19, j, 38, 6, 3, enamel);
    for (const y of [-13, 1, 15, 29]) line("#ffaa4c", 2, -15, y, 15, y - 2);
    bulb(0, -38, 20, on ? "#bf8bff" : "#93a2c1");
    box(-22, -42, 44, 9, 4, steel(-42, 9), ink, 1.2);
    box(-15, 41, 30, 12, 3, gold(41, 12), ink, 1.5);
    for (let x = -9; x <= 9; x += 6) line(ink, 2, x, 45, x, 49);
    bolt(-27, 47);
    bolt(27, 47);
  } else {
    line(ink, 9, -x + 4, 0, x - 4, 0);
    line(brass, 5, -x + 4, 0, x - 4, 0);
    if (k === "resistor") {
      box(-38, -17, 76, 34, 10, enamel);
      for (const a of [-34, 34])
        box(a - 4, -13, 8, 26, 3, steel(-13, 26), ink, 1);
      ["#923923", "#251f33", "#fb4f27", "#fbe067"].forEach((v, i) =>
        line(v, 6, i * 15 - 23, -14, i * 15 - 23, 14),
      );
    } else {
      box(
        -39,
        -13,
        78,
        26,
        5,
        shade(-13, 26, "#b9edff", "#33758b", "#135569", "#8cbacf"),
      );
      stroke("M-25 -8H22M-22 8L-16 3M-12 8L-6 3", "#eeffff9e", 2.4);
      for (const s of [-1, 1]) {
        box(s * 40 - 9, -17, 18, 34, 5, brass);
        line(ink, 1.6, s * 36, -16, s * 36, 16);
        line(
          value < 0 ? "#fa433a" : on ? aqua : ink,
          3,
          s * 34,
          0,
          s * (value < 0 ? 10 : 0),
          value < 0 ? s * 7 : 0,
        );
      }
      if (value < 0) label("×", 0, 1, 20, "#e73325");
    }
  }
}
export function labWires(c: C, parts: Part[], run?: Run, reduced = false) {
  const links = run?.actions.fibres ?? fibreLinks(parts);
  c.save();
  for (const [i, j] of links) {
    if (j < i || run?.gone.has(i) || run?.gone.has(j)) continue;
    const a = parts[i],
      b = parts[j],
      ray = run?.actions.rays.find((q) => q.target === i || q.target === j);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.bezierCurveTo(
      a.x,
      a.y + 90 * (a.strength ?? 1),
      b.x,
      b.y + 90 * (b.strength ?? 1),
      b.x,
      b.y,
    );
    for (const [w, col] of [
      [10, "#101c32"],
      [6, "#5686a0"],
      [3, ray ? spectrum[ray.band] : "#b5e5ea"],
    ] as const) {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    }
  }
  for (const [i, j] of run?.power.arcs ?? []) {
    const a = parts[i],
      b = parts[j];
    c.beginPath();
    c.moveTo(a.x, a.y);
    const phase = reduced ? 0 : Math.floor(run!.ticks / 5);
    for (let n = 1; n < 12; n++)
      c.lineTo(
        a.x + ((b.x - a.x) * n) / 12 + 9 * Math.sin(n * 22 + phase),
        a.y + ((b.y - a.y) * n) / 12 + 9 * Math.cos(n * 19 + phase),
      );
    c.lineTo(b.x, b.y);
    c.lineJoin = "round";
    c.strokeStyle = "#ab7aff38";
    c.lineWidth = 17;
    c.stroke();
    c.strokeStyle = "#ac65ff";
    c.lineWidth = 7;
    c.stroke();
    c.strokeStyle = "#edffff";
    c.lineWidth = 2;
    c.stroke();
  }
  c.restore();
}
