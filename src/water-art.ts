import { defs, rad, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";
import type M from "matter-js";

type C = CanvasRenderingContext2D;
export type Wave = {
  at: number;
  x: number;
  power: number;
  drift: number;
  spray: boolean;
};
type Surface = {
  active?: boolean;
  waves: Wave[];
  previous: WeakMap<M.Body, number>;
};

// Samples only. Neither the free surface nor the spray participate in collisions.
export class WaterArt {
  readonly pools = new Map<number, Surface>();
  constructor(parts: Part[]) {
    parts.forEach((p, i) => {
      if (p.kind === "pool")
        this.pools.set(i, { waves: [], previous: new WeakMap() });
    });
  }
  step(r: Run) {
    for (const [i, s] of this.pools) {
      if (!r.circuit.active[i] || r.gone.has(i)) {
        if (s.active) {
          s.waves.length = 0;
          s.previous = new WeakMap();
          s.active = false;
        }
        continue;
      }
      s.active = true;
      const pool = r.parts[i],
        angle = rad(pool.a),
        co = Math.cos(angle),
        si = Math.sin(angle),
        t = r.ticks;
      while (s.waves.length && t - s.waves[0].at >= 96) s.waves.shift();
      function sample(b: M.Body, p?: Part) {
        const dx = b.position.x - pool.x,
          dy = b.position.y - pool.y;
        const side = pool.flip ? -1 : 1;
        const x = dx * co + dy * si,
          y = side * (dy * co - dx * si) + pool.h / 2;
        const a = b.angle - angle;
        const radius = p
          ? defs[p.kind].round
            ? p.w / 2
            : (Math.abs(Math.sin(a)) * p.w + Math.abs(Math.cos(a)) * p.h) / 2
          : (b.circleRadius ?? 6);
        const depth = y + radius,
          old = s.previous.get(b);
        s.previous.set(b, depth);
        if (Math.abs(x) > pool.w * 0.49 || depth < 0 || y > radius + 5) return;
        const down = side * (b.velocity.y * co - b.velocity.x * si);
        const drift = b.velocity.x * co + b.velocity.y * si;
        const splash = old !== undefined && old < 0 && down > 0.8;
        if (!splash && (!p || Math.abs(drift) < 0.45 || t % 12 !== 0)) return;
        const power = splash
          ? Math.min(1, 0.17 + down * 0.054) * Math.min(1, 0.26 + radius / 30)
          : Math.min(0.5, 0.19 + Math.abs(drift) * 0.057);
        if (s.waves.length >= 20) s.waves.shift();
        s.waves.push({
          x: splash ? x : x - Math.sign(drift) * (p?.w ?? 0) * 0.46,
          at: t,
          power,
          drift,
          spray: splash,
        });
      }
      r.bodies.forEach((b, j) => {
        if (!b.isStatic && !b.isSensor && !r.gone.has(j)) sample(b, r.parts[j]);
      });
      for (const b of r.machines.drops) sample(b);
      for (const q of r.actions.balls) sample(q.body);
    }
  }
  draw(c: C, r: Run) {
    for (const [i, s] of this.pools) {
      if (r.gone.has(i) || !r.circuit.active[i]) continue;
      const p = r.parts[i],
        t = r.ticks;
      c.save();
      c.translate(p.x, p.y);
      c.rotate(rad(p.a));
      c.scale(1, p.flip ? -1 : 1);
      c.translate(0, -p.h / 2);
      c.beginPath();
      c.rect(-0.49 * p.w, -90, p.w * 0.98, 90 + p.h * 0.95);
      c.clip();
      c.lineCap = "round";
      // Low-contrast travelling reflections just below the surface.
      for (let j = 0; j < 9; j++) {
        const phase = (j * 0.38197 + t * 0.0017) % 1;
        const x =
          p.w * (j / 10 - 0.4) + Math.sin(j * 16 + phase * 6.283) * p.w * 0.038;
        const y = p.h * (0.14 + 0.07 * Math.sin(j * 23 + phase * 6.283));
        c.globalAlpha = 0.42 * Math.sin(phase * Math.PI);
        c.strokeStyle = "#d9fffa";
        c.lineWidth = 1.5;
        c.beginPath();
        c.moveTo(x - 8, y);
        c.quadraticCurveTo(x, y - 2, x + 9, y);
        c.stroke();
      }
      for (const wave of s.waves) {
        const age = t - wave.at,
          u = age / 96,
          power = wave.power * (1 - u) ** 2;
        const x = wave.x + Math.sign(wave.drift) * age * 0.11;
        const spread = 4 + age * (wave.spray ? 1.15 : 0.67);
        c.globalAlpha = Math.min(1, power * 2.6);
        c.strokeStyle = "#d3ffff";
        c.lineWidth = 1.1 + power * 1.9;
        for (const d of [-1, 1]) {
          const px = x + d * spread,
            y = p.h * 0.056 + u * 8;
          c.beginPath();
          c.moveTo(px - d * 11, y + 1);
          c.quadraticCurveTo(px, y - 14 * power, px + d * 9, y + 1);
          c.stroke();
          c.beginPath();
          c.moveTo(px - d * 8, y + 5);
          c.lineTo(px, y + 5);
          c.stroke();
        }
        if (!wave.spray || age >= 54) continue;
        for (let j = 0; j < 9; j++) {
          const v = age / (34 + ((j * 13) % 21));
          if (v >= 1) continue;
          const px =
            wave.x + ((j - 4) * 12 + wave.drift * 1.3) * v * wave.power;
          const y =
            p.h * 0.055 - (95 + ((j * 71) % 120)) * v * (1 - v) * wave.power;
          c.globalAlpha = 1 - v * v;
          c.fillStyle = j % 3 ? "#76eafa" : "#f2ffff";
          c.beginPath();
          c.ellipse(
            px,
            y,
            1.1 + wave.power,
            1.6 + 3 * wave.power,
            Math.atan2(j - 4, 5 - 10 * v),
            0,
            7,
          );
          c.fill();
        }
      }
      c.restore();
    }
  }
}

export function dropArt(c: C, b: M.Body, still: boolean) {
  const r = b.circleRadius ?? 6,
    stretch = still ? 1 : 1 + Math.min(0.62, b.speed * 0.043);
  c.save();
  c.translate(b.position.x, b.position.y);
  c.rotate(still ? 0 : Math.atan2(b.velocity.y, b.velocity.x) - Math.PI / 2);
  c.scale(1 / Math.sqrt(stretch), stretch);
  c.fillStyle = "#29b9f6";
  c.strokeStyle = "#b8ffff";
  c.lineWidth = 1.4;
  c.beginPath();
  c.arc(0, 0, r, 0, 7);
  c.fill();
  c.stroke();
  c.fillStyle = "#f1ffff";
  c.beginPath();
  c.ellipse(-r * 0.28, -r * 0.32, r * 0.24, r * 0.31, 0.6, 0, 7);
  c.fill();
  c.restore();
}

// Sum a narrow crest and a broader trough at each moving wave front.
// Evaluate once per surface sample and reuse across the three paint layers.
export function surfaceProfile(p: Part, waves: Wave[], tick: number) {
  const profile = new Float32Array(101);
  for (const wave of waves) {
    const age = tick - wave.at;
    const center = wave.x + Math.sign(wave.drift) * age * 0.11;
    const reach = 4 + age * (wave.spray ? 1.15 : 0.67);
    const amplitude =
      Math.min(8, 1000 / p.h) * wave.power * (1 - age / 96) ** 2;
    for (let j = 0; j <= 100; j++) {
      const dx = (j - 50) * p.w * 0.01 * (p.mirror ? -1 : 1) - center;
      const d = (Math.abs(dx) - reach) / 9;
      if (Math.abs(d) < 3)
        profile[j] +=
          amplitude *
          (0.4 * Math.exp(-d * d * 0.4) - 1.4 * Math.exp(-d * d * 2));
    }
  }
  return profile;
}
