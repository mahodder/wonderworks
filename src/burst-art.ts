import type { Part } from "./registry.ts";

// Local bursts replace generic confetti where the toy itself disappears.
export function burstArt(c: CanvasRenderingContext2D, p: Part, age: number) {
  const k = p.kind,
    burst = k === "dynamite" || k === "tnt",
    glass = k === "glass",
    soap = k === "bubble",
    latex = k === "balloon";
  if (!burst && !glass && !soap && !latex) return false;
  const v = age / (burst ? 80 : glass ? 62 : 44);
  if (v >= 1) return true;
  c.save();
  c.translate(p.x, p.y);
  if (!glass) {
    c.globalAlpha = (1 - v) ** 2;
    c.lineWidth = burst ? 5 : 2.5;
    c.strokeStyle = burst ? "#ffb352" : "#fff8cb";
    c.beginPath();
    c.arc(0, 0, p.w * (0.47 + (1 - (1 - v) ** 3) * (burst ? 1.1 : 0.58)), 0, 7);
    c.stroke();
  }
  if (burst) {
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4,
        d = (40 + i * 3) * Math.sqrt(v);
      c.globalAlpha = 0.73 * (1 - v);
      c.fillStyle =
        v < 0.23
          ? i % 2
            ? "#ffb540"
            : "#fff7be"
          : i % 2
            ? "#d8e2e8"
            : "#98a7c0";
      c.beginPath();
      c.arc(Math.cos(a) * d, Math.sin(a) * d - 48 * v * v, 10 + v * 16, 0, 7);
      c.fill();
    }
  }
  for (let i = 0; i < 18; i++) {
    c.save();
    const a = i * 2.4,
      r = p.w * 0.46 + (34 + (i % 6) * 8) * v,
      dx = glass ? p.w * (i / 17 - 0.5) : 0;
    const x = glass
      ? dx * Math.cos((p.a * Math.PI) / 180) + Math.cos(a) * 29 * v
      : Math.cos(a) * r;
    const y = glass
      ? dx * Math.sin((p.a * Math.PI) / 180) + Math.sin(a) * 40 * v
      : Math.sin(a) * r;
    c.translate(x, y + (soap ? -16 : burst ? 56 : 86) * v * v);
    c.rotate(a + v * (i % 2 ? 5 : -7));
    c.globalAlpha = 1 - v * v;
    c.fillStyle =
      glass || soap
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
    c.restore();
  }
  c.restore();
  return true;
}
