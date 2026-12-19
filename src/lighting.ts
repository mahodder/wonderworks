import { rad, spectrum, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";

type C = CanvasRenderingContext2D;
type Light = {
  x: number;
  y: number;
  radius: number;
  colour: string;
  power: number;
};
const shiny = new Set([
  "steel",
  "beam",
  "rail",
  "copper",
  "mirror",
  "glass",
  "glassblock",
  "splitter",
  "ice",
  "pool",
]);

// Sample the same frame as the artwork. Light never drives a sensor or a circuit.
export function collectLights(
  parts: Part[],
  run: Run | undefined,
  reduce: boolean,
  t: number,
) {
  const lights: Light[] = [];
  for (const [i, p] of parts.entries()) {
    const k = p.kind;
    if (!reduce && run && (k === "tnt" || k === "dynamite")) {
      const age = run.ticks - (run.bursts.get(i) ?? -100);
      if (age < 42)
        lights.push({
          x: p.x,
          y: p.y,
          colour: "#ff9d31",
          radius: 240 + age * 2,
          power: (1 - age / 42) ** 2,
        });
    }
    if (run?.gone.has(i)) continue;
    let x = 0,
      y = 0,
      radius = 155,
      power = 1,
      colour = "#ffcb52";
    if (k === "lamp") {
      power = reduce
        ? Number(!!run?.circuit.active[i])
        : (run?.animation.get(i)?.level ?? 0);
      if (!power) continue;
      y = -0.145 * p.h;
      radius = 190;
    } else if (k === "candle" && (!run || run.circuit.active[i])) {
      y = -0.39 * p.h;
      colour = "#ff9b32";
      if (!reduce) {
        power =
          0.9 + 0.065 * Math.sin(t * 0.19 + i) + 0.035 * Math.sin(t * 0.41);
        x = 2 * Math.sin(t * 0.13 + i);
      }
    } else if (!reduce && k === "rocket" && run?.actions.visual.get(i)) {
      y = 0.64 * p.h;
      radius = 175;
      power = 0.9 + 0.1 * Math.sin(t * 0.64);
      colour = "#ff852c";
    } else if (!reduce && run && (k === "cannon" || k === "popgun")) {
      const age = run.ticks - (run.bursts.get(i) ?? -100);
      if (age >= 14) continue;
      x = 0.5 * p.w;
      y = -0.16 * p.h;
      power = (1 - age / 14) * 0.8;
    } else continue;
    const a = rad(p.a);
    if (p.mirror) x = -x;
    if (p.flip) y = -y;
    lights.push({
      x: p.x + x * Math.cos(a) - y * Math.sin(a),
      y: p.y + x * Math.sin(a) + y * Math.cos(a),
      radius,
      power,
      colour,
    });
  }
  if (run) {
    // Split rays share an emitter. Avoid stacking a halo for every branch.
    const seen = new Set<number>();
    const spots = new Map<string, Light>();
    for (const ray of run.actions.rays) {
      const colour = spectrum[ray.band],
        power = Math.min(1, Math.sqrt(ray.energy));
      if (!seen.has(ray.source)) {
        seen.add(ray.source);
        const { x, y } = ray.points[0];
        lights.push({ x, y, radius: 70, power: power * 0.75, colour });
      }
      if (ray.target >= 0 && !run.gone.has(ray.target)) {
        const { x, y } = ray.points[ray.points.length - 1];
        // Returning beams and tightly spaced flashlight rays share a patch.
        const key =
          ray.band + "/" + Math.round(x / 24) + "/" + Math.round(y / 24);
        const intensity =
          power * (run.parts[ray.source].kind === "flashlight" ? 0.34 : 0.78);
        if (intensity > (spots.get(key)?.power ?? 0))
          spots.set(key, { x, y, radius: 88, power: intensity, colour });
      }
    }
    for (const spot of spots.values()) lights.push(spot);
  }
  return lights;
}

// A broad halo behind silhouettes and a lighter wash over nearby surfaces.
export function spill(c: C, lights: Light[], front: boolean, run?: Run) {
  if (!lights.length) return;
  c.save();
  if (front && run) {
    c.lineCap = c.lineJoin = "round";
    for (const ray of run.actions.rays) {
      c.beginPath();
      for (const pt of ray.points) c.lineTo(pt.x, pt.y);
      c.strokeStyle = spectrum[ray.band];
      c.globalAlpha = 0.045 * Math.min(1, ray.energy);
      for (const width of [32, 18, 9]) {
        c.lineWidth = width;
        c.stroke();
      }
    }
  }
  for (const { x, y, radius: r, power, colour } of lights) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, colour);
    g.addColorStop(0.22, colour + "ad");
    g.addColorStop(0.58, colour + "42");
    g.addColorStop(1, colour + "00");
    c.globalAlpha = power * (front ? 0.32 : 0.72);
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.restore();
}

export function reflections(c: C, p: Part, lights: Light[], t: number) {
  if (!lights.length || !shiny.has(p.kind)) return;
  const w = p.w / 2,
    h = p.h / 2,
    a = rad(p.a),
    co = Math.cos(a),
    si = Math.sin(a);
  const bound = Math.hypot(w, h);
  let count = 0;
  for (const l of lights) {
    const dx = l.x - p.x,
      dy = l.y - p.y;
    if (dx * dx + dy * dy > (l.radius + bound) ** 2) continue;
    const x = dx * co + dy * si,
      y = (dy * co - dx * si) * (p.flip ? -1 : 1);
    const u = Math.min(w, Math.max(-w, x)),
      v = Math.min(h, Math.max(-h, y));
    const strength = l.power * (1 - Math.hypot(x - u, y - v) / l.radius);
    if (strength < 0.04) continue;
    c.save();
    c.translate(p.x, p.y);
    c.rotate(a);
    if (p.flip) c.scale(1, -1);
    c.lineCap = "round";
    c.strokeStyle = l.colour;
    c.globalAlpha = strength * 0.95;
    if (p.kind === "steel") {
      const angle = Math.atan2(y, x);
      c.lineWidth = w * 0.16;
      c.beginPath();
      c.arc(0, 0, w * 0.82, angle - 0.64, angle + 0.64);
      c.stroke();
      c.fillStyle = "#fffde7";
      c.beginPath();
      c.arc(
        Math.cos(angle) * w * 0.63,
        Math.sin(angle) * w * 0.63,
        w * 0.11,
        0,
        7,
      );
      c.fill();
    } else if (p.kind === "pool") {
      c.beginPath();
      c.rect(-w * 0.95, -h, w * 1.9, h * 1.85);
      c.clip();
      for (let j = 0; j < 9; j++) {
        const wave = t * 0.055 + j * 2.4;
        const cx = u * 0.92 + Math.sin(wave) * w * 0.052,
          cy = h * (-0.88 + j * 0.14);
        const size =
          Math.min(36, w * 0.33) *
          (1 - j * 0.085) *
          (0.8 + 0.2 * Math.cos(wave));
        c.globalAlpha = strength * (1 - j * 0.1);
        c.strokeStyle = j % 3 === 1 ? "#fffce6" : l.colour;
        c.lineWidth = 2.8 - j * 0.18;
        c.beginPath();
        c.moveTo(cx - size, cy);
        c.lineTo(cx + size, cy);
        c.stroke();
      }
    } else {
      // Work along the closest face, including the short ends of a turned panel.
      const vertical = Math.abs(x) - w > Math.abs(y) - h;
      if (vertical) c.rotate(Math.PI / 2);
      const half = vertical ? h : w,
        edge = (vertical ? w : h) * 0.74 * ((vertical ? -x : y) < 0 ? -1 : 1);
      const center = (vertical ? v : u) * 0.86;
      const size = Math.min(half * 0.58, 34);
      const grad = c.createLinearGradient(center - size, 0, center + size, 0);
      grad.addColorStop(0, l.colour + "00");
      grad.addColorStop(0.32, l.colour);
      grad.addColorStop(0.5, "#fffef1");
      grad.addColorStop(0.68, l.colour);
      grad.addColorStop(1, l.colour + "00");
      c.strokeStyle = grad;
      c.lineWidth = Math.min(4, h * 0.3, w * 0.3);
      c.beginPath();
      c.moveTo(Math.max(-half * 0.88, center - size), edge);
      c.lineTo(Math.min(half * 0.88, center + size), edge);
      c.stroke();
    }
    c.restore();
    if (++count === 6) break;
  }
}
