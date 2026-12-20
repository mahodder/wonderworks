import { windTower } from "./wind.ts";
import M from "matter-js";
import { plungerBody } from "./actions.ts";
import { track } from "./machines.ts";
import { restoreMotion } from "./motion.ts";
import { defs, rad, zones, drives, type Part, type Link } from "./registry.ts";
import type { Chains } from "./chain.ts";
const { Bodies, Body, Composite, Constraint } = M;

// Build in design order so body indices remain valid throughout the run.
export function buildWorld(
  world: M.World,
  parts: Part[],
  W: number,
  H: number,
) {
  const bodies: M.Body[] = [];
  let travelLimit = 13;
  for (const [x, y, w, h] of [
    [W / 2, H + 50, W + 200, 100],
    [W / 2, -50, W + 200, 100],
    [-50, H / 2, 100, H],
    [W + 50, H / 2, 100, H],
  ])
    Composite.add(world, Bodies.rectangle(x, y, w, h, { isStatic: true }));
  parts.forEach(({ kind, x, y, w, h, fixed, a }, i) => {
    const d = defs[kind];
    if (!zones.includes(kind))
      travelLimit = Math.min(
        travelLimit,
        Math.max(5, Math.min(w, h) * 0.65),
        ["pipe", "curve", "pump"].includes(kind) ? 7 : 13,
      );
    const hatchSide =
      ["cage", "tank", "basin", "tipper", "bucket"].includes(kind) &&
      parts[i].flip
        ? -1
        : 1;
    const b =
      kind === "windturbine"
        ? windTower(parts[i])
        : kind === "plunger"
          ? plungerBody(parts[i])
          : d.round
            ? Bodies.circle(x, y, w / 2, {}, 48)
            : ["curve", "pipe"].includes(kind)
              ? track(parts[i])
              : [
                    "bin",
                    "bucket",
                    "cart",
                    "cage",
                    "tank",
                    "basin",
                    "tipper",
                  ].includes(kind)
                ? Body.create({
                    parts: [
                      ...(kind === "cage" && !parts[i].open
                        ? [
                            Bodies.rectangle(
                              x,
                              y - hatchSide * (h / 2 - 6),
                              w,
                              12,
                            ),
                          ]
                        : []),
                      Bodies.rectangle(x, y + hatchSide * (h / 2 - 6), w, 12),
                      ...[-1, 1].map((s) =>
                        Bodies.rectangle(x + s * (w / 2 - 6), y, 12, h),
                      ),
                    ],
                  })
                : Bodies.rectangle(x, y, w, h);
    if (
      ["bin", "bucket", "cart", "cage", "tank", "basin", "tipper"].includes(
        kind,
      )
    )
      Body.setCentre(b, { x, y });
    const p = parts[i];
    Body.setDensity(b, d.density * (p.weight ?? 1));
    if (
      zones.includes(kind) ||
      ["reader","dispatch","stamper","diverter","scissors", "watercontact", "levelsensor"].includes(kind)
    )
      b.isSensor = true;
    Body.setStatic(b, fixed);
    Object.assign(b, {
      friction: p.friction ?? d.friction,
      restitution: 0, // Apply elasticity on impact only, never to resting contacts.
      frictionAir:
        (d.round ? 0.001 : 0.002) *
        Math.max(
          0.4,
          Math.min(3, Math.sqrt((d.w * d.h) / (w * h * (p.weight ?? 1)))),
        ),
    });
    Body.setAngle(b, rad(a));
    restoreMotion(b, p);
    if (kind === "mesh" || kind === "funnel" || kind === "drain")
      b.collisionFilter.mask = 0xffffffff ^ 2;
    if (kind === "waterwheel") b.frictionAir = 0.00075;
    if (kind === "flywheel") b.frictionAir = 0.00005;
    b.plugin.index = i;
    b.plugin.axle = !fixed && drives.includes(kind);
    bodies.push(b);
    Composite.add(world, b);
    if (!fixed && drives.includes(kind))
      Composite.add(
        world,
        Constraint.create({
          bodyA: b,
          pointB: { x, y },
          length: 0,
          stiffness: 1,
        }),
      );
  });
  return { bodies, travelLimit };
}
export function removeBody(
  world: M.World,
  b: M.Body,
  chains: Chains,
  ropes: Map<M.Constraint, Link>,
) {
  if (b.collisionFilter.mask) {
    b.collisionFilter.mask = 0;
    for (const [link, nodes] of chains.links)
      if (nodes[0] === b || nodes.at(-1) === b) chains.remove(link, world);
    for (const joint of Composite.allConstraints(world))
      if (joint.bodyA === b || joint.bodyB === b) {
        ropes.delete(joint);
        Composite.remove(world, joint);
      }
    Composite.remove(world, b);
  }
}
