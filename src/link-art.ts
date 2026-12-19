type C = CanvasRenderingContext2D;

// The top run moves with a clockwise shaft. The return run follows the
// opposite path, including on crossed belts. Travel is in board units.
export function beltMarks(c: C, travel: number) {
  c.lineDashOffset = -travel;
  c.setLineDash([5, 7]);
  c.lineWidth = 2.6;
  c.strokeStyle = "#ffe49e";
  c.stroke();
  c.setLineDash([17, 55]);
  c.lineWidth = 4;
  c.strokeStyle = "#fff7cf";
  c.stroke();
  c.setLineDash([]);
}
export function wirePoint(len: number, t: number) {
  const u = 1 - t;
  return {
    x: len * (3 * u * u * t * 0.35 + 3 * u * t * t * 0.65 + t * t * t),
    y: 120 * t * u,
    angle: Math.atan2(120 * (1 - 2 * t), len * (1.05 - 0.3 * t * u)),
  };
}
export function current(c: C, len: number, age: number, reduced: boolean) {
  c.setLineDash([]);
  c.lineJoin = "round";
  const count = reduced ? 1 : Math.min(7, Math.max(1, Math.floor(len / 124)));
  for (let i = 0; i < count; i++) {
    const t = reduced ? 0.5 : ((age * 2) / Math.max(len, 96) + i / count) % 1;
    const pt = wirePoint(len, t);
    c.save();
    c.translate(pt.x, pt.y);
    c.rotate(pt.angle);
    if (!reduced) {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 19);
      g.addColorStop(0, "#ffffbbe8");
      g.addColorStop(1, "#ffb62e00");
      c.fillStyle = g;
      c.fillRect(-19, -19, 38, 38);
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(-13, 0);
      c.lineTo(-4, 0);
      c.strokeStyle = "#fffed0";
      c.lineWidth = 4;
      c.stroke();
    }
    c.beginPath();
    c.moveTo(-5, -6);
    c.lineTo(3, 0);
    c.lineTo(-5, 6);
    c.strokeStyle = "#663318";
    c.lineWidth = 6;
    c.stroke();
    c.strokeStyle = "#ffffa2";
    c.lineWidth = 3;
    c.stroke();
    c.restore();
  }
}
export function activation(c: C, x: number, y: number, r: number, age: number) {
  if (age >= 36) return;
  const u = age / 36;
  c.save();
  c.translate(x, y);
  c.globalAlpha = (1 - u) ** 1.4;
  c.lineCap = "round";
  for (let i = 0; i < 8; i++) {
    c.rotate(Math.PI / 4);
    const d = r + 3 + 16 * u;
    c.beginPath();
    c.moveTo(d, 0);
    c.lineTo(d + 11 * (1 - u), 0);
    c.strokeStyle = "#ffa82e";
    c.lineWidth = 5;
    c.stroke();
    c.strokeStyle = "#fffed6";
    c.lineWidth = 2;
    c.stroke();
  }
  c.restore();
}
