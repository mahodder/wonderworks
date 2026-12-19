import { defs, type Part } from "./registry.ts";
import type { Pose } from "./living.ts";
type C = CanvasRenderingContext2D;
const ink = "#321e30",
  ivory = "#fff2cb",
  pink = "#ff96a0";
export function animal(c: C, p: Part, t: number, on: boolean, a?: Pose) {
  const col = p.color ?? defs[p.kind].color;
  const phase = t * 0.065,
    wave = Math.sin(phase),
    blink = t % 275 > 266;
  const stride = a?.stride ?? 0;
  const step = Math.sin(stride);
  const clock = Math.abs(t) / 0.65;
  const interest = a?.interest ?? 0;
  const pulse = (start: number | undefined, length: number) => {
    const u = (clock - (start ?? -1000)) / length;
    return u >= 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
  };
  const turn = pulse(a?.turn, 38);
  const splash = pulse(a?.entered, 50);
  c.lineJoin = c.lineCap = "round";
  c.scale(p.w / 120, p.h / (p.kind === "duck" ? 104 : 84));
  if (a?.facing === -1 && p.kind !== "duck") c.scale(-1, 1);
  function enamel(y: number, h: number, color = col) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    for (const [i, v] of [ivory, color, color, "#9c4951"].entries())
      g.addColorStop([0, 0.24, 0.68, 1][i], v);
    return g;
  }
  function paint(fill: string | CanvasGradient, w = 3) {
    c.fillStyle = fill;
    c.fill();
    if (w) {
      c.strokeStyle = ink;
      c.lineWidth = w;
      c.stroke();
    }
  }
  function oval(
    x: number,
    y: number,
    r: number,
    h: number,
    v: string | CanvasGradient,
    w = 3,
    ang = 0,
  ) {
    c.beginPath();
    c.ellipse(x, y, r, h, ang, 0, 7);
    paint(v, w);
  }
  function shape(s: string, v: string | CanvasGradient, w = 3) {
    const path = new Path2D(s);
    c.fillStyle = v;
    c.fill(path);
    if (w) {
      c.strokeStyle = ink;
      c.lineWidth = w;
      c.stroke(path);
    }
  }
  function line(s: string, v = ink, w = 3) {
    c.strokeStyle = v;
    c.lineWidth = w;
    c.stroke(new Path2D(s));
  }
  function eye(x: number, y: number, r: number, closed = blink) {
    if (closed) {
      line("M" + (x - r) + " " + y + "q" + r + " 6 " + 2 * r + " 0", ink, 3);
      return;
    }
    oval(x, y, r, r * 1.14, ink, 0);
    oval(x + r * 0.25, y - r * 0.44, r * 0.4, r * 0.42, "white", 0);
    oval(x - r * 0.4, y + r * 0.44, r * 0.17, r * 0.17, "#a3ebed", 0);
  }
  if (p.kind === "cat") {
    const age = Math.abs(clock) - (a?.wake ?? -1000);
    const seconds = Math.abs(clock) / 120 + (a?.offset ?? 0);
    const listening = (a?.listenUntil ?? 0) > clock;
    const bat = pulse(a?.lastBat, 38);
    const beat = listening ? Math.sin(phase * 1.9) : 0;
    if (listening) {
      c.save();
      const u = (clock % 74) / 74;
      c.translate(-9 + Math.sin(u * 6) * 6, -40 - u * 22);
      c.globalAlpha *= Math.sin(Math.PI * u);
      oval(0, 0, 5, 3.5, "#fff080", 1.7, -0.4);
      line("M4 0v-13l7 3", ink, 5);
      line("M4 0v-13l7 3", "#fff080", 2.7);
      c.restore();
    }
    const breathing = on ? 0 : Math.sin(seconds * 2.7);
    const alert = on && age < 36 ? Math.sin((Math.PI * age) / 36) : 0;
    const twitch =
      Math.pow(Math.max(0, Math.sin(seconds * 2.5)), 12) *
      Math.sin(seconds * 28);
    const strideLift = on ? Math.abs(step) * 4 : 0;
    const startled = on && age < 38;
    const stretch =
      on && age >= 38 && age < 124 ? Math.sin(((age - 38) * Math.PI) / 86) : 0;
    const coat = enamel(-25, 65);
    const tipX =
      -43 +
      interest * 7 * Math.sin(phase * 3) +
      7 * Math.sin(seconds * 3.8) +
      alert * 8;
    const tipY = on
      ? -21 + 6 * step - 12 * alert
      : -12 + 8 * Math.sin(seconds * 2.7 - 0.8);
    const tail = "M-25 19 C-59 33 -64 " + (tipY - 8) + " " + tipX + " " + tipY;
    line(tail, ink, 16);
    line(tail, col, 10);
    line("M" + tipX + " " + tipY + "l-5 1", ivory, 9);
    c.save();
    c.translate(0, 35 - strideLift - alert * 4);
    c.scale(
      1 - 0.055 * breathing + 0.085 * stretch,
      1 + 0.098 * breathing - 0.17 * stretch + alert * 0.12,
    );
    c.translate(0, -35);
    oval(-14, 12, 32, 24, coat);
    shape("M-41 19Q-31 34 -5 21L5 29Q-30 46 -41 19", ivory, 0);
    line("M-38 4Q-34 0 -30 0", "#ffdb92", 3);
    for (let x = -28; x < 0; x += 10) line("M" + x + " -7l4 11", "#aa452c", 4);
    c.restore();
    for (const side of [-1, 1]) {
      const dx = on ? step * side * 9 : 0;
      oval(-25 + dx, 34 - Math.max(0, dx * 0.65), 10, 6, ivory, 2);
      oval(
        12 - dx + stretch * 21 + (side === 1 ? bat * 28 : 0),
        34 - Math.max(0, -dx * 0.65) - (side === 1 ? bat * 17 : 0),
        11,
        6,
        ivory,
        2,
      );
    }
    c.save();
    c.translate(
      on ? 24 + stretch * 5 : 16,
      (on ? -2 : 9) + stretch * 11 - strideLift - 3 * breathing - 8 * alert,
    );
    c.rotate(
      on ? -0.05 + 0.15 * stretch - 0.12 * alert : 0.16 + breathing * 0.045,
    );
    c.rotate(beat * 0.17 + interest * 0.1 - bat * 0.2);
    c.scale(1 - alert * 0.07, 1 + alert * 0.12);
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      c.translate(17, -14);
      c.rotate(
        (s === 1 ? 0.37 : -0.19) * twitch +
          beat * s * 0.21 +
          0.26 * stretch -
          0.18 * alert,
      );
      c.translate(-17, 14);
      shape("M5 -16 Q22 -37 26 -31 L29 -1Z", coat);
      shape("M13 -15 L23 -26 L25 -8Z", pink, 0);
      c.restore();
    }
    oval(0, 0, 31, 25, enamel(-25, 55));
    shape(
      "M-27 4Q-15 7 -7 1L0 -12L7 1Q15 7 27 4Q16 24 0 24T-27 4",
      "#ffdc9f",
      0,
    );
    line("M-10 -21l3 8 M0 -23v10 M10 -21l-3 8", "#a84228", 4);
    line("M-28 -6l6 3M28 -6l-6 3", "#ac4934", 3);
    for (const s of [-1, 1]) {
      oval(18 * s, 7, 7, 4, pink, 0);
      eye(
        13 * s + interest * 2,
        -2 + 4 * (a?.lookY ?? 0),
        startled ? 8 : 5.8,
        !on || (!startled && (blink || stretch > 0.85)),
      );
      oval(5 * s, 10, 8, 6, ivory, 0);
      line(
        "M" +
          17 * s +
          " 10l" +
          16 * s +
          " -2 M" +
          17 * s +
          " 13l" +
          14 * s +
          " 4",
        ivory,
        1.8,
      );
    }
    if (bat > 0.15) line("M-6 11Q0 22 7 11", ink, 3);
    else if (startled) oval(0, 14, 4, 5, ink, 0);
    else line("M-8 11Q-5 15 0 10Q5 15 8 11", ink, 2);
    shape("M-4 6Q0 4 4 6L0 10Z", pink, 1.5);
    c.restore();
    if (!on) {
      c.save();
      const drift = (seconds * 0.62) % 1;
      c.translate(-29 + 4 * drift, -19 - 12 * drift);
      c.globalAlpha *= 0.52 + 0.48 * Math.sin(drift * Math.PI);
      c.scale(0.85 + 0.22 * drift, 0.85 + 0.22 * drift);
      line("M0 0h10L0 11h11 M14 -14h14L14 1h15", ivory, 4);
      c.restore();
    } else if (startled) line("M-8 -22l-5 -13 M-16 -16l-10 -6", "#ffe650", 4);
  } else if (p.kind === "mouse") {
    const sniff = Math.sin(phase * 5) * interest;
    if (interest > 0.52) {
      c.save();
      c.globalAlpha *= (interest - 0.52) / 0.48;
      c.translate(28, -42 + wave * 4);
      shape("M0 10C-24 -4 -7 -15 0 -6C8 -15 23 -4 0 10", "#ff6389", 2);
      line("M-8 -3q0 -3 3 -3", ivory, 2);
      c.restore();
    }
    const tail =
      "M-15 20 C-45 38 -60 " + (-22 + wave * 12) + " -47 " + (-12 + wave * 9);
    line(tail, ink, 8);
    line(tail, pink, 4);
    for (const s of [-1, 1])
      oval(
        s * 16 + step * s * 8,
        35 - Math.max(0, s * step * 5),
        10,
        5,
        pink,
        2,
      );
    c.translate(0, -Math.abs(step) * 3);
    oval(-4, 12, 31, 22, enamel(-10, 45));
    oval(-11, 19, 20, 12, ivory, 0);
    line("M-24 12Q-19 21 -12 18M-14 18l2 -4", ink, 2);
    oval(-11, 17, 6, 4, pink, 1.6);
    if (a) {
      c.translate(8, 10);
      c.rotate(
        0.09 * Math.sin(phase * 1.2) +
          0.06 * step -
          0.18 * interest +
          0.09 * sniff +
          0.24 * (a.lookY ?? 0),
      );
      c.translate(-8, -10);
    }
    oval(26, -16, 14, 16, enamel(-35, 33));
    shape(
      "M-2 18Q-6 -20 22 -18 Q36 -17 53 11 Q54 29 23 30Q2 31 -2 18",
      enamel(-18, 48),
    );
    c.save();
    c.translate(0, -14);
    c.rotate(Math.sin(phase * 2) * 0.17 + sniff * 0.25 - turn * 0.34);
    oval(0, -3, 20, 21, enamel(-24, 42));
    oval(1, -2, 13, 14, enamel(-14, 29, pink), 2);
    line("M-7 2Q-10 -7 -2 -9M-14 -14Q-9 -21 -3 -20", ivory, 2.7);
    c.restore();
    oval(31, 20, 15, 8, ivory, 0);
    oval(15, 10, 6, 3, pink, 0);
    eye(27 + interest * 2, 1, 6 + interest * 1.5);
    line("M29 21Q35 24 39 19", ink, 2);
    if (a) c.translate(Math.sin(phase * 6) * 2, Math.cos(phase * 6) * 2);
    oval(51 + sniff * 3, 11, 7 + interest, 6, pink);
    line("M36 13l20 -9 M38 17l20 4", ivory, 1.8);
  } else if (p.kind === "fish") {
    const swim = a?.wet
      ? Math.sin(phase * 2.8) * (1 + turn * 0.6)
      : wave * 0.24;
    const puff = a?.wet
      ? Math.max(splash, turn, Math.max(0, Math.cos(phase * 1.16)) ** 5)
      : 0;
    c.rotate(-0.15 * puff);
    c.scale(1 - 0.08 * turn, 1 + 0.1 * turn);
    c.save();
    c.translate(-24, 0);
    c.rotate(swim * 0.34);
    c.scale(1 - 0.18 * Math.abs(swim), 1);
    shape(
      "M0 0 Q-32 -44 -31 -22 Q-26 0 -32 23 Q-33 38 0 0Z",
      enamel(-26, 55, "#fcac28"),
    );
    line("M-8 0L-27 -13 M-9 4L-27 15", "#b83b20", 2);
    c.restore();
    if (a?.wet) {
      c.translate(-15, 0);
      c.rotate(0.105 * Math.sin(phase * 2.8 - 1.2));
      c.translate(15, 0);
    }
    shape("M-17 -14Q-20 -47 11 -34 L29 -16Z", enamel(-38, 28));
    oval(12, 1, 43, 28, enamel(-28, 57));
    line("M-11 -19Q-22 0 -11 21 M14 -25Q4 -3 14 26", ivory, 6);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 2; i++)
        line(
          "M" + (-9 + i * 8 + (j % 2) * 3) + " " + (-15 + j * 6) + "q3 6 7 0",
          "#ffec8c",
          1.8,
        );
    line("M-10 -28l-3 -6M-3 -30l1 -5M0 22Q9 26 22 21", "#ffd38a", 2.6);
    oval(-1, 8, 14, 7, enamel(0, 19, "#ffb136"), 2, swim * 0.45);
    line("M-7 8Q-2 11 6 8", "#b95217", 1.7);
    oval(33, -5, 11, 12, ivory, 2);
    eye(36 - turn * 5, -5 - puff * 2, 7 + turn);
    if (puff > 0.38) oval(43, 11, 3 + puff * 2, 2 + 5 * puff, ink, 1);
    else line("M33 11Q40 17 47 9");
    if (a?.wet) oval(23, 8, 6 + puff * 3, 4, "#ff9382", 0);
    if (a?.wet)
      for (let i = 0; i < 3; i++) {
        const u = (Math.abs(t) * 0.012 + i / 3) % 1;
        c.globalAlpha = 0.85 * (1 - u);
        oval(
          53 + 6 * Math.sin(6 * u),
          5 - 71 * u,
          3 + 4 * u,
          3 + 4 * u,
          "#90dfff88",
          0,
        );
        c.strokeStyle = "#c0faff";
        c.lineWidth = 1.5;
        c.stroke();
        oval(52 + 6 * Math.sin(6 * u), 4 - 71 * u, 1.2, 1.2, "white", 0);
      }
  } else {
    const call = pulse(a?.call, 36);
    if (call > 0) {
      c.save();
      c.globalAlpha *= call;
      c.translate(60, -10);
      for (let j = -1; j <= 1; j++) {
        c.save();
        c.rotate(j * 0.56);
        c.beginPath();
        c.moveTo(4, 0);
        c.lineTo(8 + 10 * call, 0);
        c.strokeStyle = "#ffab29";
        c.lineWidth = 6;
        c.stroke();
        c.strokeStyle = ivory;
        c.lineWidth = 3;
        c.stroke();
        c.restore();
      }
      c.restore();
    }
    const quack = clock - (a?.call ?? -1000) < 36;
    c.translate(0, wave * (a?.wet ? 3 : 1));
    c.rotate(wave * 0.048);
    shape(
      "M-44 9Q-57 2 -55 -9 Q-40 2 -22 -1 Q21 -14 37 12Q46 45 0 46 Q-51 49 -53 4Z",
      enamel(-9, 59),
    );
    c.save();
    if (a) {
      c.translate(-9, 15);
      c.rotate(wave * 0.22 - call * 0.65 + splash * 0.36 * Math.sin(phase * 5));
      c.translate(9, -15);
    }
    shape(
      "M-40 10Q-30 23 -10 10 Q13 7 6 22Q-13 45 -40 10Z",
      enamel(8, 32, "#ffab11"),
      2,
    );
    line("M-28 19Q-18 25 -10 19M-17 26Q-9 30 -4 24", "#fff19d", 2.5);
    c.restore();
    line("M-36 30Q-14 45 11 37", "#d6771c", 2);
    if (a) c.translate(0, 2 * wave - (quack ? 5 : 0));
    c.rotate(-call * 0.17 + splash * 0.09);
    oval(10, -14, 31, 31, enamel(-45, 64));
    shape("M-7 -39Q-16 -56 4 -42 Q0 -55 17 -43L22 -38", col, 2);
    oval(42, quack ? 5 : -2, 15, 6, "#ed6331", 2);
    shape("M28 -11Q35 -7 53 -11 Q64 -8 53 -1 Q38 6 28 -3Z", "#ff8b19");
    line("M33 -8Q38 -6 49 -8", ivory, 1.8);
    oval(42, -6, 2, 1, ink, 0);
    if (call > 0.5) line("M6 -16Q15 -31 24 -16", ink, 4);
    else eye(15, -18, 9);
    oval(7, -6, 7, 4, "#ffa557", 0);
    line("M-11 -23Q-9 -32 -2 -33", ivory, 4);
  }
}
