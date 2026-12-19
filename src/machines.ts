import { shielded } from "./interactions.ts";
import M from "matter-js";
import { type Part } from "./registry.ts";
import { local } from "./builder.ts";
const { Bodies, Body, Composite, Constraint } = M;
export function track(p: Part) {
  const { x, y, w, h } = p;
  const segments: M.Body[] = [];
  if (p.kind === "pipe") {
    for (const d of [-1, 1])
      segments.push(Bodies.rectangle(x, y + d * (h / 2 - 4), w, 8));
  } else {
    for (let i = 0; i < 16; i++) {
      const a = i / 8 - 1,
        b = a + 0.125;
      const left = h * 0.5 - 6 - (h - 12) * a * a,
        right = h * 0.5 - 6 - (h - 12) * b * b;
      segments.push(
        Bodies.rectangle(
          x + (w * (a + b)) / 4,
          y + (left + right) / 2,
          Math.hypot(w / 16, right - left) + 1,
          12,
          { angle: Math.atan2(right - left, w / 16) },
        ),
      );
    }
  }
  const b = Body.create({ parts: segments });
  Body.setCentre(b, { x, y });
  return b;
}
export class Machines {
  drops: M.Body[] = [];
  // Reuse the targets actually chosen by pursuit for the animals’ gaze.
  focus = new Map<number, Part>();
  lastHop = new Map<number, number>();
  grips = new Map<number, M.Constraint>();
  buckets = new Set<number>();
  pumps: number[] = [];
  containers: number[] = [];
  targets: number[] = [];
  constructor(ps: Part[]) {
    ps.forEach((p, i) => {
      if (p.kind === "pump") this.pumps.push(i);
      if (["bucket", "bin", "cart"].includes(p.kind)) this.containers.push(i);
      if (["cat", "claw", "mouse", "toy", "fish"].includes(p.kind))
        this.targets.push(i);
    });
  }
  step(
    world: M.World,
    ps: Part[],
    bs: M.Body[],
    on: boolean[],
    tick: number,
    gone: Set<number>,
    sound: (k: string, p: number, x?: number, mass?: number) => void,
  ) {
    this.focus.clear();
    for (const i of this.pumps) {
      if (!on[i] || tick % 12 !== 0) continue;
      const b = bs[i],
        p = ps[i],
        s = Math.sin(b.angle),
        c = Math.cos(b.angle);
      const drop = Bodies.circle(
        b.position.x - s * (p.h / 2 + 8),
        b.position.y + c * (p.h / 2 + 8),
        6,
        {
          density: 0.001,
          restitution: 0.08,
          friction: 0.02,
          frictionAir: 0.002,
        },
      );
      Body.setVelocity(drop, {
        x: -s * 4 * (p.strength ?? 1),
        y: c * 4 * (p.strength ?? 1),
      });
      drop.collisionFilter.category = 2;
      this.drops.push(drop);
      Composite.add(world, drop);
      if (this.drops.length > 64) Composite.remove(world, this.drops.shift()!);
    }
    for (const i of this.containers) {
      if (gone.has(i)) continue;
      if (this.buckets.has(i)) continue;
      if (
        this.drops.some((d) => {
          const [x, y] = local(ps[i], d.position.x, d.position.y);
          return (
            Math.abs(x) < ps[i].w / 2 - 10 && Math.abs(y) < ps[i].h / 2 - 10
          );
        })
      ) {
        this.buckets.add(i);
        sound("splash", 0.9, ps[i].x);
      }
    }
    for (const i of this.targets) {
      if (gone.has(i)) continue;
      const p = ps[i],
        b = bs[i],
        f = (p.strength ?? 1) * (p.reverse ? -1 : 1);
      if (p.kind === "claw") {
        const joint = this.grips.get(i);
        if (
          joint &&
          (!on[i] ||
            gone.has(joint.bodyB!.plugin.index) ||
            joint.bodyB!.mass > 12 * (p.strength ?? 1) ||
            M.Vector.magnitude(
              M.Vector.sub(joint.bodyB!.position, b.position),
            ) > 215)
        ) {
          Composite.remove(world, joint);
          this.grips.delete(i);
        }
        if (!joint && on[i]) {
          const j = ps.findIndex((q, j) => {
            if (
              j === i ||
              q.fixed ||
              gone.has(j) ||
              bs[j].isSensor ||
              bs[j].plugin.axle ||
              bs[j].mass > 12 * (p.strength ?? 1)
            )
              return false;
            const [x, y] = local(p, q.x, q.y);
            return Math.abs(x) < p.w / 2 && y > 0 && y < 190;
          });
          if (j >= 0) {
            const grip = Constraint.create({
              bodyA: b,
              bodyB: bs[j],
              length: (p.h + ps[j].h) / 2,
              stiffness: 0.045,
              damping: 0.15,
            });
            this.grips.set(i, grip);
            Composite.add(world, grip);
          }
        }
        continue;
      }
      if (p.kind === "cat" && !b.isStatic) {
        const mouse = ps.find(
          (m, id) =>
            m.kind === "mouse" &&
            !gone.has(id) &&
            Math.hypot(m.x - p.x, m.y - p.y) < 320,
        );
        const target =
          mouse ??
          ps.find(
            (q, j) =>
              q.kind === "yarn" &&
              !gone.has(j) &&
              !bs[j].isStatic &&
              Math.hypot(q.x - p.x, q.y - p.y) < 240 &&
              !shielded(bs, b, bs[j]),
          );
        if (target) {
          this.focus.set(i, target);
          on[i] = true;
          Body.applyForce(b, b.position, {
            x:
              b.mass * 0.002 * (Math.sign(target.x - p.x) * 3.5 - b.velocity.x),
            y: 0,
          });
        }
      }
      if (!on[i] || b.isStatic) continue;
      let speed = 0;
      if (p.kind === "mouse") {
        const cheese = ps.find((q, j) => q.kind === "cheese" && !gone.has(j));
        if (cheese) {
          this.focus.set(i, cheese);
          speed = Math.sign(cheese.x - p.x) * 3;
        }
      } else if (p.kind === "toy" && tick < 720) {
        if (tick === 1) sound("windup", 0.53, p.x);

        speed = 2 * f;
        if (tick % 90 === 5) {
          this.lastHop.set(i, tick);
          sound("step", 0.48, p.x);
          Body.setVelocity(b, { x: speed, y: -6 });
        }
      } else if (
        p.kind === "fish" &&
        ps.some(
          (q) =>
            q.kind === "pool" &&
            Math.abs(p.x - q.x) < q.w / 2 &&
            Math.abs(p.y - q.y) < q.h / 2,
        )
      ) {
        speed = 3 * Math.cos(tick * 0.023);
        Body.applyForce(b, b.position, {
          x: 0,
          y: Math.sin(tick * 0.04) * b.mass * 0.0004,
        });
      }
      if (speed) {
        Body.setAngularVelocity(b, -Math.sin(b.angle) * 0.15);
        Body.applyForce(b, b.position, {
          x: b.mass * 0.003 * (speed - b.velocity.x),
          y: 0,
        });
      }
    }
  }
}
