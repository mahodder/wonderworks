import { clamp } from "./builder.ts";
import { rad, defs, type Part } from "./registry.ts";
import {
  screenPoint,
  type Point,
  type Grip,
  type EditGesture,
  type Box,
} from "./edit-geometry.ts";

type C = CanvasRenderingContext2D;
type Camera = Point & { z: number };

export function startingOutlines(c: C, gesture: EditGesture, z: number) {
  c.save();
  c.strokeStyle = "#b4ffe7ad";
  c.lineWidth = 1.8 / z;
  c.setLineDash([6 / z, 5 / z]);
  for (const q of gesture.start) {
    c.save();
    c.translate(q.x, q.y);
    c.rotate(rad(q.a));
    c.beginPath();
    if (defs[q.kind].round) c.arc(0, 0, q.w / 2, 0, 2 * Math.PI);
    else c.rect(-q.w / 2, -q.h / 2, q.w, q.h);
    c.stroke();
    c.restore();
  }
  c.restore();
}

export function drawGrips(c: C, points: Grip[], p: Part, d: number) {
  c.save();
  c.setTransform(d, 0, 0, d, 0, 0);
  points.forEach(({ x, y, edge }, i) => {
    c.strokeStyle = "#ffe26c";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(edge.x, edge.y);
    c.lineTo(x, y);
    c.stroke();
    c.beginPath();
    c.arc(x, y, 14, 0, 2 * Math.PI);
    const brass = c.createLinearGradient(x, y - 14, x, y + 14);
    brass.addColorStop(0, "#fff8c2");
    brass.addColorStop(0.45, "#ffdc69");
    brass.addColorStop(1, "#d37b23");
    c.fillStyle = brass;
    c.fill();
    c.strokeStyle = "#522810";
    c.lineWidth = 1.6;
    c.stroke();
    c.save();
    c.translate(x, y);
    if (i) c.rotate(rad(p.a));
    c.fillStyle = "#342318";
    c.font = "bold 19px sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(i ? "↔" : "↻", 0, 0);
    c.restore();
  });
  c.restore();
}

// Draw the magnifier before painting the grips, so it reveals the actual
// contact edge rather than the control being dragged.
export function editFeedback(
  c: C,
  view: Camera,
  d: number,
  p: Part,
  points: Grip[],
  gesture: EditGesture | undefined,
  loupe: boolean,
  readout: string,
  avoid: Box[],
) {
  const w = c.canvas.width / d,
    h = c.canvas.height / d;
  const active =
    gesture?.kind === "size"
      ? points[1]
      : gesture?.kind === "rotate"
        ? points[0]
        : undefined;
  const focus = active?.edge ?? screenPoint(gesture?.pointer ?? p, view);
  const pointer = screenPoint(gesture?.pointer ?? p, view);
  const x = clamp(focus.x, 0, w),
    y = clamp(focus.y, 0, h);
  c.save();
  c.setTransform(d, 0, 0, d, 0, 0);
  c.font = "bold 16px Nunito,sans-serif";
  const text = gesture?.warning || readout;
  const half = Math.max(54, Math.ceil(c.measureText(text).width / 2) + 14);
  const tall = loupe ? 127 : 34;
  const wide = loupe ? Math.max(half, 47) : half;
  const above = y > h / 2 ? -1 : 1;
  const options = [
    [0, above],
    [0, -above],
    [1, 0],
    [-1, 0],
    [1, above],
    [-1, above],
    [1, -above],
    [-1, -above],
  ];
  const choices = options.map(([dx, dy]) => ({
    cx: clamp(x + dx * (wide + 58), wide + 6, w - wide - 6),
    cy: clamp(y + dy * (tall / 2 + 62), tall / 2 + 6, h - tall / 2 - 6),
  }));
  const safe = ({ cx, cy }: (typeof choices)[number]) =>
    [pointer, ...points].every(
      (q) =>
        Math.abs(cx - q.x) > wide + 30 || Math.abs(cy - q.y) > tall / 2 + 30,
    ) &&
    avoid.every(
      (b) =>
        cx + wide < b.left ||
        cx - wide > b.right ||
        cy + tall / 2 < b.top ||
        cy - tall / 2 > b.bottom,
    );
  const { cx, cy } = choices.find(safe) ?? choices[0];
  if (loupe) {
    const ly = cy - 19;
    c.save();
    c.beginPath();
    c.arc(cx, ly, 42, 0, 2 * Math.PI);
    c.fillStyle = "#113437";
    c.fill();
    c.strokeStyle = "#ffc95f";
    c.lineWidth = 3;
    c.stroke();
    c.clip();
    c.drawImage(
      c.canvas,
      (x - 24) * d,
      (y - 24) * d,
      48 * d,
      48 * d,
      cx - 44,
      ly - 44,
      88,
      88,
    );
    c.strokeStyle = "#ffef9c";
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(cx - 7, ly);
    c.lineTo(cx + 7, ly);
    c.moveTo(cx, ly - 7);
    c.lineTo(cx, ly + 7);
    c.stroke();
    c.restore();
  }
  if (text) {
    const top = cy + tall / 2 - 33;
    c.fillStyle = gesture?.warning ? "#852d1c" : "#112c31f5";
    c.beginPath();
    c.roundRect(cx - half, top, half * 2, 33, 12);
    c.fill();
    c.fillStyle = "#ffe084";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, cx, top + 16);
  }
  c.restore();
}
