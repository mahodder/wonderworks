import { inWater } from "./water.ts";
import M from "matter-js";
import type { Run } from "./physics.ts";
import { instruments, type Part } from "./registry.ts";
export const pets = new Set(["mouse", "fish", "cat", "duck"]);
export const idleParts = new Set([...pets, "balloon", "blackhole", "candle"]);
export type Pose = {
  listenUntil?: number;
  interest?: number;
  lookY?: number;
  turn?: number;
  entered?: number;
  pushing?: number;
  lastBat?: number;
  offset?: number;
  facing: number;
  stride: number;
  wake: number;
  call: number;
  wet: boolean;
  running: boolean;
};
export class Living {
  poses = new Map<number, Pose>();
  music: number[] = [];
  awakened = new Set<number>();
  pools: number[] = [];
  constructor(ps: Part[]) {
    ps.forEach((p, i) => {
      if (
        ["bell", "keys", "speaker", "airwhistle"].includes(p.kind) ||
        Object.hasOwn(instruments, p.kind)
      )
        this.music.push(i);
      if (p.kind === "pool") this.pools.push(i);
      if (pets.has(p.kind) || ["robot", "train", "toy"].includes(p.kind))
        this.poses.set(i, {
          ...(p.kind === "cat" ? { offset: (i * 0.731) % 3 } : {}),
          facing: 1,
          stride: 0,
          wake: -1000,
          call: -1000,
          wet: false,
          running: false,
        });
    });
  }
  react(r: Run, prev: boolean[]) {
    for (const [i, a] of this.poses) {
      if (r.parts[i].kind !== "cat" || r.gone.has(i)) continue;
      const b = r.bodies[i];
      // Listen to simulation events even when muted. Only a real bump counts as a puzzle hit.
      if (
        this.music.some(
          (j) =>
            !r.gone.has(j) &&
            ((r.parts[j].kind !== "keys" && r.circuit.active[j] && !prev[j]) ||
              r.bursts.get(j) === r.ticks - 1 ||
              r.notes.get(j)?.at === r.ticks - 1) &&
            Math.hypot(
              r.parts[j].x - b.position.x,
              r.parts[j].y - b.position.y,
            ) < 240,
        )
      )
        a.listenUntil = r.ticks + 180;
      if ((a.listenUntil ?? 0) > r.ticks) r.circuit.active[i] = true;
      if (r.circuit.active[i]) this.awakened.add(i);
      if (b.isStatic || r.ticks - (a.lastBat ?? -1000) < 90) continue;
      for (const { other } of r.contacts.get(b) ?? []) {
        const j = other.plugin.index;
        if (other.isStatic || r.gone.has(j) || r.parts[j]?.kind !== "yarn")
          continue;
        const dir = Math.sign(other.position.x - b.position.x) || a.facing;
        M.Body.setVelocity(other, { x: dir * 5, y: -4 });
        M.Body.setAngularVelocity(other, dir * 0.16);
        a.lastBat = r.ticks;
        r.sound("paw", 0.52, b.position.x);
        break;
      }
    }
  }
  update(r: Run) {
    for (const [i, a] of this.poses) {
      if (r.gone.has(i)) continue;
      const p = r.parts[i],
        b = r.bodies[i],
        k = p.kind;
      const vx = b.velocity.x;
      if (Math.abs(vx) > 0.17) {
        if (a.facing !== Math.sign(vx)) a.turn = r.ticks;
        a.facing = Math.sign(vx);
      }
      if (k === "mouse" || k === "cat") {
        const target = r.machines.focus.get(i);
        const distance = target
          ? Math.hypot(target.x - p.x, target.y - p.y)
          : Infinity;
        const near = target
          ? Math.max(0, 1 - (distance - (p.w + target.w) / 2) / 150)
          : 0;
        const prior = a.interest ?? 0;
        a.interest = (a.interest ?? 0) * 0.86 + 0.14 * Math.min(1, near);
        if (
          k === "mouse" &&
          prior < 0.52 &&
          a.interest >= 0.52 &&
          r.ticks - a.call > 180
        ) {
          r.sound("squeak", 0.43, p.x);
          a.call = r.ticks;
        }
        a.lookY =
          (a.lookY ?? 0) * 0.86 +
          0.14 * (target ? (target.y - p.y) / Math.max(1, distance) : 0);
      }
      a.stride += Math.abs(vx) * 0.05;
      const on = r.circuit.active[i];
      if ((k === "cat" || k === "robot") && on && !a.running) {
        if (r.ticks - a.wake > 120)
          r.sound(k === "cat" ? "mrrp" : "pip", 0.48, p.x);
        a.wake = r.ticks;
      }
      if (
        k === "train" &&
        on &&
        !b.isStatic &&
        !a.running &&
        r.ticks - a.call > 180
      ) {
        r.sound("whistle", 0.54, p.x);
        a.call = r.ticks;
      }
      if (k === "duck" || k === "fish") {
        const wet =
          r.reservoirs.pools.some(
            (q) => inWater(q, p.x, p.y) || inWater(q, p.x, p.y + p.h / 2),
          ) ||
          this.pools.some((j) => {
            const q = r.parts[j];
            return (
              !r.gone.has(j) &&
              r.circuit.active[j] &&
              (inWater(q, p.x, p.y) || inWater(q, p.x, p.y + p.h / 2))
            );
          });
        if (
          k === "duck" &&
          r.ticks - a.call > 210 &&
          ((wet && !a.wet) || r.ticks === 42 || r.ticks % 720 === 0)
        ) {
          a.call = r.ticks;
          r.sound("quack", 0.56, p.x);
        }
        if (wet && !a.wet) {
          if (k === "fish" && r.ticks - (a.entered ?? -1000) > 120)
            r.sound("bubble", 0.34, p.x);
          a.entered = r.ticks;
        }
        a.wet = wet;
      }
      if (k === "toy") a.call = r.machines.lastHop.get(i) ?? -1000;
      if (k === "robot") {
        const blocked =
          on &&
          !b.isStatic &&
          Math.abs(vx) < 0.25 &&
          r.contacts.get(b)?.some((q) => Math.abs(q.normal.x) > 0.75);
        a.pushing = blocked
          ? Math.min(1, (a.pushing ?? 0) + 0.035)
          : Math.max(0, (a.pushing ?? 0) - 0.07);
      }
      if (
        k === "robot" &&
        on &&
        (!a.running || Math.abs(vx) > 0.2) &&
        r.ticks - a.call > 48
      ) {
        a.call = r.ticks;
        if (!a.running) r.sound("windup", 0.45, p.x);
        r.sound("step", 0.41, p.x);
        r.sound("servo", 0.35, p.x);
      }
      a.running = on;
    }
  }
}
