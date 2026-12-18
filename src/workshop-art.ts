import type { PartFrame } from "./part-animation.ts";
import { palette } from "./palette.ts";
import { defs, type Part } from "./registry.ts";

const finishes = new Set([
  "marble",
  "basket",
  "plank",
  "beam",
  "spring",
  "belt",
  "fan",
  "motor",
  "switch",
  "lamp",
]);
export function workshopArt(
  c: CanvasRenderingContext2D,
  p: Part,
  t: number,
  on: boolean,
  frame?: PartFrame,
  compression = 0,
) {
  const k = p.kind;
  if (!finishes.has(k)) return false;
  const def = defs[k],
    color = p.color ?? def.color;
  const {
    ink,
    cream,
    recess,
    stops,
    shade,
    steel,
    brass,
    enamel,
    fill,
    shape,
    stroke,
    box,
    dot,
    screw,
    shadow,
    clear,
  } = palette(c, color);
  // Keep bearings and fasteners round when long surfaces are stretched.
  const long = ["plank", "beam", "belt", "spring"].includes(k);
  const width = long ? Math.max(def.h * 1.65, (p.w * def.h) / p.h) : def.w;
  c.scale(p.w / width, p.h / def.h);
  const x = width / 2;
  if (k === "marble" || k === "basket") {
    c.scale(x / 32, x / 32);
    const ruby = k === "marble";
    const g = stops(
      c.createRadialGradient(-12, -15, 1, 0, 0, 32),
      ruby
        ? ["#ffb383", color, "#b30b38", "#620e35", "#ff7151"]
        : ["#ffc16b", color, color, "#c54918", "#76242a"],
    );
    shadow();
    dot(0, 0, 31, g, 2);
    clear();
    c.clip();
    if (ruby) {
      shape(
        "M-28 9C-9 17 -16 -24 21 -20C-5 -11 14 25 -28 9Z",
        shade(-20, 34, "#fff0a1", "#ff7345", "#fc2755", "#730832"),
      );
      shape("M-26 9C2 19 -12 -15 21 -20C-9 -8 15 25 -26 9Z", "#ffdd91");
      shape(
        "M-20 20Q24 20 26 -9Q26 29 -20 20",
        shade(0, 22, "#ff6a3000", "#ff7b3e", "#fff4a0"),
      );
      stroke("M-26 -5Q-20 -29 6 -26", "#ffdfb693", 1.5);
      shape("M-23 -10C-25 -15 -10 -28 -6 -22C-4 -18 -19 -6 -23 -10", "#fffde9");
      dot(-23, -4, 2.3, "#ffffffdf");
      dot(17, 16, 1.7, cream);
    } else {
      // Stagger the leather dimples and compress them towards the limb.
      c.beginPath();
      for (let j = -11; j <= 11; j++)
        for (let i = -11; i <= 11; i++) {
          const u = (i + (j % 2) * 0.5) * 2.7,
            v = j * 2.55,
            r = Math.hypot(u, v);
          if (r > 30) continue;
          const s = 1.22 - 0.00024 * r * r;
          c.moveTo(u * s + 0.65, v * s);
          c.arc(u * s, v * s, 0.65, 0, 7);
        }
      c.fillStyle = "#67202a55";
      c.fill();
      const seams =
        "M-32 1Q-6 -9 32 -1M-3 -32Q8 -5 3 32M-22 -25C-2 -13 -3 14 -19 26M19 -26C8 -14 12 10 26 21";
      c.translate(0, 1);
      stroke(seams, "#ffbd5c", 3);
      c.translate(0, -1);
      stroke(seams, "#49202a", 2.7);
      stroke("M-24 -13Q-18 -23 -9 -25", "#ffecac93", 2);
    }
  } else if (k === "plank") {
    shadow();
    box(
      -x + 1,
      -10,
      width - 2,
      20,
      3,
      shade(-10, 20, "#ffe693", "#f7ad55", color, "#bc5e28", "#75321d"),
      2,
    );
    clear();
    box(-x + 3, -8.6, width - 6, 1.4, 0.7, cream);
    c.save();
    c.scale((x - 4) / 91, 1);
    stroke(
      "M-90 -4C-47 -8 -58 -1 -21 -4S42 -3 89 -5M-90 1Q-64 -3 -42 1T8 2T54 1T90 1M-86 6C-67 7 -53 2 -35 5S31 4 89 6",
      "#84311d87",
      1.1,
    );
    stroke("M-60 -1Q-37 -4 -26 -1T16 -1M11 6Q42 3 66 5", "#ffda83ad", 1);
    shape("M-55 1Q-43 -5 -30 1Q-45 7 -55 1", "#9e401b", 0.35);
    shape("M-51 1Q-43 -2 -36 1Q-43 3 -51 1", "#f1a54f");
    c.restore();
    for (const s of [-1, 1]) {
      const a = s * (x - 9);
      box(a - 6, -10, 12, 20, 2, brass(-10, 20), 1.3);
      screw(a, 0, 3.6);
    }
  } else if (k === "beam") {
    shadow();
    box(
      -x + 1,
      -12,
      width - 2,
      24,
      2,
      shade(-10, 20, "#24334d", "#536882", color, "#b5cede"),
      2,
    );
    clear();
    for (const y of [-12, 7])
      box(-x + 1, y, width - 2, 5, 1.5, steel(y, 6), 1.1);
    for (let i = -x + 19; i < x - 13; i += 36)
      box(i, -4, Math.min(x - 12 - i, 23), 0.8, 0.4, "#c1efff55");
    for (const s of [-1, 1]) {
      const a = s * (x - 9);
      box(a - 5, -7, 10, 14, 1, steel(-7, 15), 1);
      screw(a, 0, 3.3);
    }
    if (width > 72)
      for (const s of [-1, 1]) dot(s * x * 0.43, 0, 2.6, steel(-3, 6), 1);
  } else if (k === "spring") {
    for (const a of [-x + 12, x - 12]) box(a - 8, 9, 16, 7, 3, recess, 1);
    box(-x + 3, 6, width - 6, 6, 2, steel(6, 6), 1.7);
    const n = Math.max(2, Math.round(width / 24));
    // Keep the feet bolted down, and distribute the deflection around the hit.
    const age = frame?.age ?? 1000;
    const depth =
      frame && age < 34
        ? frame.strength *
          (age < 7
            ? 9 * Math.cos((age * Math.PI) / 14)
            : -3.5 * Math.sin((age - 7) * 0.36) * Math.exp(-(age - 7) * 0.1))
        : compression * 9;
    const hit = (frame?.angle ?? 0) * x;
    const deflection = (a: number) =>
      depth * Math.exp(-(((a - hit) / Math.min(50, x * 0.55)) ** 2));

    for (let i = 0; i < n; i++) {
      c.save();
      const a = ((i + 0.5) * width) / n - x;
      c.translate(a, 6);
      c.scale(1, 1 - deflection(a) / 14);
      c.translate(0, -6);
      const coil = "M-5 -8L5 -6L-5 -3L5 0L-5 3L5 6";
      stroke(coil, ink, 3.5);
      stroke(coil, "#c57227", 1.8);
      stroke("M5 -6L-5 -3M5 0L-5 3", "#ffe08a", 1.8);
      c.restore();
    }
    const bed = new Path2D();
    const segments = Math.ceil(width / 4);
    for (let i = 0; i <= segments; i++) {
      const a = 5 - x + ((width - 10) * i) / segments;
      bed.lineTo(a, -11 + deflection(a));
    }
    for (const [paint, l] of [
      [ink, 10],
      [enamel(-15 + depth * 0.6, 10), 7],
      [cream, 1],
    ] as const) {
      c.lineWidth = l;
      c.strokeStyle = paint;
      if (l === 1) c.setLineDash([3, 3]);
      c.stroke(bed);
    }
    c.setLineDash([]);
    for (const a of [-x + 7, x - 7]) screw(a, 9, 2.5);
    if (p.powered !== false) {
      dot(0, 0, 12, ink, 1);
      shape("M1 -10L-7 2H-1L-3 10L7 -2H1L4 -10", "#ffdf52");
    }
  } else if (k === "belt") {
    const travel =
      (frame ? (frame.travel * width) / p.w : on ? t : 0) * (p.mirror ? -1 : 1);
    shadow();
    box(-x + 1, -18, width - 2, 36, 17, recess, 2);
    clear();
    c.clip();
    // One continuous path around both end wheels. A brass link makes direction clear.
    const run = width - 38,
      circumference = run * 2 + Math.PI * 31;
    const pitch = circumference / Math.round(circumference / 15);
    c.save();
    c.beginPath();
    c.roundRect(-x + 3.5, -15.5, width - 7, 31, 15.5);
    c.lineCap = "butt";
    c.lineWidth = 5;
    c.lineDashOffset = -travel;
    c.setLineDash([pitch - 3, 3]);
    c.strokeStyle = steel(-18, 36);
    c.stroke();
    c.setLineDash([pitch - 3, circumference - pitch + 3]);
    c.strokeStyle = "#ffb53c";
    c.stroke();
    c.restore();
    box(-x + 5, -12, width - 10, 24, 12, enamel(-12, 25), 1);
    const count = Math.max(2, Math.round(width / 36));
    for (let i = 0; i < count; i++) {
      const r = i === 0 || i === count - 1 ? 12 : 8;
      c.save();
      c.translate((width - 38) * (i / (count - 1) - 0.5), 0);
      dot(0, 0, r, steel(-r, 2 * r), 1.8);
      dot(0, 0, r * 0.68, recess, 1);
      c.rotate(travel / (r === 12 ? 15.5 : r));
      for (let j = 0; j < 4; j++) {
        c.rotate(Math.PI / 2);
        box(-1.3, 0, 2.6, r * 0.69, 1, "#ffbc50");
      }
      screw(0, 0, r * 0.39);
      c.restore();
    }
  } else if (k === "fan") {
    shadow();
    box(-39, -18, 78, 39, 8, enamel(-18, 40), 2);
    clear();
    box(-37, -21, 74, 7, 3, steel(-21, 8), 1.8);
    for (let a = -30; a <= 30; a += 6) box(a - 1.6, -20, 3.2, 5, 1, ink);
    for (const s of [-1, 1]) {
      screw(s * 33, 13, 3);
      c.save();
      c.translate(s * 15.5, 3);
      dot(0, 0, 15, brass(-12, 30), 1.5);
      dot(0, 0, 12.6, recess, 1);
      if (frame) c.rotate(frame.travel * s);
      else if (on) c.rotate(t * 0.12);
      if (frame && frame.level > 0.35) {
        c.save();
        c.globalAlpha *= frame.level * 0.4;
        for (let j = 0; j < 5; j++) {
          c.rotate((2 * Math.PI) / 5);
          shape("M-2 0Q-13 -6 -7 -10Q-3 -13 -2 -7L1 0", "#acf5ff");
        }
        c.restore();
      }
      for (let i = 0; i < 5; i++) {
        c.rotate((2 * Math.PI) / 5);
        shape("M-2 0Q-9 -9 0 -12Q6 -12 2 -8L1 0", steel(-12, 13));
      }
      screw(0, 0, 3.7);
      c.restore();
    }
    if (frame && frame.level > 0.01) {
      c.save();
      if (p.flip) c.scale(1, -1);
      const extent = Math.min(108, 67 * Math.sqrt(p.strength ?? 1));
      for (let i = -2; i <= 2; i++) {
        const progress = (Math.abs(frame.travel) * 0.26 + (i + 2) * 0.37) % 1;
        const phase = p.reverse ? 1 - progress : progress;
        const at = (u: number) =>
          Math.sin(6 * u + i) * 8 * u + i * (13 + 3 * u);
        c.beginPath();
        for (let j = 0; j <= 10; j++) {
          const u = Math.max(0, phase - j * 0.038);
          c.lineTo(at(u), -24 - extent * frame.level * u);
        }
        c.strokeStyle =
          "rgba(186,251,255," +
          0.88 * frame.level * Math.sin(Math.PI * phase) +
          ")";
        c.lineWidth = 1.9;
        c.stroke();
        dot(at(phase), -24 - extent * frame.level * phase, 1.3, c.strokeStyle);
      }
      c.restore();
    } else if (!frame && on)
      for (const a of [-24, -12, 0, 12, 24])
        box(a - 1, p.flip ? 24 : -36, 2, 12, 1, "#bdfbffab");
  } else if (k === "motor") {
    shadow();
    dot(0, 0, 40, steel(-40, 80), 2);
    clear();
    dot(0, 0, 36, enamel(-36, 75), 1.6);
    dot(0, 0, 27, recess, 2);
    for (let j = 0; j < 8; j++) {
      c.rotate(Math.PI / 4);
      box(
        -7,
        -25,
        14,
        12,
        3,
        shade(-25, 13, "#ffda83", "#ed8437", "#9f3519"),
        1,
      );
      for (let a = -4; a <= 4; a += 4) box(a, -24, 1.4, 10, 1, "#7b3019");
      if (frame && on && !frame.reduced) {
        const pulse =
          0.25 +
          0.75 *
            Math.min(1, Math.abs(frame.speed) / 0.045) *
            (0.5 + 0.5 * Math.cos(frame.travel * 2 - (j * Math.PI) / 2));
        box(-6, -23, 12, 7, 2, "rgba(255,244,133," + 0.65 * pulse + ")");
      }
      if (j % 2) screw(0, -31, 3.2);
      else box(-7, -33, 14, 4, 2, recess, 1);
    }
    dot(0, 0, 17, brass(-17, 34), 2);
    if (frame) {
      c.rotate(frame.travel * (!!p.mirror !== !!p.flip ? -1 : 1));
      dot(0, -14, 2.3, cream, 1);
    }
    dot(0, 0, 12, recess, 1);
    shape("M-9 0L-4.5 -8H4.5L9 0L4.5 8H-4.5Z", steel(-8, 16), 1);
    dot(0, 0, 4, on ? "#74ffad" : ink, 1);
  } else if (k === "switch") {
    shadow();
    box(-40, -23, 80, 46, 10, enamel(-23, 46), 2);
    clear();
    box(-32, -17, 64, 34, 16, brass(-17, 35), 1.5);
    box(-29, -14, 58, 28, 14, recess, 1.5);
    for (const s of [-1, 1]) screw(s * 35, 0, 3);
    if (on) box(-17, -6, 3, 12, 1, cream);
    else stroke("M21 0A6 6 0 1 1 9 0A6 6 0 1 1 21 0", cream, 2);
    const a = frame ? 30 * frame.level - 15 : on ? 15 : -15;
    dot(
      a,
      0,
      13,
      shade(
        -13,
        26,
        cream,
        on ? "#83ff92" : "#ffc34c",
        on ? "#149463" : "#b45621",
      ),
      1.7,
    );
    for (let i = -1; i <= 1; i++) box(a + 4 * i - 1, -6, 2, 12, 1, "#47233388");
  } else if (k === "lamp") {
    const heat = frame?.level ?? Number(on);
    if (heat > 0) {
      c.save();
      c.globalAlpha *= heat;
      const glow = c.createRadialGradient(0, -10, 6, 0, -10, 55);
      glow.addColorStop(0, "#ffec61ec");
      glow.addColorStop(1, "#ffd53c00");
      dot(0, -10, 55, glow);
      for (let j = -2; j <= 2; j++) {
        c.save();
        c.translate(0, -11);
        c.rotate(j * 0.8);
        c.scale(1, 0.83 + 0.17 * heat);
        stroke("M0 -34V-39", cream, 2.5);
        c.restore();
      }
      c.restore();
    }
    const glass =
      "M-12 17C-12 9 -27 4 -27 -12A27 26 0 0 1 27 -12C27 4 12 9 12 17Z";
    shape(
      glass,
      shade(-38, 58, "#eaffff", "#97dfef88", "#528aac77", "#b2e8ef"),
      2.2,
    );
    if (heat > 0) {
      c.save();
      c.globalAlpha *= Math.sqrt(heat);
      shape(
        glass,
        shade(
          -38,
          58,
          cream,
          "rgb(255," +
            Math.round(155 + 94 * heat) +
            "," +
            Math.round(61 + 97 * heat) +
            ")",
          "#ffcb42",
        ),
        2.2,
      );
      c.restore();
    }
    stroke("M-6 18L-11 -11M6 18L11 -11", "#604236", 2.3);
    const filament = "M-11 -11L-7 -5L-3 -11L1 -5L6 -11L8 -6L11 -11";
    stroke(filament, ink, 3.5);
    stroke(filament, color, 1.7);
    if (heat > 0) {
      c.save();
      c.globalAlpha *= Math.pow(heat, 0.33);
      c.shadowColor = "#ff8d11";
      c.shadowBlur = heat * 12;
      stroke(filament, "#ff740a", 4);
      stroke(
        filament,
        "rgb(255," +
          Math.round(182 + 73 * heat) +
          "," +
          Math.round(82 + 173 * heat) +
          ")",
        1.7,
      );
      c.restore();
    }
    stroke("M-20 -15Q-19 -25 -9 -29", "#fffff6", 4.6);
    dot(-19, -8, 2, cream);
    stroke("M20 -4Q19 0 15 4", "#ffffffaf", 2);
    box(-7, 31, 14, 7, 3, recess, 1.5);
    box(-14, 15, 28, 19, 5, brass(15, 20), 2);
    for (let j = 0; j < 3; j++) {
      c.save();
      c.translate(0, 19 + j * 6);
      c.rotate(-0.09);
      box(-15, -2.6, 30, 5.2, 2.5, brass(-3, 6), 1.2);
      c.restore();
    }
  }
  return true;
}
