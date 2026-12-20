import { drawWaterLink, fitting } from "./plumbing-art.ts";
import { vesselArt, liquid } from "./reservoir-art.ts";
import { fluidLink, inlet, reservoir } from "./water-links.ts";
import { current, beltMarks } from "./link-art.ts";
import { surfaceProfile } from "./water-art.ts";
import { carriesPower, defs, zones, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";
import { palette } from "./palette.ts";
type C = CanvasRenderingContext2D;

function field(
  c: C,
  p: Part,
  t: number,
  color: string,
  on: boolean,
  frame?: import("./part-animation.ts").PartFrame,
) {
  const k = p.kind;
  const { dot, box, line, shade, stroke, cream, brass, stops } = palette(
    c,
    color,
  );
  c.scale(p.w / 100, p.h / 100);
  if (k === "bubble" || k === "portal") {
    const bubble = k === "bubble";
    dot(
      0,
      0,
      46,
      stops(c.createRadialGradient(0, -5, 5, 0, 0, 47), [
        "#d1ffff05",
        color + "29",
        color + "a6",
      ]),
    );
    c.strokeStyle = bubble
      ? shade(-46, 92, "#fff9e1", "#66fcff", "#df88ff", "#ffed99")
      : color;
    c.lineWidth = 4;
    c.stroke();
    if (bubble) {
      stroke("M-38 -12Q-33 -34 -9 -38M15 37Q29 33 36 17", "#fff9f4", 4);
      stroke("M-30 24Q-18 40 5 38", "#ffc8eb", 4);
      dot(-21, -22, 7, "white");
      dot(-30, -8, 3, cream);
    } else if (t && !on) {
      dot(0, 0, 27, "#433d58");
      line(-14, 0, 14, 0, cream, 7);
    } else {
      c.rotate(t * 0.035);
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        stroke("M0 -38A38 38 0 0 1 36 -12", cream, 3);
        stroke("M-2 -29Q25 -26 17 -6T0 0", color, 2.7);
        dot(0, -39, 5, brass(-44, 10), 2);
      }
    }
    return;
  }
  box(
    -49,
    -49,
    98,
    98,
    5,
    shade(-49, 98, color + "49", color + "12", color + "3d"),
  );
  c.strokeStyle = color;
  c.lineWidth = 1;
  c.stroke();
  c.clip();
  if (k === "pool") {
    const wave = frame?.waves?.length
      ? surfaceProfile(p, frame.waves, frame.clock ?? 0)
      : undefined;
    for (let j = 0; j < 3; j++) {
      c.beginPath();
      for (let i = -50; i <= 50; i++)
        c.lineTo(
          i,
          Math.max(
            -48,
            -44 +
              j * 3 +
              2 * Math.sin(i * 0.24 + t * 0.05 + j * 2) +
              (wave?.[i + 50] ?? 0) * (1 - j * 0.22),
          ),
        );
      c.strokeStyle = j ? "#baffff6e" : "#dfffff";
      c.lineWidth = 1.6;
      c.stroke();
      c.lineTo(50, 50);
      c.lineTo(-50, 50);
      c.fillStyle = shade(-44, 94, "#4aefff38", "#1567df54");
      c.fill();
    }
    for (let i = -40; i < 50; i += 18) {
      line(i, -36, i - 12, 21, "#ffffff15", 6);
    }
    for (let i = 0; i < 14; i++) {
      const u = -45 + i * 7,
        v = 43 - ((i * 39 + Math.abs(t) * 0.2) % 80);
      c.save();
      c.translate(u + Math.sin(v * 0.17 + i) * 1.25, v);
      c.scale(Math.min(1, p.h / p.w), Math.min(1, p.w / p.h));
      dot(0, 0, 1 + (i % 3), "#ecffff45");
      c.strokeStyle = "#daffffae";
      c.lineWidth = 0.7;
      c.stroke();
      c.restore();
    }
    return;
  }
  for (let i = -40; i <= 40; i += 10) {
    line(i, -49, i, 49, color + "24", 0.55);
    line(-49, i, 49, i, color + "24", 0.55);
  }
  for (const s of [-1, 1])
    for (const v of [-1, 1]) {
      line(45 * s, 45 * v, 36 * s, 45 * v, color, 2);
      line(45 * s, 45 * v, 45 * s, 36 * v, color, 2);
    }
  c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
  c.shadowColor = color;
  c.shadowBlur = 4;
  if (k === "wind" || k === "gravity") {
    if (p.reverse) c.rotate(Math.PI);
    if (k === "gravity") c.rotate(-Math.PI / 2);
    for (let j = -1; j <= 1; j++) {
      c.save();
      c.translate(j === 0 ? 8 : -5, j * 23);
      stroke("M-30 0H23M15 -7L23 0L15 7", color, 3.3);
      stroke("M-19 -5H3M-10 5H10", color, 1.1);
      c.restore();
    }
  } else if (k === "drag") {
    for (let i = -2; i <= 2; i++) {
      c.save();
      c.translate(12 * i, 0);
      stroke("M0 -24Q-9 -18 0 -12T0 0T0 12T0 24", color, 3);
      c.restore();
    }
  } else if (k === "float") {
    dot(0, 0, 13, color + "44");
    stroke("M-11 -7A13 13 0 1 0 10 -8M-7 -11L1 -13", color, 2.7);
    stroke(
      "M-21 -11Q-49 0 -21 11M21 -11Q49 0 21 11M-7 -25L0 -32L7 -25M-7 25L0 32L7 25",
      color,
      2.6,
    );
  } else if (k === "vortex") {
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      stroke("M37 1C28 -31 -15 -25 -9 -3L-14 -10M-9 -3L-3 -10", color, 3);
    }
  } else {
    dot(0, 0, 6, color);
    for (let j = 0; j < 8; j++) {
      c.rotate(Math.PI / 4);
      stroke(
        k === "orbit" ? "M35 0H14L20 -5M14 0L20 5" : "M14 0H35L29 -5M35 0L29 5",
        color,
        2.7,
      );
    }
  }
}

function probe(c: C, p: Part, on: boolean, wet: boolean) {
  const d = defs[p.kind],
    {
      box,
      screw,
      dot,
      steel,
      brass,
      enamel,
      stroke,
      shape,
      cream,
      recess,
      ink,
      line,
    } = palette(c, p.color ?? d.color);
  c.scale(p.w / d.w, p.h / d.h);
  const half = d.w / 2;
  box(-half + 1, -20, d.w - 2, 40, 10, steel(-20, 40), 2);
  box(-half + 4, -17, d.w - 8, 34, 8, enamel(-17, 34), 1.5);
  box(-half + 8, -13, d.w - 16, 26, 6, recess, 1.5);
  if (p.kind === "watercontact") {
    for (const side of [-1, 1]) {
      box(side * 21 - 9, -11, 18, 22, 4, brass(-11, 22), 1.5);
      screw(side * 21, 0, 4);
    }
    if (wet) line(-14, 0, 14, 0, "#6dfaff", 6);
    shape("M0 -10 Q-14 8 0 10 Q14 8 0 -10Z", wet ? "#42dfff" : "#57748e", 1.5);
    stroke("M-3 2Q-3 5 0 6", cream, 1.8);
  } else {
    for (const side of [-1, 1]) {
      line(side * 30, 0, side * 15, 0, cream, 3);
      line(side * 26, -6, side * 26, 6, cream, 2);
    }
    dot(0, 0, 13, brass(-13, 26), 2);
    dot(0, 0, 10, wet ? "#3ee7ff" : cream, 1);
    c.save();
    c.scale(1, p.reverse ? -1 : 1);
    stroke("M-5 1L0 -5L5 1M0 -5V6", ink, 3);
    c.restore();
  }
  box(-13, -22, 26, 8, 4, recess, 1.5);
  if (on) line(-8, -18, 8, -18, "#79ffac", 5);
  else dot(0, -18, 2.5, "#f06a51");
}

export function special(
  c: C,
  p: Part,
  t: number,
  on: boolean,
  count: number,
  frame?: import("./part-animation.ts").PartFrame,
  charge = 1,
) {
  const k = p.kind,
    d = defs[k],
    color = p.color ?? d.color;
  if (k === "watercontact" || k === "levelsensor")
    return probe(c, p, on, !!count);
  if (reservoir(k) || k === "tipper" || k === "drain")
    return vesselArt(c, p, on, charge);
  if (k === "bucket") liquid(c, p, charge);
  if (inlet(k) || k === "funnel") return fitting(c, p, on);
  if (zones.includes(k) || k === "bubble")
    return field(c, p, t, color, on, frame);
  const {
    dot,
    box,
    stroke,
    shape,
    line,
    steel,
    brass,
    ink,
    cream,
    recess,
    enamel,
    shade,
    screw,
    shadow,
    clear,
    label,
    stops,
  } = palette(c, color);
  c.scale(p.w / d.w, p.h / d.h);
  const x = d.w / 2,
    y = d.h / 2,
    metal = steel(-y, d.h),
    body = enamel(-y, d.h),
    gold = brass(-y, d.h),
    light = on ? "#87ff9b" : "#495977";
  if (k === "controller") {
    shadow();
    box(-66, -42, 132, 84, 13, body, 3);
    clear();
    box(-58, -34, 116, 68, 9, recess, 2);
    for (const x of [-60, 60]) for (const y of [-36, 36]) screw(x, y, 3.5);
    for (const x of [-67, 59])
      for (const y of [-18, -3, 12]) box(x, y, 8, 7, 2, gold, 1.4);
    const steps = p.program?.steps;
    const step = steps?.[Math.max(0, count - 1)];
    const glow = !count
      ? cream
      : !on
        ? "#ffce6a"
        : step?.action === "back"
          ? "#9bc8ff"
          : "#7effcf";
    box(-51, -27, 102, 40, 6, shade(-27, 40, "#0e1a2b", "#174956"), 1.5);
    for (let j = 0; j < 4; j++)
      line(-42, -19 + j * 8, 42, -19 + j * 8, "#93f8ee14", 1);
    label(String(count || 1).padStart(2, "0"), -23, -7, 25, glow, 35);
    line(0, -22, 0, 7, "#93f8ee55", 1.5);
    c.save();
    c.translate(25, -7);
    if (step?.action === "back") c.scale(-1, 1);
    if (step?.action === "wait") {
      box(-9, -10, 6, 20, 2, glow);
      box(3, -10, 6, 20, 2, glow);
    } else stroke("M-12 0H12M3 -9L12 0L3 9", glow, 5);
    c.restore();
    const n = steps?.length ?? 4;
    for (let j = 0; j < n; j++) {
      const w = 102 / n;
      box(
        -50 + j * w,
        20,
        w - 3,
        7,
        2,
        j === count - 1 ? glow : !count && j === 0 ? gold : "#457680",
        1,
      );
    }
    if (!count && t > 0 && !on) {
      box(-51, -27, 102, 40, 6, recess);
      label("END", 0, -7, 20, cream);
    }
  } else if (k === "bucket" || k === "pipe") {
    const bucket = k === "bucket";
    box(
      5 - x,
      4 - y,
      d.w - 10,
      d.h - 8,
      5,
      shade(-y, d.h, "#bfffff80", color + "47", "#bdfbff38", "#17437298"),
      1.4,
    );
    for (const s of [-1, 1]) {
      const a = s * (x - 8);
      box(a - 7, 1 - y, 14, d.h - 2, 4, metal, 2);
      screw(a, 10 - y, 4);
      screw(a, y - 10, 4);
    }
    if (bucket) {
      stroke("M-46 -34C-48 46 48 46 46 -34", ink, 5);
      stroke("M-46 -34C-48 46 48 46 46 -34", metal, 3);
      box(-15, 20, 30, 9, 4, brass(20, 10), 1.7);
      box(-51, 35, 102, 12, 4, enamel(34, 13), 2);
      for (const s of [-1, 1]) box(46 * s - 7, -47, 14, 9, 2, gold, 1);
    } else {
      for (const a of [-32, 32])
        box(-72, a - 4, 144, 8, 2, steel(a - 4, 8), 1.7);
      for (const a of [-53, -44, 26]) line(a, -23, a - 16, 16, "#eeffff72", 4);
    }
  } else if (k === "sticky") {
    box(-66, -3, 132, 13, 3, steel(-3, 14), 2);
    for (let i = -60; i < 65; i += 12) {
      box(
        i - 6,
        -10,
        13,
        14 + (i % 5),
        5,
        shade(-10, 18, cream, color, "#749227"),
        1,
      );
      dot(i - 2, -6, 1.3, cream);
    }
  } else if (k === "pump") {
    box(-13, 1, 26, 26, 3, metal, 2);
    box(-18, 18, 36, 10, 3, brass(18, 10), 2);
    box(-37, -28, 74, 43, 9, body, 2);
    for (const s of [-1, 1]) {
      screw(s * 29, -20, 3.3);
      for (let i = 0; i < 3; i++)
        box(s * 27 - 5, -11 + i * 6, 10, 3, 1, recess);
    }
    if (p.autoFill) {
      box(-14, 17, 28, 12, 4, recess, 1.5);
      label("AUTO", 0, 23, 9, on ? "#72ffba" : cream, 26);
    }
    dot(0, -7, 19, gold, 2);
    dot(0, -7, 15, cream, 1.6);
    c.translate(0, -7);
    for (let i = -3; i <= 3; i++)
      line(
        Math.sin(i * 0.45) * 10,
        -Math.cos(i * 0.45) * 10,
        Math.sin(i * 0.45) * 13,
        -Math.cos(i * 0.45) * 13,
        i > 1 ? "red" : ink,
        1.5,
      );
    line(0, 0, on ? Math.sin(t * 0.08) * 8 : 7, -9, "#d43629", 2);
    screw(0, 0, 3);
  } else if (k === "cheese") {
    shape("M-26 -11L8 -20L26 -14V16L-26 20Z", body, 2);
    shape("M-26 -11L8 -20L26 -14L-9 -7Z", cream, 1.4);
    for (const [u, v, r] of [
      [-15, 1, 5],
      [3, 9, 6],
      [16, -5, 5],
      [-11, 14, 2],
      [18, 10, 3],
    ]) {
      dot(u, v + 1, r, cream);
      dot(u, v, r, shade(v - r, 2 * r, "#873d1b", "#ea9023"), 0.8);
    }
  } else if (k === "paint") {
    box(-27, -24, 54, 58, 6, metal, 2);
    box(-29, 27, 58, 7, 3, steel(27, 7), 1.8);
    stroke("M-26 -12Q-46 27 1 25Q41 21 27 -12", ink, 3);
    box(-31, -30, 62, 10, 4, brass(-30, 10), 2);
    shape(
      "M-29 -26Q-27 -35 0 -34T29 -26V-1Q25 6 20 -1V-11Q16 -17 11 -10V13Q5 22 0 12V-8Q-3 -15 -10 -10V-3Q-16 8 -21 -3V-17L-29 -17Z",
      enamel(-36, 60),
      1.6,
    );
    stroke("M-21 -28Q-12 -31 3 -30M4 -2V9", "#fff9", 2);
  } else if (k === "party") {
    shape("M-35 -29L35 -29L9 30H-9Z", body, 2);
    stroke("M-23 -7L26 -17M-13 15L16 7", gold, 6);
    box(-35, -31, 70, 9, 4, brass(-31, 10), 2);
    label("★", 0, -2, 19, ink);
    if (on)
      for (let j = 0; j < 24; j++) {
        const u = ((j * 19 + Math.abs(t) * 1.4) % 100) / 100;
        if (frame) {
          c.save();
          c.translate(
            ((j % 7) - 3) * u * 25 + Math.sin(u * 9 + j) * 8,
            -31 - (245 + (j % 4) * 27) * u * (1 - u) + u * u * 58,
          );
          c.rotate(j + u * 8);
          c.scale(0.24 + 0.76 * Math.abs(Math.sin(j + 12 * u)), 1);
          c.globalAlpha = Math.min(1, 4 * (1 - u));
          box(-3, -4, 6, 8, 1, [cream, "#7afafa", "#fa4080", "#ffc338"][j % 4]);
          c.restore();
          continue;
        }
        box(
          ((j % 7) - 3) * u * 31,
          -31 - 280 * u * (1 - u),
          4,
          6,
          1,
          [cream, "#7afafa", "#fa4080"][j % 3],
        );
      }
  } else if (k === "timer") {
    dot(0, 0, 31, body, 2);
    dot(0, 0, 27, gold, 1.6);
    dot(0, 0, 23, cream, 1.6);
    for (let i = 0; i < 12; i++) {
      c.rotate(Math.PI / 6);
      line(0, -21, 0, i % 3 ? -19 : -16, ink, 1.8);
    }
    stroke("M-13 -10Q-8 -16 0 -16", "#ebad42", 3);
    c.rotate(
      frame ? (frame.progress ?? 0) * Math.PI * 2 : (t * 0.04) / (p.delay ?? 1),
    );
    line(0, 4, 0, -16, "#c62733", 3);
    dot(0, 0, 4, light, 1.5);
  } else if (k === "plate") {
    box(-61, 1, 122, 9, 3, steel(1, 9), 2);
    c.translate(0, 6 * (frame?.level ?? Number(on)));
    box(-59, -10, 118, 12, 3, on ? light : body, 2);
    for (let i = -43; i <= 44; i += 9) line(i - 3, -1, i + 2, -8, ink, 3);
    for (const a of [-53, 53]) screw(a, -4, 3.2);
  } else if (k === "battery") {
    box(-10, -38, 20, 10, 3, metal, 2);
    box(-25, -31, 50, 69, 6, body, 2);
    box(-25, -10, 50, 39, 3, recess, 1.5);
    label("+", 0, -20, 19, ink);
    label("−", 0, 33, 17, cream);
    shape("M5 -7L-12 11H-3L-6 24L12 6H3Z", brass(-7, 31), 1.4);
    for (let j = 0; j < 5; j++)
      box(
        -21,
        18 - 5.5 * j,
        5,
        4,
        1,
        charge * 5 > j ? (charge <= 0.2 ? "#ff8d64" : "#68ffbf") : "#435566",
      );
  } else {
    shadow();
    box(1 - x, 1 - y, d.w - 2, d.h - 2, 8, body, 2);
    clear();
    if (k === "speaker") {
      for (const s of [-1, 1])
        for (const a of [-1, 1]) screw(s * 27, a * 26, 3);
      dot(0, 0, 28, metal, 2);
      dot(0, 0, 24, recess, 2);
      dot(
        0,
        0,
        19 + (on ? 2 * Math.sin(t * 0.08) : 0),
        shade(-20, 40, "#273048", "#7b93a6", "#19243c"),
        1.5,
      );
      dot(0, 0, 10, brass(-10, 20), 2);
      if (on)
        for (const s of [-1, 1])
          for (let i = -1; i <= 1; i++)
            line(s * 39, 10 * i, s * 48, 15 * i, cream, 2);
    } else if (k === "button" || k === "sensor") {
      const sensor = k === "sensor";
      for (const a of [8 - x, x - 8]) screw(a, 0, 3.5);
      dot(0, 0, 18, gold, 1.6);
      dot(0, 0, 15, recess, 1);
      if (sensor) {
        dot(
          0,
          0,
          13,
          stops(c.createRadialGradient(-6, -6, 0, 0, 0, 14), [
            cream,
            on ? light : color,
            recess,
          ]),
        );
        dot(-5, -6, 3, cream);
        stroke("M-20 -9Q-25 0 -20 9M20 -9Q25 0 20 9", "#e1fffc", 2);
        for (let j = -1; j <= 1; j++)
          line(j * 10, -22, j * 19, -36, "#aaffee99", 1.5);
      } else {
        const press = frame?.level ?? Number(on);
        c.translate(0, press * 3);
        dot(0, -2, 13 - 2 * press, on ? light : enamel(-15, 27), 1.5);
        stroke("M-7 -7L-5 -9L0 -10", cream, 1.8);
      }
    } else {
      const text: Record<string, string> = {
        relay: "Δt",
        latch: "SET",
        xor: "=1",
        counter: String(count),
        pulse: "1×",
        toggle: "T",
      };
      box(-33, -20, 66, 37, 7, brass(-20, 37), 1.5);
      box(-30, -17, 60, 31, 5, recess, 1.5);
      for (const s of [-1, 1]) {
        screw(36 * s, -2, 3);
        for (let i = 0; i < 3; i++)
          box(s * (12 + 5 * i) - 1.5, 19, 3, 3, 1, ink);
      }
      if (k === "counter") {
        for (let i = -1; i <= 1; i++)
          box(i * 16 - 7, -14, 14, 25, 2, "#36475e");
        if (frame) {
          c.save();
          const u = Math.min(
            1,
            ((frame.clock ?? 0) - (frame.edge ?? -100)) / 18,
          );
          c.beginPath();
          c.rect(-28, -15, 56, 27);
          c.clip();
          for (const offset of [0, 1]) {
            if (offset === 1 && (!count || u === 1)) continue;
            label(
              String(count - offset)
                .padStart(3, "0")
                .split("")
                .join(" "),
              0,
              -1 + 26 * ((1 - u) ** 2 - offset),
              17,
              on ? light : cream,
              50,
            );
          }
          c.restore();
        } else
          label(
            String(count).padStart(3, "0").split("").join(" "),
            0,
            -1,
            17,
            on ? light : cream,
            50,
          );
      } else
        label(text[k] ?? k.toUpperCase(), 0, -1, 18, on ? light : cream, 53);
      dot(0, 20, 4, light, 1.5);
    }
  }
}
import { anchor } from "./sockets.ts";
import { chainArt } from "./chain.ts";
import { ropePath } from "./precision.ts";
export function cables(
  c: C,
  ps: Part[],
  run?: Run,
  front = false,
  reduced = false,
) {
  c.save();
  ps.forEach((owner, i) =>
    owner.links?.forEach((link) => {
      const { type, to, length } = link;
      const crank =
        type === "rod" && (owner.kind === "motor" || ps[to]?.kind === "motor");
      if (front !== crank) return;
      const p = anchor(owner, link.from),
        q = ps[to] && anchor(ps[to], link.end);
      if (!q || run?.gone.has(i) || run?.gone.has(to)) return;
      if (fluidLink(type))
        return drawWaterLink(c, owner, ps[to], link, run, reduced);
      const points = run?.chains.links.has(link)
        ? run.chains.points(link, ps)
        : undefined;
      if (type === "chain") {
        chainArt(c, p, q, points);
        return;
      }
      const wire = type === "wire",
        signal = wire && !carriesPower(owner.kind),
        lit =
          wire &&
          (signal
            ? run?.circuit.active[i]
            : (run?.power.volts[i] ?? 0) >= 0.05),
        moving = signal ? lit : wire && run?.power.carriesCurrent(i, to);
      c.save();
      c.translate(p.x, p.y);
      if (type !== "rope") c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
      const len = Math.hypot(q.y - p.y, q.x - p.x);
      const taut =
        type === "rope" && run && length !== undefined && len + 1 >= length;
      const compressed =
        type === "coil" && run && length !== undefined && len < length * 0.95;
      c.beginPath();
      c.moveTo(0, 0);
      if (type === "drive" && link.belt) {
        const a = owner.w * 0.33,
          b = ps[to].w * 0.33 * (link.belt === "crossed" ? -1 : 1);
        c.moveTo(0, -a);
        c.lineTo(len, -b);
        c.moveTo(len, b);
        c.lineTo(0, a);
      } else if (type === "rope") {
        for (const v of points ?? ropePath(p, q, length))
          c.lineTo(v.x - p.x, v.y - p.y);
      } else if (wire) c.bezierCurveTo(len * 0.35, 40, len * 0.65, 40, len, 0);
      else if (type === "coil") {
        const width = compressed ? 10 : 7;
        for (let j = 1; j < 28; j++)
          c.lineTo((j * len) / 28, j % 2 ? -width : width);
        c.lineTo(len, 0);
      } else c.lineTo(len, 0);
      c.lineWidth = 7;
      c.strokeStyle = "#221828";
      c.stroke();
      c.lineWidth = taut ? 5 : 4;
      c.strokeStyle = wire
        ? signal
          ? lit
            ? "#8bffff"
            : "#27a4b3"
          : lit
            ? "#fff476"
            : "#d79237"
        : type === "rope"
          ? taut
            ? "#ffca57"
            : "#d99542"
          : type === "drive"
            ? "#ff6940"
            : compressed
              ? "#ffb35a"
              : "#a2b6d3";
      c.stroke();
      if (type === "drive") {
        const distance = link.belt ? (owner.w * 0.33 * Math.PI) / 180 : 0.25;
        beltMarks(c, reduced ? 0 : owner.a * distance);
      }
      if (crank) {
        for (const x of [0, len]) {
          c.beginPath();
          c.arc(x, 0, 6, 0, 7);
          c.fillStyle = "#ffca55";
          c.fill();
          c.lineWidth = 2;
          c.strokeStyle = "#442c1a";
          c.stroke();
          c.beginPath();
          c.arc(x, 0, 2, 0, 7);
          c.fillStyle = "#65361c";
          c.fill();
        }
      }
      if (wire || type === "rope") {
        c.setLineDash(signal ? [2, 5] : [4, 9]);
        c.lineWidth = 2;
        c.strokeStyle = lit ? "#fff" : "#fffa";
        c.lineDashOffset = moving && !reduced ? -run!.ticks * 0.5 : 0;
        c.stroke();
        if (moving && !signal && len > 65)
          current(
            c,
            len,
            run!.ticks - (run!.animation.get(i)?.poweredAt ?? 0),
            reduced,
          );
      }
      if (type === "rope" && taut && !points && len > 65 && len >= length) {
        c.setLineDash([]);
        c.save();
        c.rotate(Math.atan2(q.y - p.y, q.x - p.x));
        for (const sign of [-1, 1]) {
          c.beginPath();
          c.moveTo(len / 2 + sign * 9, -5);
          c.lineTo(len / 2 + sign * 16, 0);
          c.lineTo(len / 2 + sign * 9, 5);
          c.lineWidth = 4;
          c.strokeStyle = "#693923";
          c.stroke();
          c.lineWidth = 2;
          c.strokeStyle = "#fff4ac";
          c.stroke();
        }
        c.restore();
      }
      c.restore();
    }),
  );
  c.restore();
}
