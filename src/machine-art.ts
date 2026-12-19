import type { PartFrame } from "./part-animation.ts";
import { defs, type Part } from "./registry.ts";
import { windTurbineArt } from "./wind-art.ts";
import { palette } from "./palette.ts";
export function machineArt(
  c: CanvasRenderingContext2D,
  p: Part,
  t: number,
  on: boolean,
  frame?: PartFrame,
) {
  const k = p.kind,
    d = defs[k],
    color = p.color ?? d.color;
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
  const x = d.w / 2,
    y = d.h / 2;
  c.scale(p.w / d.w, p.h / d.h);
  if (k === "windturbine") return windTurbineArt(c, color, on, frame);
  const metal = steel(-y, d.h),
    gold = brass(-y, d.h),
    body = enamel(-y, d.h);
  if (
    k === "pivot" ||
    k === "swing" ||
    k === "rotor" ||
    k === "lift" ||
    k === "gate"
  ) {
    if (k === "gate") {
      const u = frame?.level ?? Number(on);
      c.globalAlpha *= 1 - 0.7 * u;
      c.translate(-x, 0);
      c.scale(1 - 0.84 * u, 1);
      c.translate(x, 0);
    }
    shadow();
    box(1 - x, 1 - y, d.w - 2, d.h - 2, 4, body, 2);
    clear();
    if (k === "gate") {
      for (let u = -49; u < 60; u += 16) line(u, -7, u, 7, "#7f3828", 1.5);
      box(-71, -8, 18, 16, 2, metal, 1.5);
      box(54, -6, 17, 12, 2, brass(-6, 12), 1);
      screw(-62, 0, 5);
      box(59, -2, 11, 4, 2, ink);
    } else if (k === "lift") {
      box(-68, -11, 136, 5, 1, steel(-11, 6), 1);
      for (const s of [-1, 1]) {
        for (let i = 0; i < 5; i++)
          line(s * (19 + 8 * i), 7, s * (24 + 8 * i), -4, recess, 4);
        box(s * 62 - 5, -6, 10, 17, 2, gold, 1.5);
        screw(s * 62, 2, 3.4);
      }
      box(-14, -10, 28, 21, 4, recess, 1.5);
      if (frame) {
        c.save();
        c.beginPath();
        c.rect(-13, -9, 26, 18);
        c.clip();
        const phase =
          (p.y * Math.cos((p.a * Math.PI) / 180) -
            p.x * Math.sin((p.a * Math.PI) / 180)) %
          20;
        for (let i = -1; i <= 1; i++) {
          c.save();
          c.translate(0, phase + i * 20);
          shape("M-8 1L0 -7L8 1H3V8H-3V1Z", cream);
          c.restore();
        }
        c.restore();
      } else shape("M-8 1L0 -7L8 1H3V8H-3V1Z", cream);
    } else {
      for (const s of [-1, 1]) {
        const a = s * (x - 10);
        box(a - 8, 1 - y, 16, d.h - 2, 3, k === "rotor" ? metal : gold, 1.6);
        screw(a, 0, 4);
        if (k === "rotor") {
          c.save();
          c.scale(s, s);
          stroke("M19 0H64L56 -6M64 0L56 6", ink, 3);
          c.restore();
        } else {
          line(s * 18, -3, s * (x - 22), -3, "#fff0a1", 1.7);
          line(s * 18, 3, s * (x - 22), 3, "#7f301f", 1.4);
        }
      }
      if (frame)
        c.rotate(
          ((-(p.a - frame.mount) * Math.PI) / 180) *
            (p.mirror ? -1 : 1) *
            (p.flip ? -1 : 1),
        );
      if (k === "pivot") shape("M0 -7L-20 18H20Z", metal, 2);
      dot(0, 0, k === "rotor" ? 15 : 12, metal, 2);
      dot(0, 0, 9, recess);
      screw(0, 0, 6);
    }
  } else if (k === "magnet") {
    shape(
      "M-37 -17H-15V-5Q-15 5 0 5T15 -5V-17H37V-1Q37 19 0 19T-37 -1Z",
      body,
      2,
    );
    stroke("M-30 -1Q-28 11 -9 12", "#ffcd9b", 2);
    for (const s of [-1, 1]) {
      box(s * 26 - 11, -19, 22, 16, 2, steel(-19, 18), 1.8);
      label(s < 0 ? "+" : "−", 26 * s, -10, 17, ink);
    }
  } else if (k === "piston") {
    box(
      -10,
      -40,
      20,
      48,
      3,
      stops(c.createLinearGradient(-10, 0, 10, 0), [
        "#364364",
        cream,
        "#8298b9",
        "#344964",
      ]),
      2,
    );
    box(-20, -44, 40, 11, 3, steel(-44, 11), 2);
    box(-17, -5, 34, 46, 5, enamel(-5, 46), 2);
    for (const a of [-8, 31]) box(-20, a, 40, 12, 3, brass(a, 12), 2);
    for (let i = 0; i < 3; i++) box(-10, 9 + i * 7, 20, 3, 1, recess);
  } else if (k === "claw") {
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      stroke("M4 -18L33 1", ink, 12);
      stroke("M4 -18L33 1", gold, 8);
      c.translate(33, 1);
      c.rotate(0.4 * (frame?.level ?? Number(on)));
      shape("M-5 -2Q-1 17 -16 25L-10 30Q6 22 6 0Z", metal, 2);
      screw(0, 0, 5);
      c.restore();
    }
    box(-23, -32, 46, 23, 6, body, 2);
    box(-16, -26, 32, 11, 4, recess, 1);
    screw(0, -21, 5);
  } else if (k === "bin") {
    box(-63, -38, 126, 76, 5, "#ffb64925");
    for (let i = -115; i < 116; i += 16) {
      const u = Math.max(-58, i - 37),
        v = Math.min(58, i + 37);
      if (u < v)
        for (const s of [-1, 1])
          line(u, s * (u - i), v, s * (v - i), "#ffdc90c9", 2);
    }
    for (const s of [-1, 1]) {
      box(s * 58 - 6, -41, 12, 80, 4, metal, 1.8);
      screw(s * 58, -33, 4);
    }
    box(-64, 30, 128, 11, 4, brass(30, 11), 2);
  } else {
    c.scale(x / 50, x / 50);
    const rim = steel(-48, 96),
      bronze = brass(-46, 92);
    shadow();
    dot(0, 0, 48.5, k === "bell" ? bronze : rim, 3);
    clear();
    dot(0, 0, 42, enamel(-42, 84), 2);
    if (k === "bell") {
      dot(0, 0, 39, on ? "#fff7ae" : recess, 2);
      const age = frame?.age ?? 1000;
      const decay = age < 96 ? Math.exp(-age / 28) : 0;
      c.save();
      c.translate(0, -24);
      c.rotate(decay * 0.32 * Math.sin(age * 0.38));
      c.translate(0, 24);
      dot(0, -24, 7, bronze, 2);
      const clapper = -decay * 13 * Math.sin(age * 0.38 + 0.7);
      dot(clapper, 22 - clapper * clapper * 0.024, 7, bronze, 2);
      shape(
        "M-29 14C-15 4 -27 -22 0 -22C27 -22 15 4 29 14Z",
        stops(c.createLinearGradient(-24, 0, 24, 0), [
          "#b65816",
          "#fff8be",
          "#ffc733",
          "#ba5117",
          "#ffe08b",
        ]),
        2,
      );
      box(-30, 12, 60, 8, 4, brass(12, 8), 2);
      stroke("M-14 -7Q-13 -14 -6 -16", cream, 3);
      c.restore();
      if (decay) {
        for (const delay of [0, 14, 28]) {
          const u = (age - delay) / 48;
          if (u < 0 || u > 1) continue;
          c.save();
          c.globalAlpha *= (1 - u) ** 2;
          c.strokeStyle = "#ffdb78";
          c.lineWidth = 4 - 2 * u;
          for (const a of [0, Math.PI]) {
            c.beginPath();
            c.arc(0, 0, 53 + 35 * u, a - 0.52, a + 0.52);
            c.stroke();
          }
          c.restore();
        }
      }
      if (on && !frame)
        for (const s of [-1, 1])
          for (let j = -1; j <= 1; j++)
            line(53 * s, j * 11, 65 * s, j * 17, cream, 3);
    } else if (k === "winch" || k === "pulley") {
      dot(0, 0, 37, recess, 2);
      if (k === "winch") {
        dot(0, 0, 34, bronze, 1.7);
        const core = 9 + (p.spool ?? 40) * 0.2;
        dot(0, 0, core, metal, 1.5);
        c.rotate((frame?.travel ?? 0) * (!!p.mirror !== !!p.flip ? -1 : 1));
        const wraps = Math.max(
          0.35,
          Math.min(
            (33 - core) / 3,
            2 + (frame?.wound ?? 0) / (Math.PI * (p.spool ?? 40)),
          ),
        );
        c.beginPath();
        for (let j = 0; j <= Math.ceil(wraps * 40); j++) {
          const turn = Math.min(wraps, j / 40),
            r = core + 3 * turn,
            a = -2 * Math.PI * turn;
          c.lineTo(r * Math.cos(a), r * Math.sin(a));
        }
        c.lineWidth = 3.6;
        c.strokeStyle = ink;
        c.stroke();
        c.lineWidth = 2.3;
        c.strokeStyle = "#ffbe62";
        c.stroke();
        c.setLineDash([2, 4]);
        c.lineWidth = 1.25;
        c.strokeStyle = cream;
        c.stroke();
        c.setLineDash([]);
        box(-5, -37, 10, 40, 3, rim, 2);
        screw(0, -33, 6);
      } else {
        c.rotate((frame?.travel ?? 0) / (p.w * 0.3));
        dot(0, 0, 30, bronze, 2);
        for (let i = 0; i < 5; i++) {
          c.rotate(Math.PI * 0.4);
          dot(0, -21, 5, recess, 1);
        }
      }
      dot(0, 0, 14, rim, 2);
      screw(0, 0, 8);
    } else if (k === "bumper") {
      dot(0, 0, 38, recess, 2);
      for (let j = 0; j < 12; j++) {
        c.rotate(Math.PI / 6);
        box(-4, -36, 8, 9, 2, on ? cream : bronze, 1);
      }
      dot(0, 0, 28, on ? cream : body, 2);
      shape(
        "M0 -20L5 -7L19 -6L9 3L12 17L0 10L-12 17L-9 3L-19 -6L-5 -7Z",
        bronze,
        1.8,
      );
    } else if (k === "windmill") {
      dot(0, 0, 40, recess, 2);
      for (let i = 0; i < 4; i++) {
        c.rotate(Math.PI / 2);
        shape("M0 0L-22 -32Q-4 -46 16 -39L5 0Z", i % 2 ? cream : body, 2);
        shape("M0 0L-5 -36L15 -39Z", "#7038385e", 1);
        line(0, 0, -5, -34, "#ffbb41", 2);
      }
      screw(0, 0, 8);
    } else {
      const heavy = k === "flywheel",
        n = heavy ? 6 : 8;
      dot(0, 0, heavy ? 32 : 37, recess, 2);
      for (let i = 0; i < n; i++) {
        c.rotate((2 * Math.PI) / n);
        shape("M-4 -37H4L7 -9H-7Z", heavy ? rim : bronze, 1.3);
        screw(0, -40, 3.4);
        if (heavy) box(-3, -29, 6, 13, 2, ink);
      }
      dot(0, 0, 16, bronze, 2);
      dot(0, 0, 11, recess, 2);
      screw(0, 0, 7);
    }
  }
}
