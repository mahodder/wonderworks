import { inWater } from "./water.ts";
import { inJetPath, shield, shielded, surfaceHit } from "./interactions.ts";
import { fibreLinks, mix, right as heading } from "./light.ts";
import { type Ray, traceLaser } from "./optics.ts";
import M from "matter-js";
import { defs, type Part, type Link } from "./registry.ts";
import type { Run } from "./physics.ts";
import { local, clamp } from "./builder.ts";

const { Body, Composite, Vector: V } = M;
import { anchor } from "./sockets.ts";
import { ropePath } from "./precision.ts";
export function closeTo(
  p: Part,
  a: M.Vector,
  b: M.Vector,
  length?: number,
): boolean {
  const path = ropePath(a, b, length);
  if (path.length > 2)
    return path.some((q, i) => i > 0 && closeTo(p, path[i - 1], q));

  const d = V.sub(b, a),
    v = V.sub(p, a);
  const t = clamp(V.dot(v, d) / (V.dot(d, d) || 1), 0, 1);
  return V.magnitude(V.sub(v, V.mult(d, t))) <= Math.min(p.w, p.h) * 0.35;
}
function pop(r: Run, i: number) {
  const b = r.bodies[i];
  b.isSensor = true;
  r.gone.add(i);
  r.bursts.set(i, r.ticks);
  r.sound(
    ["dynamite", "tnt"].includes(r.parts[i].kind) ? "blast" : "balloon",
    1,
    b.position.x,
  );
}
function touchesWater(r: Run, point: M.Vector) {
  return (
    r.reservoirs.pools.some((q) => inWater(q, point.x, point.y)) ||
    r.machines.drops.some((d) => V.magnitude(V.sub(d.position, point)) < 14) ||
    r.parts.some((q, j) => {
      if (q.kind !== "pool" || r.gone.has(j)) return false;
      const [x, y] = local(q, point.x, point.y);
      return Math.abs(x) < q.w / 2 && Math.abs(y) < q.h / 2;
    })
  );
}
export function plungerBody(p: Part) {
  const { x, y, w, h } = p,
    side = p.flip ? -1 : 1;
  const base = M.Bodies.rectangle(x, y + side * h * 0.2, w * 0.98, h * 0.58);
  const stem = M.Bodies.rectangle(x, y - side * h * 0.2, w * 0.14, h * 0.3);
  const cap = M.Bodies.rectangle(x, y - side * h * 0.395, w * 0.74, h * 0.17);
  cap.plugin.cap = true;
  const body = Body.create({ parts: [base, stem, cap] });
  Body.setCentre(body, { x, y });
  return body;
}
export class Actions {
  steamBlocks = new Map<number, number>();
  sheltered = new Map<number, number>();
  // Hold through the short gap while the cap descends beneath a falling load.
  pressedUntil = new Map<number, number>();
  press(r: Run, pair: M.Pair) {
    const cap = pair.bodyA.plugin.cap
      ? pair.bodyA
      : pair.bodyB.plugin.cap
        ? pair.bodyB
        : undefined;
    if (!cap || pair.isSensor) return;
    const a = cap === pair.bodyA,
      b = cap.parent,
      other = (a ? pair.bodyB : pair.bodyA).parent;
    if (other.isStatic || other.isSensor) return;
    const i = b.plugin.index,
      p = r.parts[i];
    const up = V.rotate({ x: 0, y: p.flip ? 1 : -1 }, b.angle);
    if (V.dot(pair.collision.normal, up) * (a ? -1 : 1) < 0.75) return;
    pair.restitution = 0;
    const until = this.pressedUntil.get(i) ?? 0;
    this.pressedUntil.set(
      i,
      Math.max(until, r.ticks + (until < r.ticks ? 36 : 4)),
    );
  }
  sample(r: Run) {
    for (const [i, end] of this.pressedUntil) {
      if (r.ticks > end || r.gone.has(i)) this.pressedUntil.delete(i);
      else r.circuit.pulses.add(i);
    }
  }

  ids: number[];
  extinguished = new Map<number, number>();
  wet = new Set<number>();
  // Absolute ticks keep cascades independent of part order and frame rate.
  relayAt = new Map<number, number>();
  ropes = new Map<M.Constraint, Link>();
  balls: { body: M.Body; until: number }[] = [];
  start = new Map<number, number>();
  high = new Set<number>();
  strokes = new Map<number, M.Body>();
  fibres: Map<number, number>;
  emitters: number[] = [];
  mixers: number[] = [];
  rays: Ray[] = [];
  beams = new Map<number, M.Vector[]>();
  visual = new Map<number, number>();
  constructor(r: Run) {
    this.mixers = r.parts.flatMap((p, i) => (p.kind === "combiner" ? [i] : []));
    this.fibres = fibreLinks(r.parts);
    this.emitters = r.parts.flatMap((p, i) =>
      ["laser", "flashlight"].includes(p.kind) ? [i] : [],
    );
    this.ids = r.parts.flatMap((p, i) =>
      defs[p.kind].group === "Action" ? [i] : [],
    );
    for (const i of this.ids)
      if (r.parts[i].kind === "rocket" && r.circuit.sources[i].length)
        Body.setStatic(r.bodies[i], true);
  }
  step(r: Run) {
    this.sheltered.clear();
    this.steamBlocks.clear();
    r.holes.lit.clear();
    this.beams.clear();
    this.rays.length = 0;
    const {
      bodies,
      parts,
      ticks,
      engine: { world },
      circuit: { active },
    } = r;
    for (let n = this.balls.length - 1; n >= 0; n--)
      if (ticks >= this.balls[n].until) {
        Composite.remove(world, this.balls[n].body);
        this.balls.splice(n, 1);
      }
    for (const i of this.ids) {
      if (r.gone.has(i)) continue;
      const p = parts[i],
        k = p.kind,
        b = bodies[i],
        on = active[i],
        rise = on && !this.high.has(i);
      if (on) this.high.add(i);
      else this.high.delete(i);
      const right = V.rotate({ x: p.mirror ? -1 : 1, y: 0 }, b.angle),
        up = V.rotate({ x: 0, y: p.flip ? 1 : -1 }, b.angle);
      const at = (x: number, y = 0) =>
        V.add(b.position, V.add(V.mult(right, x), V.mult(up, y)));
      const last = this.start.get(i),
        age = ticks - (last ?? -Infinity);
      const previous = this.visual.get(i) ?? 0;
      this.visual.delete(i);
      if (k === "laser" && rise) r.sound("laser", 0.54, b.position.x);
      if (k === "plunger") {
        if (rise) this.start.set(i, ticks);
        const depth = clamp(
          previous + (on || age < 18 ? 1 / 10 : -1 / 14),
          0,
          1,
        );
        this.visual.set(i, depth);
        if (depth !== previous) {
          Body.setPosition(b.parts[3], at(0, p.h * (0.395 - 0.25 * depth)));
          Body.setPosition(b.parts[2], at(0, p.h * (0.2 - 0.25 * depth)));
        }
      }
      if (k === "cage") {
        if (on && !p.open) {
          p.open = true;
          const center = { ...b.position };
          if (p.fixed) Body.setStatic(b, false);
          Body.setParts(b, b.parts.slice(2));
          Body.setCentre(b, center);
          if (p.fixed) Body.setStatic(b, true);
          r.sound("click", 1, b.position.x);
        }
      }
      if (k === "scissors") {
        if (rise) {
          this.start.set(i, ticks);
          r.sound("click", 1, b.position.x);
          for (const [link, nodes] of r.chains.links) {
            if (link.type !== "rope") continue;
            const path = r.chains.points(link, parts);
            if (path.some((q, m) => m > 0 && closeTo(p, path[m - 1], q))) {
              const owner = parts[nodes[0].plugin.index];
              owner.links = owner.links?.filter((l) => l !== link);
              r.chains.remove(link, world);
              r.bursts.set(i, ticks);
            }
          }
          for (const [joint, link] of this.ropes) {
            const a = joint.bodyA!,
              other = joint.bodyB!;
            if (
              !closeTo(
                p,
                anchor(parts[a.plugin.index], link.from),
                anchor(parts[other.plugin.index], link.end),
                link.length,
              )
            )
              continue;
            Composite.remove(world, joint);
            this.ropes.delete(joint);
            const owner = parts[a.plugin.index];
            owner.links = owner.links?.filter((l) => l !== link);
            r.bursts.set(i, ticks);
          }
        }
        if (rise || age < 28) this.visual.set(i, 1);
      }
      if (k === "dynamite") {
        if (!this.wet.has(i) && touchesWater(r, at(0, p.h / 2))) {
          this.wet.add(i);
          this.start.delete(i);
          r.sound("splash", 1, p.x);
        }
        if (this.wet.has(i)) {
          active[i] = false;
          this.visual.set(i, -1);
          continue;
        }
        if (on && !last) this.start.set(i, ticks);
      }
      const relay = this.relayAt.get(i);
      if (relay !== undefined) this.visual.set(i, (relay - ticks) / 30);
      if (
        (k === "tnt" && (on || relay === ticks)) ||
        (k === "dynamite" && age >= Math.round((p.delay ?? 1) * 120) && last)
      ) {
        pop(r, i);
        this.relayAt.delete(i);
        for (const o of bodies) {
          if (o === b || o.isSensor) continue;
          const d = V.sub(o.position, p),
            dist = V.magnitude(d);
          if (dist >= 185 || r.gone.has(o.plugin.index)) continue;
          const j = o.plugin.index,
            kind = parts[j].kind;
          if (
            (kind === "tnt" ||
              kind === "balloon" ||
              kind === "bubble" ||
              kind === "bell") &&
            dist < 155 &&
            !shielded(bodies, b, o)
          ) {
            if (kind === "tnt") {
              if (!this.relayAt.has(j)) this.relayAt.set(j, ticks + 30);
            } else if (kind === "bell") {
              if (!r.rings.has(j)) {
                r.rings.add(j);
                r.bursts.set(j, ticks);
                r.sound("bell", 0.9, o.position.x);
              }
            } else pop(r, j);
            continue;
          }
          if (!o.isStatic && !shielded(bodies, b, o))
            Body.setVelocity(
              o,
              V.add(
                o.velocity,
                V.mult(
                  V.normalise(d),
                  22 * (1 - dist / 185) * Math.min(1.5, Math.sqrt(3 / o.mass)),
                ),
              ),
            );
        }
      }
      if (k === "dynamite" && last)
        this.visual.set(i, Math.max(0, 1 - age / ((p.delay ?? 1) * 120)));
      if (k === "rocket" && !p.fixed) {
        if (on && !last) {
          Body.setStatic(b, false);
          this.start.set(i, ticks);
          r.sound("rocket", 0.7, b.position.x);
        }
        if (age < 100 || (!last && on)) {
          this.visual.set(i, 1);
          if (V.dot(b.velocity, up) < 19)
            Body.applyForce(b, b.position, V.mult(up, b.mass * 0.003));
        }
      }
      if (
        (k === "cannon" || k === "popgun") &&
        rise &&
        this.balls.length < 64
      ) {
        const radius = k === "cannon" ? 15 : 9;
        const body = M.Bodies.circle(0, 0, radius, {
          restitution: 0.76,
          density: 0.0016,
        });
        Body.setPosition(body, at(p.w / 2 + radius + 2, p.h * 0.16));
        Body.setVelocity(body, V.mult(right, 18));
        Composite.add(world, body);
        this.balls.push({ body, until: ticks + 600 });
        r.sound(k, 0.85, b.position.x);
        r.bursts.set(i, ticks);
      }
      if (k === "glove") {
        if (rise && age >= 42) {
          this.start.set(i, ticks);
          r.sound("glove", 1, b.position.x);
          const pos = at(p.w * 0.33),
            f = M.Bodies.rectangle(pos.x, pos.y, p.w * 0.33, p.h * 0.88, {
              isStatic: true,
              angle: b.angle,
            });
          this.strokes.set(i, f);
          Composite.add(world, f);
        }
        const f = this.strokes.get(i);
        if (f) {
          const time = ticks - this.start.get(i)!;
          const reach = Math.min(time / 14, (42 - time) / 28);
          this.visual.set(i, reach);
          const pos = at(p.w * (0.33 + reach));
          Body.setVelocity(f, V.mult(V.sub(pos, f.position), 2));
          Body.setPosition(f, pos);
          Body.setAngle(f, b.angle);
          if (time >= 42) {
            Composite.remove(world, f);
            this.strokes.delete(i);
          }
        }
      }
      if (k === "candle") {
        const wick = at(0, p.h / 2);
        if (!this.extinguished.has(i) && touchesWater(r, wick)) {
          this.wet.add(i);
          r.sound("splash", 1, b.position.x);
        }
        if (
          !this.extinguished.has(i) &&
          (this.wet.has(i) ||
            (on &&
              parts.some((q, j) => {
                if (
                  (q.kind !== "fan" && q.kind !== "airnozzle") ||
                  !active[j] ||
                  r.gone.has(j) ||
                  q.reverse ||
                  (q.strength ?? 1) <= 0 ||
                  !inJetPath(
                    bodies[j],
                    q.w,
                    wick,
                    q.kind === "airnozzle" && q.flip,
                  )
                )
                  return false;
                const block = shield(bodies, bodies[j], b, wick);
                if (!block) return true;
                this.sheltered.set(i, block.plugin.index);
                return false;
              })))
        )
          this.extinguished.set(i, ticks);
        const out = this.extinguished.get(i);
        if (out !== undefined) {
          this.sheltered.delete(i);
          if (ticks - out < 72) this.visual.set(i, (ticks - out + 1) / 72);
          active[i] = false;
          continue;
        }
      }
      if (k === "candle" && on) {
        const flame = at(0, p.h / 2 + 10);
        bodies.forEach((o, j) => {
          if (r.gone.has(j)) return;
          const q = parts[j];
          if (
            q.kind !== "balloon" &&
            q.kind !== "bubble" &&
            !(q.kind === "inflatable" && q.heatVent)
          )
            return;
          if (
            V.magnitude(V.sub(o.position, flame)) >=
            (o.circleRadius || q.w / 2) + 10
          )
            return;
          if (q.kind === "inflatable") r.air.heat(j, ticks);
          else pop(r, j);
        });
      }
      if (k === "teapot" && on) {
        if (rise || ticks % 192 === 0) r.sound("boil", 0.39, b.position.x);
        const spout = at(p.w * 0.4, p.h * 0.36);
        let reach = 180 + p.h * 0.14;
        bodies.forEach((o, j) => {
          if (
            i === j ||
            !o.isStatic ||
            o.isSensor ||
            !o.collisionFilter.mask ||
            r.gone.has(j) ||
            parts[j].kind === "mesh"
          )
            return;
          const hit = surfaceHit(o, spout, up, reach);
          if (hit) {
            reach = hit.distance;
            this.steamBlocks.set(i, j);
          }
        });
        this.visual.set(i, reach);
        const push = (o: M.Body, j?: number) => {
          if (o.isStatic || (j !== undefined && (j === i || r.gone.has(j))))
            return;
          const delta = V.sub(o.position, spout),
            y = V.dot(delta, up);
          if (Math.abs(V.dot(delta, right)) >= 30 || y < 0 || y >= reach)
            return;
          if (j !== undefined && parts[j].kind === "turbine") {
            Body.setAngularVelocity(o, 0.09 * (p.strength ?? 1));
            active[j] = true;
          } else
            Body.applyForce(
              o,
              o.position,
              V.mult(up, 0.002 * o.mass * (p.strength ?? 1)),
            );
        };
        bodies.forEach(push);
        for (const box of r.factory.loose.keys()) push(box);
      }
    }
    this.light(r);
  }
  light(r: Run) {
    if (!this.emitters.length) return;
    for (const i of this.mixers) this.visual.delete(i);
    const totals = new Map<number, number>(),
      mixers = new Map<number, Ray[]>(),
      sent = new Set<number>();
    const accept = (rays: Ray[]) => {
      this.rays.push(...rays);
      for (const ray of rays) {
        const { target, band, energy } = ray,
          q = r.parts[target];
        if (!q || r.gone.has(target)) continue;
        if (q.kind === "combiner" && !sent.has(target)) {
          const inputs = mixers.get(target) ?? [];
          inputs.push(ray);
          mixers.set(target, inputs);
        }
        if (q.kind === "blackhole") r.holes.lit.add(target);
        if (q.kind === "solar") r.power.illuminate(r, ray);
        const sum = (totals.get(target) ?? 0) + energy;
        totals.set(target, sum);
        if (
          q.kind === "receiver" ||
          q.kind === "solar" ||
          (q.kind === "colorsensor" && band === (q.band ?? 0)) ||
          (q.kind === "photocell" && sum >= (q.strength ?? 0.3))
        ) {
          r.circuit.active[target] = true;
          this.visual.set(target, 1);
        }
        if (["balloon", "bubble"].includes(q.kind)) pop(r, target);
        if (q.kind === "inflatable" && q.heatVent) r.air.heat(target, r.ticks);
      }
    };
    for (const i of this.emitters) {
      if (!r.circuit.active[i] || r.gone.has(i)) continue;
      const rays = traceLaser(r, r.bodies[i], heading(r.parts[i]));
      this.beams.set(i, rays[0].points);
      this.visual.set(i, rays[0].length);
      accept(rays);
    }
    for (const [i, inputs] of mixers) {
      if (sent.size >= 48) break;
      sent.add(i);
      const band = mix(inputs.map((a) => a.band));
      this.visual.set(i, band + 1);
      const energy = Math.min(
        3,
        inputs.reduce((v, a) => v + a.energy, 0) * 0.94,
      );
      r.power.combine(r, i, inputs, energy);
      accept(
        traceLaser(r, r.bodies[i], heading(r.parts[i]), {
          band,
          energy,
          remaining: 3200,
        }),
      );
    }
  }
}
