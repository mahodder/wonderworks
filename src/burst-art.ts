import type { Part } from "./registry.ts";

// Local bursts replace generic confetti where the toy itself disappears.
export function burstArt(c: CanvasRenderingContext2D, p: Part, age: number) {
  const k = p.kind,
    burst = k === "dynamite" || k === "tnt",
    glass = k === "glass",
    soap = k === "bubble",
    latex = k === "balloon";
  const crate = k === "crate";
  if (!crate && !burst && !glass && !soap && !latex) return false;
  const v = age / (burst ? 80 : glass ? 62 : 44);
  if (v >= 1) return true;
  c.save();
  c.translate(p.x, p.y);
  if (!glass && !crate) {
    c.globalAlpha = (1 - v) ** 2;
    c.lineWidth = burst ? 5 : 2.5;
    c.strokeStyle = burst ? "#ffb352" : "#fff8cb";
    c.beginPath();
    c.arc(0, 0, p.w * (0.47 + (1 - (1 - v) ** 3) * (burst ? 1.1 : 0.58)), 0, 7);
    c.stroke();
  }
  if (burst || crate) {
    // Smoke rises as the faster pressure ring and embers move outwards.
    const radius = burst ? 98 : p.w * 0.56;
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4,
        d = (0.36 + 0.056 * i) * radius * Math.sqrt(v);
      const x = Math.cos(a) * d,
        y = Math.sin(a) * d - 64 * v * v;
      const size = (burst ? 17 : 8) * (1 + v) * (0.7 + (i % 4) * 0.14);
      c.globalAlpha = (burst ? 0.88 : 0.55) * (1 - v) ** 1.4;
      const g = c.createRadialGradient(
        x - size * 0.3,
        y - size * 0.4,
        0,
        x,
        y,
        size,
      );
      g.addColorStop(0, crate ? "#fff2c4" : "#f5e9de");
      g.addColorStop(0.75, crate ? "#db954b" : "#95a3bd");
      g.addColorStop(1, crate ? "#ae6d38" : "#58617d");
      c.fillStyle = g;
      c.beginPath();
      c.arc(x, y, size, 0, 7);
      c.fill();
    }
    if (burst && v < 0.62) {
      const u = v / 0.62;
      c.globalAlpha = (1 - u) ** 1.2;
      c.lineWidth = 3.8 * (1 - u);
      c.strokeStyle = "#fff0b5";
      for (let i = 0; i < 9; i++) {
        const a = (i * Math.PI * 2) / 9;
        c.beginPath();
        c.arc(0, 0, 25 + 125 * (1 - (1 - u) ** 3), a, a + 0.55);
        c.stroke();
      }
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        for (let i = 0; i < 32; i++) {
          const a = (i * Math.PI) / 16;
          const d =
            (1 - j * 0.25) *
            (i % 2 ? 32 : 60 + 18 * Math.sin(i * 23)) *
            (0.58 + Math.sin(u * Math.PI) * 0.69);
          c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
        }
        c.closePath();
        c.fillStyle = ["#fa5926", "#ffb522", "#fffecd"][j];
        c.fill();
      }
    }
  }
  for (let i = 0; i < 18; i++) {
    c.save();
    const a = i * 2.4,
      r =
        p.w * 0.46 +
        (burst
          ? (66 + (i % 6) * 13) * (1 - (1 - v) ** 3)
          : (34 + (i % 6) * 8) * v),
      dx = glass ? p.w * (i / 17 - 0.5) : 0;
    const x = glass
      ? dx * Math.cos((p.a * Math.PI) / 180) + Math.cos(a) * 29 * v
      : Math.cos(a) * r;
    const y = glass
      ? dx * Math.sin((p.a * Math.PI) / 180) + Math.sin(a) * 40 * v
      : Math.sin(a) * r;
    c.translate(x, y + (soap ? -16 : burst ? 56 : 86) * v * v);
    if (burst) {
      c.globalAlpha = (1 - v) ** 2;
      c.lineWidth = 2.6;
      c.strokeStyle = "#ffbf49";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-Math.cos(a) * 22, -Math.sin(a) * 22);
      c.stroke();
    }
    c.rotate(a + v * (i % 2 ? 5 : -7));
    c.globalAlpha = 1 - v * v;
    c.fillStyle = crate
      ? i % 2
        ? "#ae5e29"
        : "#ffda8a"
      : glass || soap
        ? i % 2
          ? "#a1f3ff"
          : "#eaffff"
        : i % 2
          ? "#ffec97"
          : latex
            ? (p.color ?? "#ff5985")
            : "#ff7745";
    c.beginPath();
    if (soap) c.ellipse(0, 0, 1 + (i % 3), 1.5 + (i % 3), 0, 0, 7);
    else if (latex) {
      c.moveTo(-3, -4);
      c.quadraticCurveTo(5, -3, 2, 7);
      c.lineTo(-1, 6);
      c.quadraticCurveTo(1, -2, -4, -1);
    } else {
      c.moveTo(-3, -4);
      c.lineTo(3, -2);
      c.lineTo(0, burst ? 13 : 7);
    }
    c.fill();
    if (glass || crate) {
      c.lineWidth = 1;
      c.strokeStyle = glass ? "#ffffff" : "#854020";
      c.stroke();
    }
    c.restore();
  }
  c.restore();
  return true;
}
