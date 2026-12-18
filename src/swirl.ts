import { defs, type Part } from "./registry.ts";
type C = CanvasRenderingContext2D;
export function swirl(c: C, p: Part, t: number, on: boolean, flash: number) {
  const col = p.color ?? defs.blackhole.color;
  c.scale(p.w / 100, p.h / 100);
  if (!on) c.globalAlpha *= 0.52;
  const fog = c.createRadialGradient(0, 0, 16, 0, 0, 53);
  fog.addColorStop(0, "#070323");
  fog.addColorStop(0.46, "#28174a");
  fog.addColorStop(0.68, col + "ac");
  fog.addColorStop(1, col + "00");
  c.fillStyle = fog;
  c.fillRect(-53, -53, 106, 106);
  c.save();
  c.rotate(on ? t * 0.026 : 0);
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.fillStyle = [col, "#ffe196", "#ff73ba", "#9fcfff", col, "#ffc278"][i];
    c.fill(new Path2D("M-3 -23 C20 -34 49 -16 47 11 Q43 -17 12 -22Z"));
    c.beginPath();
    c.arc(24, 37, 1.8, 0, 7);
    c.fill();
  }
  c.restore();
  c.save();
  c.rotate(-0.34);
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.ellipse(0, 0, 44 + i * 4, 10 + i * 3, 0, Math.PI, Math.PI * 2);
    c.strokeStyle = ["#ffad32", "#fff8af", "#f887cf"][i];
    c.lineWidth = 2.4 - i * 0.5;
    c.stroke();
  }
  c.restore();
  const halo = c.createRadialGradient(0, 0, 18, 0, 0, 36 + flash * 10);
  halo.addColorStop(0, "#ff924a");
  halo.addColorStop(0.35, "#ffeca1");
  halo.addColorStop(0.52, col);
  halo.addColorStop(1, "#fb63c500");
  c.fillStyle = halo;
  c.beginPath();
  c.arc(0, 0, 46, 0, 7);
  c.fill();
  c.fillStyle = "#080315";
  c.beginPath();
  c.arc(0, 0, 22 + flash * 2, 0, 7);
  c.fill();
  c.save();
  c.rotate(-0.34);
  c.strokeStyle = "#ff9750";
  c.lineWidth = 4;
  c.beginPath();
  c.ellipse(0, 0, 50, 8, 0, -0.3, Math.PI + 0.3);
  c.stroke();
  c.save();
  c.beginPath();
  c.ellipse(0, 0, 45, 13, 0, 0.12, Math.PI - 0.12);
  c.lineWidth = 2;
  c.strokeStyle = "#ff6f8e";
  c.stroke();
  c.restore();
  c.beginPath();
  c.ellipse(0, 0, 50, 8, 0, -0.3, Math.PI + 0.3);
  c.lineWidth = 1.8;
  c.strokeStyle = "#fff6aa";
  c.stroke();
  if (on)
    for (let j = 0; j < 14; j++) {
      const u = (t * 0.012 + j / 14) % 1,
        a = j * 17 + u * 2.8,
        d = 53 - 31 * u;
      c.fillStyle = j % 2 ? "#fff9e2" : "#ff99de";
      c.beginPath();
      c.arc(Math.cos(a) * d, Math.sin(a) * d, 1.4 * (1 - u) + 0.35, 0, 7);
      c.fill();
    }
  c.restore();
  // Keep the channel legible without covering the capture core.
  c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
  c.rotate((-p.a * Math.PI) / 180);
  c.beginPath();
  c.arc(29, 29, 12, 0, Math.PI * 2);
  c.fillStyle = "#211334";
  c.fill();
  c.strokeStyle = "#ffc478";
  c.lineWidth = 1.8;
  c.stroke();
  c.font = "bold 16px sans-serif";
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#fff9db";
  c.fillText(String(p.channel ?? 1), 29, 30);
}
export function latex(c: C, p: Part, t: number) {
  const col = p.color ?? defs.balloon.color;
  c.scale(p.w / 100, p.h / 100);
  const phase = t * 0.074;
  c.rotate(Math.sin(phase) * 0.1);
  const stretch = 0.036 * Math.sin(phase * 1.4);
  c.scale(1 - stretch, 1 + stretch);
  c.beginPath();
  c.moveTo(0, 43);
  c.bezierCurveTo(-8, 60, 17, 62, Math.sin(phase) * 11, 79);
  c.strokeStyle = "#ffe2ab";
  c.lineWidth = 2;
  c.stroke();
  c.fillStyle = col;
  c.strokeStyle = "#3a2039";
  c.lineWidth = 3;
  const knot = new Path2D("M0 37L-6 51Q0 55 7 51Z");
  c.fill(knot);
  c.stroke(knot);
  const g = c.createRadialGradient(-17, -22, 1, 0, -6, 56);
  g.addColorStop(0, "#fff5e0");
  g.addColorStop(0.28, col);
  g.addColorStop(0.62, col + "dc");
  g.addColorStop(0.88, "#912044");
  g.addColorStop(1, "#ff98b0");
  const shape = new Path2D(
    "M0 44C-19 44 -46 16 -46 -9 C-46 -62 46 -62 46 -9 C46 16 19 44 0 44",
  );
  c.fillStyle = g;
  c.fill(shape);
  c.stroke(shape);
  c.lineCap = "round";
  c.strokeStyle = "#fff9";
  c.lineWidth = 6;
  c.stroke(new Path2D("M-32 -10 Q-32 -24 -20 -30"));
  c.lineWidth = 3;
  c.strokeStyle = "#ffcbdd";
  c.stroke(new Path2D("M15 30Q36 13 37 -9M-15 -35L-7 -37"));
  c.fillStyle = "#fff9e3";
  c.beginPath();
  c.arc(-32, -1, 3, 0, 7);
  c.fill();
  c.strokeStyle = "#561834";
  c.lineWidth = 6;
  c.stroke(new Path2D("M-5 44L5 43"));
  c.strokeStyle = "#ffadac";
  c.lineWidth = 2;
  c.stroke(new Path2D("M-5 43L4 42"));
}
