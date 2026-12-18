import type { Run } from "./physics.ts";
import type { Part } from "./registry.ts";
export const pets = new Set(["mouse", "fish", "cat", "duck"]);
export const idleParts = new Set([...pets, "balloon", "blackhole", "candle"]);
export type Pose = {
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
  pools: number[] = [];
  constructor(ps: Part[]) {
    ps.forEach((p, i) => {
      if (p.kind === "pool") this.pools.push(i);
      if (pets.has(p.kind) || ["robot", "train"].includes(p.kind))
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
  update(r: Run) {
    for (const [i, a] of this.poses) {
      if (r.gone.has(i)) continue;
      const p = r.parts[i],
        b = r.bodies[i],
        k = p.kind;
      const vx = b.velocity.x;
      if (Math.abs(vx) > 0.17) a.facing = Math.sign(vx);
      a.stride += Math.abs(vx) * 0.05;
      const on = r.circuit.active[i];
      if (k === "cat" && on && !a.running) a.wake = r.ticks;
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
        const wet = this.pools.some((j) => {
          const q = r.parts[j];
          return (
            !r.gone.has(j) &&
            Math.abs(p.x - q.x) < q.w / 2 &&
            Math.abs(p.y - q.y) < (q.h + p.h) / 2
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
        a.wet = wet;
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
