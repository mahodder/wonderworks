import { Factory } from "./factory.ts";
import { Air } from "./air.ts";
import { Hydraulics } from "./hydraulics.ts";
import { WaterControls } from "./water-controls.ts";
import { Reservoirs } from "./reservoirs.ts";
import { Plumbing } from "./plumbing.ts";
import { withBeadSolver } from "./chain-solver.ts";
import { buildWorld, removeBody } from "./world.ts";
import { PartAnimation } from "./part-animation.ts";
import { machinery } from "./interactions.ts";
import { Power } from "./electric.ts";
import { Science } from "./science.ts";
import { Living } from "./living.ts";
import { BlackHoles } from "./black-hole.ts";
import { Materials } from "./materials.ts";
import { Chains } from "./chain.ts";
import { Actions } from "./actions.ts";
import { Trails } from "./motion.ts";
import { integrate } from "./integration.ts";
import { Machines } from "./machines.ts";
import { Drum } from "./winch.ts";
import { Motors } from "./motor.ts";
import { mechanics } from "./connections.ts";
import { Circuit } from "./logic.ts";
import { WindTurbines } from "./wind.ts";
import { Fields } from "./effects.ts";
import { rolling, instruments } from "./registry.ts";
import { dimensions } from "./board.ts";
import M from "matter-js";
import { defs, type Part } from "./registry.ts";
const { Body, Composite, Engine, Events, Constraint } = M;
export const dt = 1000 / 120;
export class Run {
  wind: WindTurbines;
  engine = Engine.create({ positionIterations: 9, velocityIterations: 7 });
  bodies: M.Body[];
  gone = new Set<number>();
  rings = new Set<number>();
  caught = new Set<number>();
  nearMiss?: { ball: number; bin: number };
  bursts = new Map<number, number>();
  ticks = 0;
  distance: number[] = [];
  notes = new Map<number, { note: number; at: number }>();
  travelLimit: number;
  science: Science;
  living: Living;
  holes: BlackHoles;
  materials = new Materials();
  animation: PartAnimation;
  chains: Chains;
  actions: Actions;
  power: Power;
  circuit: Circuit;
  trails: Trails;
  machines: Machines;
  plumbing: Plumbing;
  reservoirs: Reservoirs;
  waterControls: WaterControls;
  factory: Factory;
  air: Air;
  hydraulics: Hydraulics;
  fields: Fields;
  drums = new Map<number, Drum>();
  motors: Motors;
  mechanics: ReturnType<typeof mechanics>;
  sound: (k: string, p: number, x?: number, mass?: number) => void;
  bonds = new Map<M.Body, M.Constraint>();
  collisions = new Set<number>();
  contacts = new Map<M.Body, { other: M.Body; normal: M.Vector }[]>();
  private sampleContacts() {
    this.contacts.clear();
    for (const pair of this.engine.pairs.list as M.Pair[]) {
      if (!pair.isActive || pair.isSensor) continue;
      const a = pair.bodyA.parent,
        b = pair.bodyB.parent;
      for (const body of [a, b]) {
        const other = body === a ? b : a;
        if (!body.collisionFilter.mask || !other.collisionFilter.mask) continue;
        const list = this.contacts.get(body) ?? [];
        list.push({
          other,
          normal: M.Vector.mult(pair.collision.normal, body === a ? 1 : -1),
        });
        this.contacts.set(body, list);
      }
    }
  }

  parts: Part[];
  constructor(
    parts: Part[],
    gravity = 1,
    sound: Run["sound"] = () => {},
    { width: W, height: H } = dimensions(),
  ) {
    this.parts = structuredClone(parts);
    this.animation = new PartAnimation(parts);
    this.holes = new BlackHoles(parts, W, H);
    this.living = new Living(parts);
    this.science = new Science(parts);
    if (parts.some((p) => p.links?.some((l) => l.type === "chain" || l.flex)))
      this.engine.constraintIterations = 5;
    if (parts.filter((p) => !p.fixed && !defs[p.kind].round).length > 8) {
      this.engine.positionIterations = 13;
      this.engine.velocityIterations = 9;
    }
    this.trails = new Trails(this.parts);
    this.wind = new WindTurbines(this.parts);
    this.power = new Power(parts);
    this.circuit = new Circuit(this.parts);
    this.machines = new Machines(this.parts);
    this.plumbing = new Plumbing(this.parts);
    this.fields = new Fields(this.parts, gravity);
    this.sound = sound;
    sound = (...args) => this.sound(...args);
    const world = this.engine.world;
    this.engine.gravity.y = gravity;
    const built = buildWorld(world, this.parts, W, H);
    this.bodies = built.bodies;
    this.reservoirs = new Reservoirs(this);
    this.waterControls = new WaterControls(this.parts);
    this.factory = new Factory(this.parts);
    this.air = new Air(this.parts);
    this.hydraulics = new Hydraulics(this);
    this.travelLimit = built.travelLimit;
    this.chains = new Chains(this.parts, this.bodies, world);
    this.actions = new Actions(this);
    this.motors = new Motors(this.parts);
    if (this.motors.states.size)
      Events.on(this.engine, "afterUpdate", () => this.motors.holdAngles());
    this.mechanics = mechanics(
      this.parts,
      this.bodies,
      world,
      this.motors,
      this.drums,
      this.actions.ropes,
    );
    // Test extension after free motion on every adaptive substep.
    Events.on(this.engine, "beforeSolve", () => {
      for (const [joint, link] of this.actions.ropes) {
        const a = M.Vector.add(joint.bodyA!.position, joint.pointA),
          b = M.Vector.add(joint.bodyB!.position, joint.pointB);
        const tight = Math.hypot(a.x - b.x, a.y - b.y) >= joint.length;
        joint.stiffness = tight ? 0.95 * (link.tension ?? 1) : 0;
        joint.damping = tight ? 0.045 : 0;
      }
    });
    const axles = this.bodies
      .filter((b) => b.plugin.axle)
      .map((b) => ({ b, center: { ...b.position } }));
    if (axles.length)
      Events.on(this.engine, "afterUpdate", () => {
        for (const { b, center } of axles) {
          Body.setPosition(b, center);
          Body.setVelocity(b, { x: 0, y: 0 });
          if (Math.abs(b.angularVelocity) > 0.3)
            Body.setAngularVelocity(b, Math.sign(b.angularVelocity) * 0.3);
        }
      });
    if (parts.some((p) => p.kind === "plunger"))
      Events.on(this.engine, "collisionActive", (e) => {
        for (const pair of e.pairs) this.actions.press(this, pair);
      });
    Events.on(this.engine, "collisionStart", (e) => {
      for (const pair of e.pairs) {
        const u = pair.bodyA.parent,
          v = pair.bodyB.parent;
        if (u.isSensor || v.isSensor) continue;
        this.materials.contact(this, u, v);
        this.materials.contact(this, v, u);
        if (this.gone.has(u.plugin.index) || this.gone.has(v.plugin.index)) {
          pair.isActive = false;
          continue;
        }
        const { speed, severity } = this.materials.impact(this, pair, u, v);
        this.actions.press(this, pair);
        for (const [b, o] of [
          [u, v],
          [v, u],
        ]) {
          const i = b.plugin.index,
            k = this.parts[i]?.kind;
          if (!k) continue;
          if (speed > 0.5 && o.plugin.index !== undefined) {
            this.collisions.add(i);
            if (k === "cat") this.circuit.hits.add(i);
          }
          if (speed > 0.5 && severity > 0.15 && !o.isStatic) {
            if (k === "button" || Object.hasOwn(instruments, k))
              this.circuit.pulses.add(i);
            if (k === "switch") {
              if (this.circuit.toggles.has(i)) this.circuit.toggles.delete(i);
              else this.circuit.toggles.add(i);
              sound("click", 0.6, b.position.x);
            }
          }
          if (k === "bubble" && speed > 0.6) {
            this.bursts.set(i, this.ticks);
            this.gone.add(i);
            b.isSensor = true;
            pair.isActive = false;
            sound(k, 0.8, b.position.x);
            continue;
          }
          if (
            k === "sticky" &&
            (o.plugin.index !== undefined || this.factory.loose.has(o)) &&
            !o.isStatic &&
            !this.bonds.has(o) &&
            !o.plugin.axle &&
            severity < 18
          ) {
            const bond = Constraint.create({
              bodyA: b,
              bodyB: o,
              pointA: {
                x: o.position.x - b.position.x,
                y: o.position.y - b.position.y,
              },
              length: 0,
              stiffness: 1,
            });
            this.bonds.set(o, bond);
            Composite.add(world, bond);
          }
          if (k === "paint") {
            const target =
              this.parts[o.plugin.index] ?? this.factory.loose.get(o);
            if (target) {
              target.color = this.parts[i].color ?? defs.paint.color;
              this.bursts.set(i, this.ticks);
            }
          }
          if (k === "bumper" && !o.isStatic && this.circuit.active[i]) {
            const d = M.Vector.normalise(M.Vector.sub(o.position, b.position));
            Body.setVelocity(o, M.Vector.mult(d, Math.max(14, o.speed)));
            this.bursts.set(i, this.ticks);
            sound("spring", 0.7, b.position.x);
          }
          if (Object.hasOwn(instruments, k)) continue; // Circuit handles the strike on its rising edge.
          if ((k === "keys" || k === "bell") && speed < 0.08) continue;
          if (k === "keys") {
            const along =
              ((o.position.x - b.position.x) * Math.cos(b.angle) +
                (o.position.y - b.position.y) * Math.sin(b.angle)) *
              (this.parts[i].mirror ? -1 : 1);
            const note = Math.max(
              0,
              Math.min(6, Math.floor(7 * (along / this.parts[i].w + 0.5))),
            );
            sound(
              "note" + note,
              Math.min(1, 0.3 + severity * 0.15),
              b.position.x,
            );
            this.notes.set(i, { note, at: this.ticks });
            continue;
          }
          if (k === "bell") {
            this.bursts.set(i, this.ticks);
            this.rings.add(i);
            sound(k, Math.min(1, 0.4 + severity * 0.12), b.position.x);
          } else if (
            (k === "glass" && severity > 3) ||
            (k === "crate" && this.materials.breakCrate(this, i, o, severity))
          ) {
            if (k === "glass") this.materials.breakGlass(this, i);
            this.bursts.set(i, this.ticks);
            this.gone.add(i);
            b.isSensor = true;
            pair.isActive = false;
            sound(k, 1, b.position.x);
          } else if (
            k === "balloon" &&
            speed > 2.5 &&
            this.parts[o.plugin.index]?.kind !== "cage"
          ) {
            this.bursts.set(i, this.ticks);
            this.gone.add(i);
            b.isSensor = true;
            pair.isActive = false;
            sound(k, 1, b.position.x);
          } else if (k === "spring" && !o.isStatic) {
            const side = this.parts[i].flip ? -1 : 1;
            const nx = side * Math.sin(b.angle),
              ny = -side * Math.cos(b.angle);
            if (
              (pair.collision.normal.x * nx + pair.collision.normal.y * ny) *
                (b === u ? -1 : 1) <
              0.85
            )
              continue;
            const face =
              (o.position.x - b.position.x) * nx +
              (o.position.y - b.position.y) * ny;
            const incoming = Body.getVelocity(o),
              surface = Body.getVelocity(b);
            const normal =
              (incoming.x - surface.x) * nx + (incoming.y - surface.y) * ny;
            if (face < this.parts[i].h / 2 - 3 || normal >= 0) continue;
            if (this.parts[i].powered === false) {
              if (speed > 0.6) sound(k, Math.min(1, speed / 6), b.position.x);
              continue;
            }
            const boost = Math.min(42, Math.max(17, -normal * 1.06)) - normal;
            const tangent =
              (incoming.x - surface.x) * ny - (incoming.y - surface.y) * nx;
            const loss = Math.min(0.85, b.friction * 2) * tangent;
            Body.setVelocity(o, {
              x: incoming.x + nx * boost - ny * loss,
              y: incoming.y + ny * boost + nx * loss,
            });
            sound(k, 1, b.position.x);
          } else if (severity > (k === "domino" ? 0.48 : 1.6)) {
            const mass = b.isStatic ? o.mass : b.mass;
            sound(
              k,
              Math.min(1, severity / (k === "domino" ? 4 : 10)),
              pair.collision.supports[0]?.x ?? b.position.x,
              mass,
            );
          }
        }
      }
    });
  }
  currentNote(i: number) {
    const hit = this.notes.get(i);
    return hit && this.ticks - hit.at < 24 ? hit.note : -1;
  }
  // Preview uses the same inputs and barrier positions on its own frozen world.
  sampleControls() {
    const prev = this.circuit.active;
    this.actions.sample(this);
    this.circuit.tick(this.parts, this.gone, this.rings, this.sound, this);
    this.waterControls.sample(this);
    this.power.tick(this, prev);
    this.air.step(this);
    this.science.prepare(this);
    return prev;
  }
  step() {
    this.ticks++;
    this.sampleContacts();
    const { parts, bodies } = this;
    this.circuit.spin.clear();
    parts.forEach((p, i) => {
      const b = bodies[i];
      if (p.kind === "ratchet" && b.angularVelocity < 0)
        Body.setAngularVelocity(b, 0);
      if (
        (p.kind === "generator" || p.kind === "turbine") &&
        Math.abs(b.angularVelocity) > 0.012
      )
        this.circuit.spin.add(i);
    });
    const prev = this.sampleControls();
    this.factory.step(this);
    this.waterControls.record(this, prev);
    this.actions.step(this);
    this.plumbing.step(this);
    this.hydraulics.step(this);
    const moving = this.factory.moving(this);
    this.machines.step(
      this.engine.world,
      moving.parts,
      moving.bodies,
      this.circuit.active,
      this.ticks,
      this.gone,
      this.sound,
      this.reservoirs.pools,
    );
    this.living.react(this, prev);
    this.mechanics(
      this.circuit.active,
      this.engine.gravity.y,
      this.power.volts,
      this.circuit.sources,
    );
    this.fields.step(
      this,
      moving.parts,
      moving.bodies,
      this.circuit.active,
      this.gone,
      this.ticks,
      this.sound,
    );
    this.science.before(this);
    this.fields.waterStep(this);
    machinery(this);
    this.wind.step(this);
    this.holes.pull(this);
    for (const [body, bond] of this.bonds) {
      const pad = bond.bodyA!;
      const pull = Math.hypot(
        body.force.x,
        body.force.y + this.engine.gravity.y * 0.001 * body.mass,
      );
      const separation = M.Vector.magnitude(
        M.Vector.sub(M.Vector.add(pad.position, bond.pointA), body.position),
      );
      if (
        pull > 0.018 ||
        separation > 6 ||
        this.gone.has(body.plugin.index) ||
        this.gone.has(pad.plugin.index)
      ) {
        Composite.remove(this.engine.world, bond);
        this.bonds.delete(body);
      }
    }
    this.materials.before(this);
    const advance = () =>
      integrate(
        this.engine,
        dt,
        this.chains.links.size || this.materials.shards.length
          ? Math.min(5, this.travelLimit)
          : this.travelLimit,
      );
    if (this.chains.links.size) withBeadSolver(advance);
    else advance();
    this.motors.read(parts, bodies, this.circuit.active, this.gone);
    this.holes.collect(this);
    this.science.transfer(this);
    bodies.forEach((b, i) => {
      if (this.gone.has(i)) {
        removeBody(this.engine.world, b, this.chains, this.actions.ropes);
        return;
      }
      const p = parts[i];
      if (rolling.has(p.kind)) {
        const dx = b.position.x - p.x,
          dy = b.position.y - p.y;
        this.distance[i] =
          (this.distance[i] ?? 0) +
          dx * Math.cos(b.angle) +
          dy * Math.sin(b.angle);
      }
      Object.assign(parts[i], b.position, { a: (b.angle * 180) / Math.PI });
    });
    this.living.update(this);
    this.animation.step(this, prev);
    this.trails.sample(this.parts, this.gone, this.ticks);
  }
}
