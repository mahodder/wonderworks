import { pivot, type Adjust } from "./adjust.ts";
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

export function drawGrips(
  c: C,
  points: Grip[],
  p: Part,
  d: number,
  sizing = false,
) {
  c.save();
  c.setTransform(d, 0, 0, d, 0, 0);
  points.forEach(({ x, y, edge }, i) => {
    if (!i && sizing) return;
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
    if (i) c.rotate(rad(p.a) + (i === 2 ? Math.PI / 2 : 0));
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
      ? points[gesture.height ? 2 : 1]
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

export function adjustGuides(
  c: C,
  view: Camera,
  d: number,
  p: Part,
  opt: Adjust,
  ps: Part[],
  gesture?: EditGesture,
) {
  const at = screenPoint(p, view);
  c.save();
  c.setTransform(d, 0, 0, d, 0, 0);
  if (opt.mode !== "move") {
    const group =
      opt.anchor === "group" && p.group
        ? ps.filter((q) => q.group === p.group)
        : [p];
    const pin = screenPoint(pivot(p, opt.anchor, group), view);
    if (opt.mode === "turn") {
      c.save();
      c.translate(pin.x, pin.y);
      c.strokeStyle = "#fff3b9a8";
      c.lineWidth = 1.5;
      for (let i = 0; i < 24; i++) {
        c.beginPath();
        c.moveTo(0, -43);
        c.lineTo(0, i % 6 ? -48 : -52);
        c.stroke();
        c.rotate(Math.PI / 12);
      }
      if (gesture?.kind === "rotate") {
        const from = rad(gesture.origin.a) - Math.PI / 2;
        const delta = rad(((p.a - gesture.origin.a + 900) % 360) - 180);
        c.strokeStyle = "#80ffcc";
        c.lineWidth = 4;
        c.beginPath();
        c.arc(0, 0, 40, from, from + delta, delta < 0);
        c.stroke();
      }
      c.restore();
    }
    c.beginPath();
    c.arc(pin.x, pin.y, 7, 0, Math.PI * 2);
    c.fillStyle = "#133b3f";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = "#81ffcb";
    c.stroke();
  }
  const direction: Record<string, number> = {
    fan: p.reverse ? 90 : -90,
    airnozzle: p.flip ? 90 : -90,
    nozzle: p.flip ? -90 : 90,
    belt: p.reverse ? 180 : 0,
    ram: p.flip ? 90 : -90,
    airpiston: p.flip ? 90 : -90,
    hydrolift: p.flip ? 90 : -90,
    laser: p.mirror ? 180 : 0,
    flashlight: p.mirror ? 180 : 0,
  };
  if (Object.hasOwn(direction, p.kind)) {
    const angle = direction[p.kind];
    c.translate(at.x, at.y);
    c.rotate(rad(p.a + angle));
    const start = ((angle % 180 ? p.h : p.w) * view.z) / 2 + 5;
    c.translate(start, -24);
    c.beginPath();
    c.moveTo(0, -3);
    c.lineTo(30, -3);
    c.lineTo(30, -9);
    c.lineTo(44, 0);
    c.lineTo(30, 9);
    c.lineTo(30, 3);
    c.lineTo(0, 3);
    c.closePath();
    c.fillStyle = "#83ffda";
    c.strokeStyle = "#163636";
    c.lineWidth = 2;
    c.fill();
    c.stroke();
  }
  c.restore();
}
