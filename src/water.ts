import M from "matter-js";
import { clamp, local } from "./builder.ts";
import { defs, rad, type Part } from "./registry.ts";
import { immersion } from "./integration.ts";
const { Vector: V, Body } = M;

// Invert the area under a horizontal cut through a rotated rectangle.
// At a corner the submerged region is triangular, then trapezoidal.
export function surface(w: number, h: number, angle: number, f: number) {
  const x = Math.abs(Math.sin(angle)) * w,
    y = Math.abs(Math.cos(angle)) * h;
  const small = Math.min(x, y),
    large = Math.max(x, y),
    a = Math.min(f, 1 - f);
  const depth =
    2 * a * large < small
      ? Math.sqrt(2 * a * small * large)
      : a * large + small / 2;
  return ((x + y) / 2 - depth) * (f < 0.5 ? 1 : -1);
}

export type Pool = Part & { surfaceY?: number };
export function inWater(q: Pool, x: number, y: number) {
  if (q.surfaceY !== undefined && y < q.surfaceY) return false;
  const [u, v] = local(q, x, y);
  return Math.abs(u) < q.w / 2 && Math.abs(v) < q.h / 2;
}
// Clip the footprint against four pool edges, accumulating signed triangle areas.
export function displaced(p: Part, pool: Pool) {
  const [x, y] = local(pool, p.x, p.y);
  const approx = immersion(p, pool, x, y);
  if (
    !approx ||
    (pool.surfaceY === undefined && (defs[p.kind].round || approx >= 1))
  )
    return { wet: approx, point: { x: p.x, y: p.y } };
  const center = { x, y };
  let poly = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([u, v]) =>
    V.add(
      center,
      V.rotate({ x: (p.w * u) / 2, y: (p.h * v) / 2 }, rad(p.a - pool.a)),
    ),
  );
  const planes = [
    [-1, 0, pool.w / 2],
    [1, 0, pool.w / 2],
    [0, -1, pool.h / 2],
    [0, 1, pool.h / 2],
  ];
  if (pool.surfaceY !== undefined)
    planes.push([
      -Math.sin(rad(pool.a)),
      -Math.cos(rad(pool.a)),
      pool.y - pool.surfaceY,
    ]);
  for (const [nx, ny, edge] of planes) {
    const result: M.Vector[] = [];
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i],
        b = poly[(i + 1) % poly.length],
        da = edge - nx * a.x - ny * a.y,
        db = edge - nx * b.x - ny * b.y;
      if (da >= 0) result.push(a);
      if (da < 0 !== db < 0)
        result.push(V.add(a, V.mult(V.sub(b, a), da / (da - db))));
    }
    poly = result;
  }
  let area = 0,
    sum = { x: 0, y: 0 };
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length],
      cross = V.cross(a, b);
    area += cross;
    sum = V.add(sum, V.mult(V.add(a, b), cross));
  });
  if (area < 1e-6) return { wet: 0, point: center };
  const point = V.add(
    { x: pool.x, y: pool.y },
    V.rotate(V.mult(sum, 1 / (3 * area)), rad(pool.a)),
  );
  return { wet: clamp(area / (2 * p.w * p.h), 0, 1), point };
}

export class Water {
  fill = new Map<M.Body, number>();
  dry = new Map<M.Body, number>();
  apply(p: Part, b: M.Body, pools: Part[], gravity: number) {
    let wet = 0,
      point = b.position,
      submerged = false;
    const vessel = ["bucket", "cart", "bin"].includes(p.kind);
    for (const pool of pools) {
      const hit = displaced(p, pool);
      if (hit.wet > wet) {
        wet = hit.wet;
        point = hit.point;
      }
      if (vessel && p.kind !== "bucket" && pool.kind === "pool" && hit.wet > 0)
        for (const sign of [-1, 1]) {
          const rim = V.add(
            b.position,
            V.rotate({ x: sign * p.w * 0.44, y: -p.h * 0.46 }, b.angle),
          );
          const [x, y] = local(pool, rim.x, rim.y);
          if (Math.abs(x) < pool.w / 2 && Math.abs(y) < pool.h / 2)
            submerged = true;
        }
    }
    if (vessel && p.kind !== "bucket") {
      const dry = this.dry.get(b) ?? b.mass;
      this.dry.set(b, dry);
      const old = this.fill.get(b) ?? 0;
      const fraction = clamp(
        old + (submerged ? 0.012 : Math.cos(b.angle) < 0.65 ? -0.024 : 0),
        0,
        1,
      );
      if (fraction !== old) {
        this.fill.set(b, fraction);
        Body.setMass(
          b,
          dry +
            Math.max(0, p.w - 20) * Math.max(0, p.h - 12) * 0.001 * fraction,
        );
      }
    }
    if (!wet) return;
    const displacedMass = vessel
      ? p.w * p.h * 0.001
      : Math.min(4 * b.mass, b.area * 0.001);
    Body.applyForce(b, point, {
      x: 0,
      y: -0.001 * gravity * displacedMass * wet,
    });
    Body.applyForce(b, b.position, {
      x: -b.velocity.x * 0.00018 * wet * b.mass,
      y: -b.velocity.y * 0.00024 * wet * b.mass,
    });
    Body.setAngularVelocity(b, b.angularVelocity * (1 - 0.045 * wet));
  }
}
