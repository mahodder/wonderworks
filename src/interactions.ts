import M from "matter-js";
import { clamp } from "./builder.ts";
import type { Run } from "./physics.ts";
import { defs, type Part } from "./registry.ts";
const { Body, Vector: V } = M;

// Ray distance and surface normal are shared by light and the steam jet.
export function surfaceHit(
  body: M.Body,
  origin: M.Vector,
  dir: M.Vector,
  distance: number,
) {
  let normal: M.Vector | undefined;
  // Use the individual convex pieces so open hatches remain transparent.
  for (let j = body.parts.length > 1 ? 1 : 0; j < body.parts.length; j++) {
    const vs = body.parts[j].vertices;
    for (let i = 0; i < vs.length; i++) {
      const a = vs[i],
        b = vs[(i + 1) % vs.length];
      const x = a.x - origin.x,
        y = a.y - origin.y,
        dx = b.x - a.x,
        dy = b.y - a.y;
      const cross = dir.x * dy - dir.y * dx;
      if (!cross) continue;
      const t = (x * dy - y * dx) / cross,
        u = (x * dir.y - y * dir.x) / cross;
      if (t > 1e-5 && t <= distance && u >= 0 && u <= 1) {
        normal = M.Vector.normalise({ x: dy, y: -dx });
        distance = t;
      }
    }
  }
  if (normal) return { distance, normal };
}

// Only solid, active scenery between the source and target can shield a ray.
export function shield(
  bs: M.Body[],
  source: M.Body,
  target: M.Body,
  point = target.position,
) {
  const obstacles = bs.filter(
    (o) =>
      o !== source &&
      o !== target &&
      o.isStatic &&
      !o.isSensor &&
      o.collisionFilter.mask,
  );
  // A hit on one side of a compound basket belongs to the whole toy.
  return M.Query.ray(obstacles, source.position, point)[0]?.bodyA.parent;
}

export function shielded(...args: Parameters<typeof shield>) {
  return !!shield(...args);
}

export const jetReach = 260;
export function inJetPath(
  fan: M.Body,
  width: number,
  point: M.Vector,
  flip = false,
) {
  const d = V.rotate(V.sub(point, fan.position), -fan.angle);
  if (flip) d.y *= -1;
  return d.y < 0 && d.y > -jetReach && Math.abs(d.x) <= width / 2;
}

export function inJet(
  bs: M.Body[],
  fan: M.Body,
  width: number,
  target: M.Body,
  point = target.position,
  flip = false,
) {
  return (
    inJetPath(fan, width, point, flip) && !shielded(bs, fan, target, point)
  );
}

function airResponse(width: number, mass: number) {
  return clamp(Math.sqrt((width * 0.075) / mass), 0.23, 2.4);
}

export function exposure(p: Part, b: M.Body, axis: M.Vector) {
  const along = V.rotate(axis, -b.angle);
  const width = defs[p.kind].round
    ? p.w
    : Math.abs(along.x) * p.h + Math.abs(along.y) * p.w;
  return airResponse(width, b.mass);
}

export function traction(r: Run, i: number, target: number) {
  const b = r.bodies[i];
  if (b.isStatic) return;
  const support = r.contacts
    .get(b)
    ?.find(
      ({ normal }) =>
        normal.y < -0.4 &&
        V.dot(normal, { x: Math.sin(b.angle), y: -Math.cos(b.angle) }) > 0.55,
    );
  if (!support) return;
  const { normal, other } = support,
    axis = V.perp(normal);
  const speed = V.dot(V.sub(b.velocity, other.velocity), axis);
  const grip = Math.min(1, Math.sqrt(other.friction / 0.25));
  const train = r.parts[i].kind === "train";
  const lean = V.cross({ x: Math.cos(b.angle), y: Math.sin(b.angle) }, axis);
  Body.setAngularVelocity(b, b.angularVelocity * 0.3 + lean * 0.14);
  const force = V.mult(
    axis,
    clamp((target - speed) * (train ? 0.003 : 0.00065), -0.006, 0.006) *
      grip *
      Math.min(b.mass, 14),
  );
  Body.applyForce(b, b.position, force);
  if (!other.isStatic) Body.applyForce(other, other.position, V.neg(force));
}

const magnets = new Set(["magnet", "electro", "north", "south"]);
const steel = new Set(["beam", "steel", "wheel", "flywheel", "gear", "robot"]);
function pole(p: Part) {
  return p.kind === "south" || p.reverse ? -1 : 1;
}
export function magnetic(r: Run, i: number, j: number) {
  const p = r.parts[i],
    q = r.parts[j],
    a = r.bodies[i],
    b = r.bodies[j];
  const pair = magnets.has(q.kind);
  if (
    (!pair && !steel.has(q.kind)) ||
    (pair && (j < i || !r.circuit.active[j])) ||
    (a.isStatic && b.isStatic)
  )
    return;
  const d = V.sub(b.position, a.position),
    dist = V.magnitude(d);
  if (dist >= 210 || dist < 1) return;
  const strength = (k: number) =>
    (r.parts[k].strength ?? 1) *
    (r.parts[k].kind === "electro" ? r.power.volts[k] / 10 : 1);
  const sign = pair ? -pole(p) * pole(q) : p.kind === "magnet" ? pole(p) : 1;
  const taper = Math.min(1, (210 - dist) / 8);
  const gain =
    (1.52 - 0.9 * (dist / 210) ** 2) * taper * taper * (3 - 2 * taper);
  const mass = Math.min(16, 1 / (a.inverseMass + b.inverseMass));
  const size =
    0.002 *
    mass *
    gain *
    sign *
    Math.min(6, strength(i) * (pair ? strength(j) : 1));
  // Pull nearer the exposed end of an elongated steel beam.
  const arm = V.rotate({ x: 1, y: 0 }, b.angle);
  const point =
    q.kind === "beam"
      ? V.add(
          b.position,
          V.mult(arm, clamp(-V.dot(arm, d), -q.w * 0.4, q.w * 0.4)),
        )
      : b.position;
  const f = V.mult(V.normalise(V.sub(point, a.position)), size);
  if (!a.isStatic) Body.applyForce(a, a.position, f);
  if (!b.isStatic) Body.applyForce(b, point, V.neg(f));
}

export function balloonLift(p: Part, b: M.Body, gravity: number) {
  const lift =
    defs.balloon.density *
    b.area *
    (p.w / 56) *
    Math.max(0.00145, gravity * 0.001 + 0.00045);
  return Math.min(lift, b.mass * 0.007);
}

export function machinery(r: Run) {
  const { parts, bodies } = r;
  parts.forEach((p, i) => {
    if (r.gone.has(i)) return;
    const b = bodies[i],
      k = p.kind;
    if (k === "balloon" && !b.isStatic && !r.fields.weightless.has(b)) {
      Body.applyForce(b, b.position, {
        x: 0,
        y: -balloonLift(p, b, r.engine.gravity.y),
      });
    }
    if (!r.circuit.active[i]) return;
    const factor =
      (p.strength ?? 1) *
      (p.reverse ? -1 : 1) *
      (k === "airnozzle"
        ? 2 * r.air.pressure(i)
        : k === "belt" || k === "fan"
          ? r.power.level(i)
          : 1);
    if (["car", "robot", "train"].includes(k))
      traction(
        r,
        i,
        (k === "car" ? 6 : k === "robot" ? 2 : 4) *
          factor *
          (r.circuit.backwards.has(i) ? -1 : 1),
      );
    if (!magnets.has(k) && !["belt", "fan", "airnozzle", "bin"].includes(k))
      return;
    const axis = { x: Math.cos(b.angle), y: Math.sin(b.angle) },
      up = V.perp(axis, k !== "airnozzle" || !p.flip);
    if (k === "fan" || k === "airnozzle") {
      const blow = (o: M.Body) => {
        if (!inJet(bodies, b, p.w, o, o.position, k === "airnozzle" && p.flip))
          return;
        Body.applyForce(o, o.position, V.mult(up, 0.0025 * factor * o.mass));
      };
      for (const { b: slat, wood } of r.materials.shards) if (wood) blow(slat);
      for (const drop of r.machines.drops) blow(drop);

      const push = (o: M.Body, part?: Part) => {
        if (!inJet(bodies, b, p.w, o, o.position, k === "airnozzle" && p.flip))
          return;
        // Foam balls and corks are temporary circles with no editable part.
        const response = part
          ? exposure(part, o, up)
          : airResponse(2 * (o.circleRadius ?? 0), o.mass);
        const height = V.dot(V.sub(o.position, b.position), up);
        const air = factor * (1.3 - (0.7 * height) / jetReach) * response;
        if (part?.kind === "windmill") {
          r.wind.catchMill(i, o.plugin.index);
          Body.setAngularVelocity(o, clamp(0.07 * air, -0.26, 0.26));
        }
        Body.applyForce(o, o.position, V.mult(up, 0.002 * o.mass * air));
      };
      for (const [body, parcel] of r.factory.loose) push(body, parcel);
      for (const { body } of r.actions.balls) push(body);
      bodies.forEach((o, j) => {
        if (i !== j && !r.gone.has(j) && !o.isStatic) push(o, parts[j]);
      });
      return;
    }
    if (k === "belt") {
      for (const { other: o, normal } of r.contacts.get(b) ?? []) {
        if (o.isStatic || V.dot(normal, up) > -0.75) continue;
        const slip = 5 * factor - V.dot(V.sub(o.velocity, b.velocity), axis);
        const grip = Math.min(1, Math.sqrt((b.friction * o.friction) / 0.06));
        const force = V.mult(
          axis,
          clamp(slip, -10, 10) * 0.001 * grip * Math.min(o.mass, 12),
        );
        const at = o.circleRadius
          ? V.sub(o.position, V.mult(up, o.circleRadius * 0.12))
          : o.position;
        Body.applyForce(o, at, force);
        if (!b.isStatic) Body.applyForce(b, b.position, V.neg(force));
      }
      return;
    }
    bodies.forEach((o, j) => {
      if (i === j || r.gone.has(j)) return;
      if (magnets.has(k)) {
        magnetic(r, i, j);
        return;
      }
      if (o.isStatic) return;
      const d = V.sub(o.position, b.position),
        x = V.dot(d, axis),
        height = V.dot(d, up);
      if (k === "bin") {
        if (Math.abs(x) < p.w / 2 - 10 && Math.abs(height) < p.h / 2 - 4)
          r.caught.add(j);
        // A ball must actually descend past the lip. A ball resting beside
        // the basket, or passing underneath it, isn't an attempted catch.
        else if (
          b.isStatic &&
          height > 0 &&
          height < p.h / 2 &&
          Math.abs(x) > p.w / 2 &&
          Math.abs(x) < p.w / 2 + parts[j].w &&
          V.dot(o.velocity, up) < 0 &&
          !r.caught.has(j) &&
          defs[parts[j].kind].group === "Balls" &&
          parts[j].kind !== "balloon"
        ) {
          const first = r.trails.paths.get(j)?.[0];
          if (first && V.dot(V.sub(first, b.position), up) > p.h / 2)
            r.nearMiss = { ball: j, bin: i };
        }
        return;
      }
    });
  });
}
