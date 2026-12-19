// Shared paint primitives for the title mechanism and the ten workshop borders.
export type Brush = CanvasRenderingContext2D;
export const tau = 2 * Math.PI;
export function dot(
  c: Brush,
  x: number,
  y: number,
  r: number,
  fill: string | CanvasGradient,
) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fillStyle = fill;
  c.fill();
}
export function glow(c: Brush, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color + "b5");
  g.addColorStop(0.32, color + "55");
  g.addColorStop(1, color + "00");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
export function enamel(c: Brush, r: number, colors: string[]) {
  const g = c.createLinearGradient(-r * 0.6, -r, r * 0.6, r);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
export function cog(
  c: Brush,
  x: number,
  y: number,
  r: number,
  angle: number,
  n = 12,
) {
  c.save();
  c.translate(x, y);
  c.scale(r / 50, r / 50);
  const gold = enamel(c, 46, [
    "#fff1a0",
    "#d58a25",
    "#803609",
    "#e79c39",
    "#733005",
  ]);
  dot(c, 0, 0, 49, "#492611");
  dot(c, 0, 0, 42, enamel(c, 35, ["#27150c", "#793914", "#361b0b"]));
  c.rotate(angle);
  for (let j = 0; j < n; j++) {
    c.rotate(tau / n);
    c.fillStyle = gold;
    c.strokeStyle = "#522809";
    c.lineWidth = 1.4;
    c.beginPath();
    c.roundRect((-52 / n) * 1.25, -51, 130 / n, 14, 1.8);
    c.fill();
    c.stroke();
    if (j % 2 === 0) {
      c.fillRect(-3.6, -39, 7.2, 38);
      c.fillStyle = "#ffd882";
      c.fillRect(-3.6, -37, 1, 33);
    }
  }
  c.beginPath();
  c.arc(0, 0, 41, 0, tau);
  c.lineWidth = 9;
  c.strokeStyle = gold;
  c.stroke();
  c.beginPath();
  c.arc(0, 0, 36, 0, tau);
  c.lineWidth = 1.5;
  c.strokeStyle = "#ffcd68";
  c.stroke();
  dot(c, 0, 0, 15, "#57250b");
  dot(c, 0, 0, 13, gold);
  dot(c, 0, 0, 7, "#4b210c");
  dot(c, 0, 0, 5, "#e39733");
  dot(c, -1, -2, 2, "#fff7b9");
  c.restore();
}
export function oval(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string | CanvasGradient,
  a = 0,
) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, tau);
  c.fill();
}
export function line(
  c: Brush,
  x: number,
  y: number,
  u: number,
  v: number,
  color: string,
  width = 2,
) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
export function box(
  c: Brush,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string | CanvasGradient,
  r = 2,
) {
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
export function shape(
  c: Brush,
  d: string,
  col: string | CanvasGradient,
  outline?: string,
) {
  const p = new Path2D(d);
  c.fillStyle = col;
  c.fill(p);
  if (outline) {
    c.strokeStyle = outline;
    c.lineWidth = 1.6;
    c.stroke(p);
  }
}
export function beams(c: Brush, t: number, x: number, color: string) {
  c.save();
  c.translate(x, 0);
  for (let i = 0; i < 5; i++) {
    c.save();
    c.rotate(0.23 + i * 0.115 + 0.035 * Math.sin(t * 0.9 + i));
    const g = c.createLinearGradient(0, 0, 0, 335);
    g.addColorStop(0, color + "42");
    g.addColorStop(1, color + "00");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(11 + 5 * (i % 3), 0);
    c.lineTo(50, 335);
    c.lineTo(-35, 335);
    c.fill();
    c.restore();
  }
  c.restore();
}
