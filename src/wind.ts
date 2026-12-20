import M from "matter-js";
import { clamp, local } from "./builder.ts";
import { inJet, jetReach } from "./interactions.ts";
import type { Part } from "./registry.ts";
import type { Run } from "./physics.ts";

// Keep the 144 × 200 drawing, collision geometry and wind sample aligned.
// The blades sweep behind the play surface. The mast, hub and foot are solid.
export const hubY = -28;
export function windTower(p: Part) {
  const u = p.w / 144,
    v = p.h / 200;
  const block = (y: number, w: number, h: number) =>
    M.Bodies.rectangle(p.x, p.y + (p.flip ? -y : y) * v, w * u, h * v);
  const tower = M.Body.create({
    parts: [block(hubY, 32, 32), block(28, 15, 106), block(89, 72, 20)],
  });
  M.Body.setCentre(tower, { x: p.x, y: p.y });
  return tower;
}

type Rotor = { angle: number; speed: number; wind: number; watts: number };
// A speed of one is the ordinary tunnel speed. Energy varies with speed squared.
const storedAtFullSpeed = 5;
export class WindTurbines {
  rotors = new Map<number, Rotor>();
  private mills = new Map<number, number[]>();
  catchMill(source: number, i: number) {
    if (!this.mills.has(source)) this.mills.set(source, []);
    this.mills.get(source)!.push(i);
  }
  private sources: number[] = [];
  constructor(parts: Part[]) {
    parts.forEach(({ kind }, i) => {
      if (kind === "windturbine")
        this.rotors.set(i, { angle: 0, speed: 0, wind: 0, watts: 0 });
      if (kind === "fan" || kind === "wind" || kind === "airnozzle")
        this.sources.push(i);
    });
  }
  voltage(i: number) {
    const speed = Math.abs(this.rotors.get(i)!.speed);
    return speed < 0.06 ? 0 : speed * 11;
  }
  // Resolve the current electrical load first. The wind then accelerates
  // the rotor for the next tick, even when the tower itself is pinned.
  step(r: Run) {
    if (!this.rotors.size && !this.mills.size) return;
    const { parts, bodies, circuit, power, gone } = r;
    for (const rotor of this.rotors.values()) rotor.wind = rotor.watts = 0;
    for (const j of this.sources) {
      if (!circuit.active[j] || gone.has(j)) continue;
      const source = parts[j],
        nozzle = source.kind === "airnozzle",
        flipped = nozzle && source.flip,
        pressure = nozzle ? r.air.pressure(j) : 0;
      const strength = (source.strength ?? 1) * (source.reverse ? -1 : 1);
      const hits: Rotor[] = [];
      for (const [i, rotor] of this.rotors) {
        if (gone.has(i)) continue;
        const p = parts[i],
          b = bodies[i],
          dy = ((hubY * p.h) / 200) * (p.flip ? -1 : 1);
        const x = b.position.x - dy * Math.sin(b.angle),
          y = b.position.y + dy * Math.cos(b.angle);
        const [across, along] = local(source, x, y);
        if (source.kind !== "wind") {
          if (!inJet(bodies, bodies[j], source.w, b, { x, y }, flipped))
            continue;
          const distance = flipped ? along : -along;
          rotor.wind +=
            strength *
            (nozzle ? 2 * pressure : power.level(j)) *
            (1.3 - (0.7 * distance) / jetReach);
        } else {
          if (Math.abs(across) > source.w / 2 || Math.abs(along) > source.h / 2)
            continue;
          rotor.wind += strength;
        }
        hits.push(rotor);
      }
      // Share each jet's available work across every rotor it reaches.
      // A nozzle spends compressed air in proportion to its pressure.
      const budget = nozzle
        ? 3 * pressure
        : source.kind === "fan" && circuit.sources[j].length
          ? 0.45 * power.volts[j] * power.amps[j]
          : 120;
      const mills = this.mills.get(j) ?? [];
      const share = budget / Math.max(1, hits.length + mills.length);
      for (const i of mills) power.supplyShaft(i, share);
      for (const rotor of hits) rotor.watts += share;
    }
    this.mills.clear();
    for (const [i, rotor] of this.rotors) {
      if (gone.has(i)) continue;
      const used = (power.volts[i] * power.amps[i]) / 120;
      const energy = Math.max(0, storedAtFullSpeed * rotor.speed ** 2 - used);
      const speed =
        Math.sign(rotor.speed) * Math.sqrt(energy / storedAtFullSpeed);
      const target = clamp(rotor.wind, -1.65, 1.65);
      const next = speed + (target - speed) * (target ? 0.032 : 0.013);
      const limit = Math.sqrt((energy + rotor.watts / 120) / storedAtFullSpeed);
      rotor.speed = clamp(next, -limit, limit);
      if (!target && Math.abs(rotor.speed) < 0.004) rotor.speed = 0;
      rotor.angle = (rotor.angle + rotor.speed * 0.035) % (2 * Math.PI);
    }
  }
}
