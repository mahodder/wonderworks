import { beadJoint } from "./chain-solver.ts";
import M from "matter-js";
import type { Link, Part } from "./registry.ts";
import { anchor, offset } from "./sockets.ts";
import { ropePath } from "./precision.ts";
export class Chains {
  links = new Map<Link, M.Body[]>();
  joints = new Map<Link, M.Constraint[]>();
  constructor(ps: Part[], bs: M.Body[], world: M.World) {
    ps.forEach((p, i) =>
      p.links?.forEach((l) => {
        const flex =
          l.type === "rope" && l.flex && !["winch", "pulley"].includes(p.kind);
        if (l.type !== "chain" && !flex) return;
        const a = bs[i],
          b = bs[l.to],
          start = anchor(p, l.from),
          end = anchor(ps[l.to], l.end);
        const d = M.Vector.magnitude(M.Vector.sub(end, start)),
          length = flex ? (l.length ?? d) : d;
        const n = Math.min(
          64,
          Math.max(2, Math.ceil(length / (flex ? 8 : 11))),
        );
        const path = ropePath(start, end, length);
        const beads: M.Body[] = [],
          joints: M.Constraint[] = [];
        // Exclude attached endpoints from the little links, never the scenery.
        for (const body of [a, b])
          body.collisionFilter.mask = (body.collisionFilter.mask ?? -1) & ~4;
        for (let j = 1; j < n; j++) {
          const t = (j / n) * (path.length - 1),
            k = Math.floor(t);
          const point = M.Vector.add(
            path[k],
            M.Vector.mult(M.Vector.sub(path[k + 1], path[k]), t - k),
          );
          const bead = M.Bodies.circle(point.x, point.y, flex ? 4 : 6, {
            density: flex ? 0.00065 : 0.0025,
            friction: 0.35,
            frictionAir: 0.012,
            collisionFilter: { category: 4, mask: 1 },
          });
          beads.push(bead);
          M.Composite.add(world, bead);
        }
        const bodies = [a, ...beads, b];
        for (let j = 0; j < n; j++) {
          const joint = M.Constraint.create({
            bodyA: bodies[j],
            bodyB: bodies[j + 1],
            pointA: j === 0 ? offset(p, l.from) : undefined,
            pointB: j === n - 1 ? offset(ps[l.to], l.end) : undefined,
            length: Math.max(length / n, 1),
            stiffness: flex ? 0.78 * (l.tension ?? 1) : 0.94,
            damping: 0.04,
          });
          if (j > 0 && j < n - 1) Object.assign(joint, { [beadJoint]: true });
          joints.push(joint);
          M.Composite.add(world, joint);
        }
        this.links.set(l, bodies);
        this.joints.set(l, joints);
      }),
    );
  }
  points(l: Link, ps: Part[]) {
    const bs = this.links.get(l)!;
    return [
      anchor(ps[bs[0].plugin.index], l.from),
      ...bs.slice(1, -1).map((b) => b.position),
      anchor(ps[l.to], l.end),
    ];
  }
  remove(l: Link, world: M.World) {
    for (const j of this.joints.get(l) ?? []) M.Composite.remove(world, j);
    for (const b of this.links.get(l)?.slice(1, -1) ?? [])
      M.Composite.remove(world, b);
    this.links.delete(l);
    this.joints.delete(l);
  }
}
export function chainArt(
  c: CanvasRenderingContext2D,
  a: M.Vector,
  b: M.Vector,
  bs?: M.Vector[],
) {
  const points = bs ?? [a, b];
  let linkIndex = 0;
  for (let i = 1; i < points.length; i++) {
    const start = points[i - 1],
      end = points[i],
      dx = end.x - start.x,
      dy = end.y - start.y,
      d = Math.hypot(dx, dy);
    c.save();
    c.translate(start.x, start.y);
    c.rotate(Math.atan2(dy, dx));
    const n = Math.max(1, Math.round(d / 13));
    for (let j = 0; j < n; j++) {
      const thin = linkIndex++ % 2,
        x = ((j + 0.5) * d) / n,
        rx = (d / n) * 0.64,
        ry = thin ? 2 : 5;
      c.beginPath();
      c.ellipse(x, 0, rx, ry, 0, 0, 7);
      for (const [col, w] of [
        ["#33232c", 6],
        [thin ? "#68899f" : "#afcfe0", 3.4],
      ] as const) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.stroke();
      }
      const light = -Math.atan2(dy, dx) - 2;
      c.beginPath();
      c.ellipse(x, 0, rx, ry, 0, light - 0.9, light + 0.9);
      c.lineWidth = 1.5;
      c.strokeStyle = "#fff7dc";
      c.stroke();
    }
    c.restore();
  }
}
