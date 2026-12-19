import { refract, opposed, white } from "./prism.ts";
import { boundary, curveHit, indices, masks, right } from "./light.ts";
import { throat } from "./science.ts";
import { rad, type Part } from "./registry.ts";
import M from "matter-js";
import { laserEntry, reach } from "./black-hole.ts";
import type { Run } from "./physics.ts";

// A straight stretch needs only one collision pass. Inside a field, sample
// short chords and use exactly those same vertices for the painted beam.
export type Ray = {
  recombined?: boolean;
  source: number;
  energy: number;
  polar?: number;
  points: M.Vector[];
  band: number;
  target: number;
  length: number;
};
type Start = {
  recombined?: boolean;
  energy: number;
  polar?: number;
  origin: M.Vector;
  heading: M.Vector;
  band: number;
  ignore: number;
  remaining: number;
};
const optics = new Set([
  "lens",
  "mirror",
  "splitter",
  "prism",
  "grating",
  "filter",
  "polarizer",
  "concave",
  "convex",
  "fibre",
]);
function axis(p: Part) {
  const angle =
    rad(p.a) + (p.kind !== "mirror" && p.kind !== "splitter" ? Math.PI / 2 : 0);
  return { x: Math.cos(angle), y: Math.sin(angle) };
}
export function traceLaser(
  r: Run,
  source: M.Body,
  heading: M.Vector,
  seed?: { band: number; energy: number; remaining: number },
) {
  const holes = r.holes.ids
    .filter((i) => r.circuit.active[i])
    .map((i) => ({ i, p: r.parts[i], radius: reach(r.parts[i]) }));
  const solids = M.Composite.allBodies(r.engine.world).filter(
    (b) =>
      b !== source &&
      (!b.isSensor || r.parts[b.plugin.index]?.kind === "pool") &&
      !r.gone.has(b.plugin.index),
  );
  function segment(start: Start) {
    let normal: M.Vector | undefined;
    const points = [{ ...start.origin }];
    let length = 0,
      dir = start.heading,
      target = -1;
    // Limit the path even if several fields keep redirecting the beam.
    while (length < start.remaining - 1e-7) {
      const origin = points[points.length - 1];
      let step = start.remaining - length,
        bend = 0;
      for (const { p, radius } of holes) {
        const dx = p.x - origin.x,
          dy = p.y - origin.y,
          d = Math.hypot(dx, dy);
        if (d > radius + 1e-6) {
          const entry = laserEntry(p, origin, dir, radius);
          if (entry > 1e-6) step = Math.min(step, entry);
          continue;
        }
        step = Math.min(step, radius / 40);
        // Only the component perpendicular to the ray changes its direction.
        const side = (dir.x * dy - dir.y * dx) / (d || 1);
        bend +=
          (side * (p.strength ?? 1) * 1.15 * (1 - d / radius) ** 2) / radius;
      }
      if (bend) dir = M.Vector.rotate(dir, bend * step);
      let distance = step,
        hit = false;
      for (const { i, p } of holes) {
        const entry = laserEntry(p, origin, dir);
        if (entry <= distance) {
          distance = entry;
          target = i;
          hit = true;
        }
      }
      // Check the live throat on each chord, including a beam curved by gravity.
      for (const i of r.science.routes.keys()) {
        const gate = r.parts[i],
          radius = throat(gate);
        if (
          i === start.ignore &&
          M.Vector.magnitude(M.Vector.sub(origin, gate)) <= radius + 1e-6
        )
          continue;
        const entry = laserEntry(gate, origin, dir, radius);
        if (entry < distance) {
          distance = entry;
          target = i;
          hit = true;
        }
      }
      const ex = origin.x + dir.x * distance,
        ey = origin.y + dir.y * distance;
      const left = Math.min(origin.x, ex),
        right = Math.max(origin.x, ex),
        top = Math.min(origin.y, ey),
        bottom = Math.max(origin.y, ey);
      for (const body of solids) {
        const id = body.plugin.index;
        if (id === start.ignore && !indices[r.parts[id]?.kind]) continue;
        const { min, max } = body.bounds;
        if (max.x < left || min.x > right || max.y < top || min.y > bottom)
          continue;
        // Optical surfaces lie on the marked centre line of each housing.
        const part = r.parts[id];
        if (part && (part.kind === "concave" || part.kind === "convex")) {
          const arc = curveHit(part, origin, dir, distance);
          if (arc) {
            distance = arc.distance;
            normal = arc.normal;
            target = id;
            hit = true;
          }
          continue;
        }
        if (
          part &&
          optics.has(part.kind) &&
          part.kind !== "polarizer" &&
          part.kind !== "fibre"
        ) {
          const tangent = axis(part),
            delta = M.Vector.sub(body.position, origin);
          const det = M.Vector.cross(dir, tangent);
          if (Math.abs(det) < 1e-9) continue;
          const t = M.Vector.cross(delta, tangent) / det,
            along = M.Vector.cross(delta, dir) / det;
          const span =
            part.kind !== "mirror" && part.kind !== "splitter"
              ? part.h
              : part.w;
          if (t > 1e-6 && t <= distance && Math.abs(along) <= span / 2) {
            distance = t;
            target = id;
            hit = true;
          }
          continue;
        }
        // Use the individual convex pieces so open hatches remain transparent.
        for (
          let j = body.parts.length > 1 ? 1 : 0;
          j < body.parts.length;
          j++
        ) {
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
              target = body.plugin.index;
              hit = true;
            }
          }
        }
      }
      points.push({
        x: origin.x + dir.x * distance,
        y: origin.y + dir.y * distance,
      });
      length += distance;
      if (hit) break;
    }
    return { length, target, points, dir, normal };
  }
  const index = source.plugin.index;
  const emitter = r.parts[index],
    torch = emitter.kind === "flashlight";
  const pending: Start[][] = Array.from({ length: torch ? 13 : 1 }, (_, i) => [
    {
      origin: source.position,
      heading: torch
        ? M.Vector.rotate(heading, (i - 6) * 0.043 * (emitter.strength ?? 1))
        : heading,
      band: seed?.band ?? emitter.band ?? 0,
      ignore: -1,
      remaining: seed?.remaining ?? 3200,
      energy:
        seed?.energy ??
        (emitter.intensity ?? 1) * (torch ? 0.42 : 1) * r.power.level(index),
    },
  ]);
  const rays: Ray[] = [];
  // Breadth first keeps both arms visible in mirror loops and splitter networks.
  for (let n = 0; n < pending.length && rays.length < 48; n++) {
    // Only siblings from a single white split can reunite. Trace all three
    // before sending any onward, so a blocked branch cannot create white.
    const group = pending[n].slice(0, 48 - rays.length);
    const hits = group.map(segment);
    const second = r.parts[hits[0].target];
    const combine =
      group.length === 3 &&
      second &&
      opposed(r.parts[group[0].ignore], second) &&
      hits.every(
        (hit, i) =>
          hit.target === hits[0].target &&
          M.Vector.dot(hit.dir, group[i].heading) > 0.99999,
      );
    for (const [i, start] of group.entries()) {
      const { length, target, points, dir, normal } = hits[i];
      const p = r.parts[target];
      rays.push({
        ...(start.recombined ? { recombined: true } : {}),
        source: index,
        points,
        band: start.band,
        target,
        length,
        energy: start.energy,
        polar: start.polar,
      });
      const remaining = start.remaining - length;
      if (!p || remaining < 0.01 || start.energy < 0.002) continue;
      // Restart at the outlet, leaving no painted or collidable line across the jump.
      // Each hop spends a branch slot and inherits the remaining path and colour.
      if (p.kind === "blackhole" || p.kind === "wormhole") {
        const exit =
          p.kind === "blackhole" ? r.science.outlet(r, target) : undefined;
        const out = exit?.out ?? r.science.routes.get(target);
        if (out !== undefined)
          pending.push([
            {
              ...start,
              origin: r.bodies[out].position,
              heading: exit?.direction ?? dir,
              band: start.band,
              ignore: out,
              remaining,
            },
          ]);
        continue;
      }
      if (!optics.has(p.kind) && !indices[p.kind]) continue;
      const origin = points[points.length - 1],
        tangent = axis(p);
      const send = (
        heading: M.Vector,
        band = start.band,
        factor = 0.97,
        polar = start.polar,
      ) => {
        const energy = start.energy * factor;
        if (energy > 0.0001)
          pending.push([
            { origin, heading, band, remaining, ignore: target, energy, polar },
          ]);
      };
      if (indices[p.kind] && normal)
        send(boundary(dir, normal, indices[p.kind]), start.band, 0.96);
      else if ((p.kind === "concave" || p.kind === "convex") && normal)
        send(
          M.Vector.sub(
            dir,
            M.Vector.mult(normal, 2 * M.Vector.dot(dir, normal)),
          ),
        );
      else if (p.kind === "filter") {
        const band = p.band ?? 0;
        if (masks[start.band] & masks[band])
          send(dir, band, start.band === white ? 1 / 3 : 0.9);
      } else if (p.kind === "polarizer") {
        const angle = rad(p.a + (p.polar ?? 0));
        send(
          dir,
          start.band,
          start.polar === undefined ? 0.5 : Math.cos(angle - start.polar) ** 2,
          angle,
        );
      } else if (p.kind === "grating") {
        send(dir, start.band, 0.34);
        for (const sign of [-1, 1])
          for (const band of [0, 1, 2])
            if (masks[start.band] & masks[band]) {
              send(
                M.Vector.rotate(
                  dir,
                  sign * [0.42, 0.32, 0.24][band] * (p.strength ?? 1),
                ),
                band,
                start.band === white ? 0.1 : 0.3,
              );
            }
      } else if (p.kind === "fibre") {
        const out = r.actions.fibres.get(target);
        if (out !== undefined && !r.gone.has(out)) {
          const end = r.parts[out];
          pending.push([
            {
              ...start,
              origin: { x: end.x, y: end.y },
              heading: right(end),
              remaining,
              ignore: out,
              energy: start.energy * 0.9,
            },
          ]);
        }
      } else if (p.kind === "mirror" || p.kind === "splitter") {
        const share = p.kind === "splitter" ? (p.split ?? 0.5) : 1;
        if (share < 1) send(dir, start.band, 1 - share);
        send(
          M.Vector.sub(
            M.Vector.mult(tangent, 2 * M.Vector.dot(dir, tangent)),
            dir,
          ),
          start.band,
          share * 0.98,
        );
      } else if (p.kind === "prism") {
        if (combine) {
          if (i === 1) {
            const budget = Math.min(
              ...hits.map((h, j) => group[j].remaining - h.length),
            );
            if (budget > 0.01)
              pending.push([
                {
                  origin,
                  heading: refract(p, dir, start.band),
                  energy: start.energy * 2.9,
                  recombined: true,
                  polar: start.polar,
                  band: white,
                  remaining: budget,
                  ignore: target,
                },
              ]);
          }
        } else if (start.band >= white) {
          pending.push(
            [0, 1, 2]
              .filter((b) => masks[start.band] & masks[b])
              .map((band) => ({
                energy: start.energy / (start.band === white ? 3 : 2),
                polar: start.polar,
                origin,
                heading: refract(p, dir, band),
                band,
                remaining,
                ignore: target,
              })),
          );
        } else send(refract(p, dir, start.band));
      } else {
        const offset = M.Vector.dot(M.Vector.sub(origin, p), tangent);
        const focal = (p.h * 1.4) / (p.strength ?? 1);
        const normal = M.Vector.perp(tangent);
        const forward = Math.abs(M.Vector.dot(dir, normal));
        send(
          M.Vector.normalise(
            M.Vector.add(
              dir,
              M.Vector.mult(
                tangent,
                ((p.reverse ? 1 : -1) * offset * forward) / focal,
              ),
            ),
          ),
        );
      }
    }
  }
  return rays;
}
