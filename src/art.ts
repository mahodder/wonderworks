import { hydraulicArt } from "./hydraulic-art.ts";
import { factoryArt } from "./factory-art.ts";
import { airArt } from "./air-art.ts";
import { airPart,hydraulic } from "./water-links.ts";
import { details, yieldAtContact } from "./motion-details.ts";
import { squash, wheelSpray, type PartFrame } from "./part-animation.ts";
import { ballArt, buildArt } from "./material-art.ts";
import { machineArt } from "./machine-art.ts";
import { workshopArt } from "./workshop-art.ts";
import { labArt } from "./lab-art.ts";
import { labParts, manualControl } from "./registry.ts";
import { edges } from "./builder.ts";
import { miniView } from "./board.ts";
import { scienceArt } from "./science-art.ts";
import { pets, type Pose } from "./living.ts";
import { animal } from "./creatures.ts";
import { swirl, latex } from "./swirl.ts";
import { illustrate, illustrated } from "./toys.ts";
import { rim } from "./finish.ts";
import { actionArt } from "./action-art.ts";
import { special, cables } from "./advanced-art.ts";
import { spectrum, devices, defs, rad, type Part } from "./registry.ts";
type C = CanvasRenderingContext2D;
// A custom enamel stripe keeps functional colours (filter bands, labels and gauges) intact.
const accentParts = new Set([
  "bin",
  "rail",
  "platform",
  "gauge",
  "diverter",
  "airvalve",
  "drain",
  "tnt",
  "concave",
  "convex",
  "filter",
  "combiner",
  "grating",
  "fibre",
  "glassblock",
  "polarizer",
  "electro",
  "fuse",
  "transformer",
]);
export function toy(
  c: C,
  p: Part,
  t = 0,
  active = (p.kind==="diverter"&&!!p.reverse)||((p.kind === "tank" || p.kind === "basin") && !!p.open) ||
    ((p.kind === "tap"||p.kind==="airvalve") && !p.reverse) ||
    p.kind === "planet" ||
    p.kind === "wormhole" ||
    p.kind === "forcefield",
  count = p.initialAir??0,
  visual = p.kind === "battery" ? 1 : (p.initialWater ?? 0) / 100,
  distance = 0,
  note = -1,
  pose?: Pose,
  frame?: PartFrame,
) {
  const k = p.kind;
  c.save();
  c.translate(p.x, p.y);
  if (k === "rubber" && frame) squash(c, p, frame);
  if (frame?.clock !== undefined) yieldAtContact(c, p, frame);
  c.rotate(
    rad(k === "rubber" ? 0 : k === "motor" && frame ? frame.mount : p.a),
  );
  if (k === "waterwheel" && frame) wheelSpray(c, p, frame);
  paint(c, p, t, active, count, visual, distance, note, pose, frame);
  if (frame?.clock !== undefined) details(c, p, frame, active, visual);
  if (p.color && p.color !== defs[k].color && accentParts.has(k)) {
    const w = Math.min(36, p.w * 0.5),
      h = Math.min(8, p.h * 0.2);
    c.beginPath();
    c.roundRect(-w / 2, p.h * 0.43 - h, w, h, h / 2);
    c.strokeStyle = "#152433";
    c.lineWidth = 2;
    c.stroke();
    c.fillStyle = p.color;
    c.fill();
  }
  c.restore();
}
function paint(
  c: C,
  p: Part,
  t: number,
  active: boolean,
  count: number,
  visual: number,
  distance: number,
  note: number,
  pose?: Pose,
  frame?: PartFrame,
) {
  const k = p.kind,
    d = defs[k];
  c.save();
  c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
  if(factoryArt(c,p,active,count)){c.restore();return;}
  if (airPart(k)&&k!=="airmotor"&&k!=="airpiston"){airArt(c,p,active,count);c.restore();return;}
  if (hydraulic(k)||k==="airmotor"||k==="airpiston") {
    hydraulicArt(c, p, count / 10, visual);
    c.restore();
    return;
  }
  if (workshopArt(c, p, t, active, frame, visual)) {
    c.restore();
    return;
  }
  if (pets.has(k) || k === "blackhole" || k === "balloon") {
    if (k === "blackhole") swirl(c, p, t, active || t === 0, visual);
    else if (k === "balloon") latex(c, p, t);
    else animal(c, p, t, active, pose);
    c.restore();
    return;
  }
  if (labParts.has(k)) {
    labArt(c, p, t, active, visual, frame?.needle);
    c.restore();
    return;
  }
  if (d.group === "Science") {
    scienceArt(c, p, t, active);
    c.restore();
    return;
  }
  if (illustrated.has(k)) {
    illustrate(c, p, distance, t, active, note, frame, pose);
    c.restore();
    return;
  }
  if (k === "waterwheel" || k === "gear") {
    rim(c, p, frame);
    c.restore();
    return;
  }
  if (
    d.group === "Action" ||
    (devices.includes(k) && !["relay", "latch", "xor"].includes(k))
  ) {
    actionArt(c, p, t, active, visual, frame);
    c.restore();
    return;
  }
  if (d.group === "Balls") ballArt(c, p);
  else if (d.group === "Build") buildArt(c, p, frame);
  else if (d.group === "Machines") machineArt(c, p, t, active, frame);
  else special(c, p, t, active, count, frame, visual);
  c.restore();
}
export function drawBeams(c: C, r: import("./physics.ts").Run) {
  if (!r.actions.rays.length) return;
  c.save();
  c.lineJoin = "round";
  c.shadowBlur = 12;
  c.shadowColor = "#ff004b";
  for (const { source: i, points, band, energy } of r.actions.rays) {
    if (r.gone.has(i)) continue;
    c.beginPath();
    c.moveTo(points[0].x, points[0].y);
    for (let j = 1; j < points.length; j++) c.lineTo(points[j].x, points[j].y);
    const source = r.parts[i],
      torch = source.kind === "flashlight";
    const width =
      source.beamWidth ??
      (torch ? 8 : source.kind === "combiner" ? 5 : source.h * 0.09);
    c.globalAlpha = Math.min(1, Math.sqrt(energy) * (torch ? 0.53 : 1.48));
    c.shadowBlur = 4 + Math.min(22, energy * 10);
    c.lineWidth = width;
    c.strokeStyle = c.shadowColor = spectrum[band];
    c.stroke();
    c.lineWidth = width / 3;
    c.strokeStyle = "#fffad6";
    c.stroke();
  }
  c.restore();
}
export function drawCaptures(c: C, r: import("./physics.ts").Run) {
  for (const { index, hole, at } of r.holes.echoes) {
    const part = r.parts[index],
      center = r.parts[hole],
      u = (r.ticks - at) / 16;
    c.save();
    c.translate(center.x, center.y);
    c.rotate(u * 1.7);
    c.scale(1 - u, 1 - u);
    c.translate(-center.x, -center.y);
    c.globalAlpha = 1 - u;
    toy(c, part, r.ticks * 0.65);
    c.restore();
  }
}
export function paintScene(
  c: C,
  parts: Part[],
  run?: import("./physics.ts").Run,
) {
  cables(c, parts, run);
  if (run) drawBeams(c, run);
  parts.forEach((p, i) => {
    if (!run?.gone.has(i))
      toy(
        c,
        p,
        (run?.ticks ?? 0) * 0.65,
        run && manualControl(p.kind)
          ? run.circuit.closed.has(i)
          : run?.circuit.active[i],
        run?.circuit.count[i],
        run && p.kind === "battery"
          ? run.power.reading(i, p.kind)
          : (run?.hydraulics.cylinders.get(i)?.travel ??
              run?.reservoirs.level(i) ??
              run?.actions.visual.get(i)),
        run?.distance[i],
        run?.currentNote(i),
        run?.living.poses.get(i),
        run?.animation.get(i),
      );
  });
  if (run)
    for (const b of [
      ...run.machines.drops,
      ...run.actions.balls.map((q) => q.body),
    ]) {
      c.fillStyle = b.circleRadius === 6 ? "#7aeaff" : "#ffac4a";
      c.beginPath();
      c.arc(b.position.x, b.position.y, b.circleRadius ?? 5, 0, 7);
      c.fill();
    }
  cables(c, parts, run, true);
  if (run)
    for (const [body, parcel] of run.factory.loose)
      toy(c, {
        ...parcel,
        x: body.position.x,
        y: body.position.y,
        a: (body.angle * 180) / Math.PI,
      });
  if (run) drawCaptures(c, run);
}

export function thumbnail(
  parts: Part[],
  single = false,
  portrait = false,
  run?: import("./physics.ts").Run,
  scale = 1,
  frame?: number,
  selected?: number[],
) {
  const el = document.createElement("canvas");
  el.width = single ? 168 : 360;
  el.height = single ? 96 : 216;
  const c = el.getContext("2d")!;
  if (single) {
    const p = parts[0];
    c.translate(84, 48);
    const cos = Math.abs(Math.cos(rad(p.a))),
      sin = Math.abs(Math.sin(rad(p.a)));
    const z = Math.min(
      148 / (p.w * cos + p.h * sin),
      84 / (p.w * sin + p.h * cos),
    );
    c.scale(z, z);
  } else {
    c.fillStyle = "#16483f";
    c.fillRect(0, 0, 360, 216);
    const { x, y, z } = miniView(portrait, scale, frame);
    c.translate(x, y);
    c.scale(z, z);
  }
  paintScene(c, parts, run);
  if (selected) {
    const { z } = miniView(portrait, scale, frame);
    c.save();
    c.strokeStyle = "#89ffdf";
    c.lineWidth = 1.5 / z;
    c.setLineDash([4 / z, 2 / z]);
    for (const i of selected) {
      const p = parts[i],
        [w, h] = edges(p),
        pad = 3 / z;
      c.strokeRect(p.x - w - pad, p.y - h - pad, (w + pad) * 2, (h + pad) * 2);
    }
    c.restore();
  }
  return el.toDataURL();
}
