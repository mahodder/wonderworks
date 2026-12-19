import { Impacts } from "./impact-art.ts";
import { WaterArt, type Wave } from "./water-art.ts";
import {
  manualControl,
  defs,
  instruments,
  rad,
  type Part,
} from "./registry.ts";
import type { Run } from "./physics.ts";

// Each Run owns these transients. They never alter bodies or project data.
type Splash = { age: number; angle: number; spin: number; rotation: number };
export type PartFrame = {
  waves?: Wave[];
  contact?: { x: number; y: number };
  lights?: { x: number; y: number; band: number }[];
  clock?: number;
  progress?: number;
  edge?: number;
  poweredAt?: number;
  wound?: number;
  ropeLength?: number;
  needle?: number;
  count?: number;
  splashes?: Splash[];
  reduced?: boolean;
  age: number;
  strength: number;
  angle: number;
  level: number;
  travel: number;
  mount: number;
  speed: number;
};
type State = PartFrame & { last: number };
const dedicatedTracks = new Set([
  "rubber",
  "spring",
  "bell",
  "cannon",
  "motor",
  "waterwheel",
  "lamp",
  "fan",
  "belt",
]);
export type Visit = {
  at: number;
  kind: "music" | "light" | "party";
  count: number;
};
export class PartAnimation {
  visit?: Visit;
  readonly water: WaterArt;
  readonly impacts = new Impacts();
  private states = new Map<number, State>();
  constructor(parts: Part[]) {
    this.water = new WaterArt(parts);
    parts.forEach((p, i) => {
      this.states.set(i, {
        last: -1000,
        age: 1000,
        strength: 0,
        angle: 0,
        level: 0,
        travel: 0,
        ...(p.kind === "pool" ? { waves: this.water.pools.get(i)!.waves } : {}),
        mount: p.a,
        speed: 0,
      });
    });
  }
  get(i: number) {
    return this.states.get(i);
  }
  hit(
    i: number,
    tick: number,
    strength: number,
    angle: number,
    contact?: { x: number; y: number },
  ) {
    const s = this.states.get(i);
    if (!s || (s.last === tick && s.strength > strength)) return;
    s.last = tick;
    s.strength = strength;
    s.angle = angle;
    s.contact = contact;
  }
  step(r: Run, prev: boolean[]) {
    this.water.step(r);
    this.impacts.step(r.ticks);
    for (const s of this.states.values()) if (s.lights) s.lights = undefined;
    for (const ray of r.actions.rays) {
      const s = this.states.get(ray.target);
      if (!s) continue;
      const pt = ray.points[ray.points.length - 1];
      const contacts = (s.lights ??= []);
      // Merge repeat hits from a returning beam and keep wide torches legible.
      if (
        contacts.length < 24 &&
        !contacts.some(
          (q) => q.band === ray.band && Math.hypot(q.x - pt.x, q.y - pt.y) < 10,
        )
      )
        contacts.push({ x: pt.x, y: pt.y, band: ray.band });
    }
    for (const [i, s] of this.states) {
      if (r.gone.has(i)) continue;
      const p = r.parts[i],
        on = r.circuit.active[i],
        b = r.bodies[i];
      const k = p.kind;
      const rise = on && !prev[i];
      if (rise) s.poweredAt = r.ticks;
      if (k === "windturbine") {
        const rotor = r.wind.rotors.get(i)!;
        s.travel = rotor.angle;
        s.speed = rotor.speed;
        s.level = on ? r.power.level(i) : 0;
        continue;
      }
      const strike =
        (rise && Object.hasOwn(instruments, k)) ||
        (k === "keys" && r.currentNote(i) >= 0 && s.count !== r.currentNote(i));
      // One guest at a time, even when a chord or a bank of lights fires.
      if (!this.visit || r.ticks - this.visit.at >= 300) {
        let kind: Visit["kind"] | undefined;
        if (strike || (k === "bell" && (rise || r.bursts.get(i) === r.ticks)))
          kind = "music";
        else if (rise && k === "lamp") kind = "light";
        else if (rise && k === "party") kind = "party";
        if (kind)
          this.visit = {
            at: r.ticks,
            kind,
            count: (this.visit?.count ?? 0) + 1,
          };
      }
      if (!dedicatedTracks.has(k)) {
        const count = r.circuit.count[i];
        if (r.bursts.get(i) === r.ticks || strike) s.last = r.ticks;
        if (on !== prev[i] || (k === "counter" && count !== s.count))
          s.edge = r.ticks;
        s.count = k === "keys" ? r.currentNote(i) : count;
        s.age = r.ticks - s.last;
        s.clock = r.ticks;
        s.speed = b.angularVelocity;
        if (defs[k].group === "Balls" || defs[k].group === "Build") continue;

        const period = Math.max(1, Math.round((p.delay ?? 1) * 120));
        s.progress = (r.circuit.elapsed[i] ?? 0) / period;
        const target = manualControl(k)
          ? r.circuit.closed.has(i)
          : k === "cage"
            ? p.open
            : k === "scissors"
              ? r.actions.visual.get(i)
              : on;
        s.level +=
          (Number(!!target) - s.level) /
          (k === "scissors" ? 3 : k === "plate" || k === "button" ? 4 : 8);
        s.travel += s.level * (p.reverse ? -1 : 1);
        if (k === "voltmeter" || k === "ammeter") {
          const val = r.power.reading(i, k);
          s.needle = (s.needle ?? 0) + (val - (s.needle ?? 0)) * 0.12;
        }
        if (k === "winch") {
          const drum = r.drums.get(i)!;
          s.speed = drum.angle - s.travel;
          s.travel = drum.angle;
          s.wound = drum.wound;
        }
        if (k === "pulley") {
          const rope = p.links?.find(
            (l) => l.type === "rope" && r.parts[l.to]?.kind !== "pulley",
          );
          if (rope) {
            const q = r.parts[rope.to];
            if (q && !r.gone.has(rope.to)) {
              const length = Math.hypot(q.x - p.x, q.y - p.y);
              s.travel =
                (length - (s.ropeLength ??= length)) * (q.x < p.x ? -1 : 1);
            }
          } else s.travel = 0;
        }
        continue;
      }
      if (p.kind === "bell" || p.kind === "cannon") {
        const trigger = r.bursts.get(i) === r.ticks;
        if (
          trigger ||
          (p.kind === "bell" && on && !prev[i] && s.last < r.ticks - 1)
        )
          s.last = r.ticks;
      }
      s.age = r.ticks - s.last;
      if (p.kind === "fan" || p.kind === "belt" || p.kind === "lamp") {
        const fan = p.kind === "fan",
          lamp = p.kind === "lamp";
        // Integrate the phase so toggles and changes of speed never jump to frame zero.
        const duration = lamp
          ? on
            ? 5
            : 9
          : fan
            ? on
              ? 15
              : 20
            : on
              ? 8
              : 10;
        s.level += ((on ? r.power.level(i) : 0) - s.level) / duration;
        if (s.level < 0.001) s.level = 0;
        if (!lamp) {
          const direction = p.reverse ? -1 : 1;
          const speed = fan
            ? 0.105 * Math.sqrt(p.strength ?? 1)
            : 2.5 * (p.strength ?? 1);
          s.travel += direction * s.level * speed;
        }
      } else if (p.kind === "motor" || p.kind === "waterwheel") {
        s.speed = b.angularVelocity;
        s.travel = rad(p.a - s.mount);
        if (p.kind === "waterwheel") {
          // Keep separate droplets in flight even under a continuous stream.
          const sprays = (s.splashes ??= []);
          for (const drop of sprays) drop.age++;
          if (s.age === 0)
            sprays.push({
              age: 0,
              angle: s.angle,
              spin: s.speed,
              rotation: s.travel,
            });
          while (sprays.length > 6 || sprays[0]?.age >= 84) sprays.shift();
        }
      }
    }
  }
}

// In world coordinates the impact normal points away from the contacted surface.
export function squash(c: CanvasRenderingContext2D, p: Part, s: PartFrame) {
  if (s.age >= 28) return;
  const u = s.age;
  const amount =
    s.strength *
    (u < 5
      ? 0.24 * Math.cos((u * Math.PI) / 10)
      : -0.14 * Math.sin((u - 5) * 0.34) * Math.exp(-(u - 5) * 0.13));
  c.rotate(s.angle);
  if (amount > 0) c.translate(-amount * p.w * 0.5, 0);
  c.scale(1 - amount, 1 / (1 - amount));
  c.rotate(-s.angle);
}

export function wheelSpray(c: CanvasRenderingContext2D, p: Part, s: PartFrame) {
  if (!s.splashes?.length) return;
  const r = p.w / 2;
  c.save();
  c.rotate(-rad(p.a));
  c.scale(r / 50, r / 50);
  for (const hit of s.splashes) {
    if (hit.age >= 42) continue;
    c.save();
    const u = hit.age / 42,
      x = 47 * Math.cos(hit.angle),
      y = 47 * Math.sin(hit.angle);
    c.globalAlpha *= 1 - u * u;
    for (let i = 0; i < 5; i++) {
      const a = hit.angle - 0.96 + i * 0.48;
      const dx = Math.cos(a) * (15 + 7 * (i % 4)) - y * hit.spin * 13,
        dy = Math.sin(a) * (20 + 7 * (i % 3)) + x * hit.spin * 13;
      c.beginPath();
      c.ellipse(
        x + dx * u,
        y + (dy - 18) * u + 48 * u * u,
        1.35 + (i % 2),
        2.4 + (i % 3),
        Math.atan2(dy - 18 + 96 * u, dx) - Math.PI / 2,
        0,
        7,
      );
      c.fillStyle = i % 2 ? "#ddffff" : "#71ddff";
      c.fill();
    }
    c.restore();
  }
  c.restore();
}
