import type { Part } from "./registry.ts";
import {
  electrical,
  conductors,
  manualControl,
  generates,
  batterySeconds,
  carriesPower,
  electricLoad,
  rad,
} from "./registry.ts";
import type { Run } from "./physics.ts";
import { clamp } from "./builder.ts";
import type { Ray } from "./optics.ts";
import M from "matter-js";
// Resting contacts can have a tiny solver gap. Check both bodies' axes.
function touching(a: M.Body, b: M.Body) {
  const gap = 0.6;
  if (
    a.bounds.max.x + gap < b.bounds.min.x ||
    b.bounds.max.x + gap < a.bounds.min.x ||
    a.bounds.max.y + gap < b.bounds.min.y ||
    b.bounds.max.y + gap < a.bounds.min.y
  )
    return false;
  for (const axis of [...a.axes, ...b.axes]) {
    const A = a.vertices.map((v) => M.Vector.dot(v, axis)),
      B = b.vertices.map((v) => M.Vector.dot(v, axis));
    if (
      Math.max(...A) + gap < Math.min(...B) ||
      Math.max(...B) + gap < Math.min(...A)
    )
      return false;
  }
  return true;
}
// One wire includes the return. A storage part has two independent ports:
// its output at i and its charging input at i + parts.length.
type Branch = {
  parents: number[];
  root: number;
  depth: number;
  v: number;
  conductance: number;
  ratio: number;
  limit: number;
};
const reservoir = (k: string) =>
  k === "battery" || k === "cell" || k === "capacitor";
const shaft = (k: string) => k === "generator" || k === "turbine";
const terminal = (charge: number) =>
  charge > 0 ? 8 + 2 * Math.min(1, charge * 20) : 0;
const transformerEfficiency = 0.9;
const chargeEfficiency = 0.8;
// Energy units are watt-seconds. Capacity is specified in seconds at 10 W.
function capacity(p: Part) {
  return (
    10 * (p.kind === "cell" ? (p.strength ?? 3) : (p.delay ?? batterySeconds))
  );
}

export class Power {
  volts: number[];
  amps: number[];
  charge: number[];
  flow: number[];
  blown = new Set<number>();
  arcs = new Map<number, number>();
  private metal: number[] = [];
  private passive: number[] = [];
  private driven = new Set<number>();
  private stores: number[] = [];
  private supplies: number[] = [];
  private loads: number[] = [];
  private outputs: number[][];
  private signals: number[][];
  private connected: boolean[];
  private light = new Map<number, number>();
  private conversion = new Map<number, number>();
  private flowing = new Map<number, Set<number>>();
  carriesCurrent(i: number, j: number) {
    return this.flowing.get(i)?.has(j) ?? false;
  }
  private input: number[];
  private coupled = new Map<number, number[]>();
  // Mechanical sources supply the next electrical tick, independently of
  // any electric motor sharing their shaft. A drop can work for 12 ticks.
  private shaftInput = new Map<number, { watts: number; ticks: number }>();
  supplyShaft(i: number, watts: number, ticks = 1) {
    const old = this.shaftInput.get(i);
    if (old && old.ticks === ticks) old.watts += watts;
    else this.shaftInput.set(i, { watts, ticks });
  }
  private ready = false;
  constructor(ps: Part[]) {
    this.volts = ps.map(() => 0);
    this.amps = this.volts.slice();
    this.charge = this.volts.slice();
    this.flow = this.volts.slice();
    this.input = this.volts.slice();
    this.outputs = ps.map(() => []);
    this.signals = ps.map(() => []);
    this.connected = ps.map(() => false);
    ps.forEach(({ kind, links, initialCharge }, i) => {
      if (reservoir(kind)) this.stores.push(i);
      if (reservoir(kind) || generates(kind)) this.supplies.push(i);
      if (kind === "battery") {
        this.charge[i] = (initialCharge ?? 100) / 100;
        this.volts[i] = terminal(this.charge[i]);
      }
      if (conductors.includes(kind)) this.metal.push(i);
      if (manualControl(kind) || electrical.includes(kind))
        this.passive.push(i);
      for (const link of links ?? [])
        if (link.type === "drive") this.driven.add(link.to);
      if (electricLoad(kind)) this.loads.push(i);
      for (const link of links ?? [])
        if (link.type === "wire" && ps[link.to]) {
          if (carriesPower(kind)) {
            this.outputs[i].push(link.to);
            this.connected[link.to] = true;
          } else this.signals[link.to].push(i);
        }
    });
  }
  level(i: number) {
    return Math.min(2, this.volts[i] / 10);
  }
  missingSupply(i: number) {
    return !this.connected[i] && this.signals[i].length > 0;
  }
  // Light is sampled after the power pass and consumed once next tick.
  // Keep the optical energy scale through splitters, filters and mixers.
  private lightPower(r: Run, ray: Ray) {
    const i = ray.source,
      p = r.parts[i];
    if (p.kind === "combiner")
      return ray.energy * (this.conversion.get(i) ?? 0);
    const rays = p.kind === "flashlight" ? 13 * 0.42 : 1;
    if (!this.connected[i]) return (25 * ray.energy) / rays;
    const emitted = (p.intensity ?? 1) * rays * this.level(i);
    return (
      (0.4 * this.volts[i] * this.amps[i] * ray.energy) /
      Math.max(1e-6, emitted)
    );
  }
  combine(r: Run, i: number, rays: Ray[], energy: number) {
    const incoming = rays.reduce((sum, a) => sum + this.lightPower(r, a), 0);
    this.conversion.set(i, (0.94 * incoming) / Math.max(energy, 1e-6));
  }
  illuminate(r: Run, ray: Ray) {
    const { target: i, points } = ray;
    const dir = M.Vector.normalise(
      M.Vector.sub(points.at(-1)!, points.at(-2)!),
    );
    const a = rad(r.parts[i].a);
    const incidence = Math.abs(dir.x * Math.cos(a) + dir.y * Math.sin(a));
    const watts =
      (this.light.get(i) ?? 0) + this.lightPower(r, ray) * incidence;
    this.light.set(i, watts);
  }
  private motors(r: Run) {
    if (!this.ready) {
      this.ready = true;
      for (const [i, train] of r.motors.drives) {
        const generators = [...train.keys()].filter((j) =>
          shaft(r.parts[j].kind),
        );
        if (generators.length) this.coupled.set(i, generators);
      }
    }
    // Share the available mechanical work across *all* generators on a drive.
    const watts = new Map<number, number>();
    for (const [i, ids] of this.coupled) {
      const input = this.shaftInput.get(i);
      const wattsIn = electricLoad(r.parts[i].kind)
        ? this.volts[i] * this.amps[i]
        : (input?.watts ?? 0);
      const work = (0.65 * wattsIn) / ids.length;
      for (const j of ids) watts.set(j, (watts.get(j) ?? 0) + work);
    }
    for (const [i, q] of this.shaftInput)
      if (--q.ticks <= 0) this.shaftInput.delete(i);
    return watts;
  }
  private demand(r: Run, i: number) {
    const p = r.parts[i];
    if (p.kind === "motor" || p.kind === "rotor" || p.kind === "mixer") {
      const speed = Math.abs(r.bodies[i].angularVelocity);
      const goal = Math.max(0.001, 0.045 * (p.strength ?? 1) * this.level(i));
      const strain = clamp(1 - speed / goal, 0, 1);
      const reel = r.motors.drives.get(i);
      let lifting = 0;
      if (reel)
        for (const j of reel.keys()) {
          const load =
            r.drums.get(j)?.load(r.actions.ropes, r.engine.gravity.y) ?? 0;
          lifting += clamp(load / 240, 0, 1);
        }
      return (
        0.1 *
        (0.7 +
          Math.min(2, 1.6 * strain + lifting) +
          (this.coupled.has(i) ? 0.5 : 0))
      );
    }
    if (p.kind === "winch")
      return this.driven.has(i)
        ? 0.005
        : 0.1 *
            (1 +
              clamp(
                (r.drums.get(i)?.load(r.actions.ropes, r.engine.gravity.y) ??
                  0) / 240,
                0,
                2,
              ));
    if (p.kind === "speaker") return 0.04;
    if (p.kind === "laser" || p.kind === "flashlight")
      return 0.1 * (p.intensity ?? 1);
    if (["fan", "belt", "pump", "compressor"].includes(p.kind))
      return 0.1 * (p.strength ?? 1);
    return 0.1;
  }
  private routes(r: Run, prev: boolean[]) {
    const { parts: ps, bodies: bs, circuit: c, gone } = r,
      n = ps.length;
    const available = this.motors(r);
    const paths: Branch[] = [];
    const order: number[] = [];
    const add = (i: number, v: number, limit: number, parent?: number) => {
      const upstream = parent === undefined ? undefined : paths[parent];
      const node = {
        parents: parent === undefined ? [] : [parent],
        root: upstream?.root ?? i,
        depth: upstream ? upstream.depth + 1 : 0,
        v,
        conductance: 0,
        ratio: 1,
        limit,
      };
      paths[i] = node;
      order.push(i);
      return node;
    };
    for (const i of this.supplies) {
      if (gone.has(i)) continue;
      const p = ps[i],
        k = p.kind;
      let v = 0,
        limit = Infinity;
      if (k === "windturbine") {
        v = r.wind.voltage(i);
        limit = Math.min(2.5, 25 / Math.max(v, 0.05));
      } else if (k === "solar") {
        const watts = this.light.get(i) ?? 0;
        v = Math.min(20, 10 * Math.sqrt(watts / 25));
        limit = v ? watts / v : 0;
      } else if (shaft(k)) {
        const spin = Math.abs(bs[i].angularVelocity);
        const emf = spin * (k === "generator" ? 240 : 112) * (p.strength ?? 1);
        v = Math.min(40, emf);
        const watts = Math.min(25, available.get(i) ?? Infinity);
        limit = Math.min(2.5, watts / Math.max(0.05, v));
        if (!limit) v = 0;
      } else if (k === "capacitor") v = this.charge[i];
      else {
        v = terminal(this.charge[i]);
        limit = p.currentLimit ?? 5;
        if (!prev[i] && this.input[i] > 0 && this.charge[i] < 0.01) v = 0;
      }
      if (v >= 0.05) add(i, v, limit);
    }
    this.light.clear();
    this.conversion.clear();
    this.flowing.clear();
    this.arcs.clear();
    // Discover a directed, acyclic set of routes, following the shortest live
    // feed first. Equally rated sources at a junction share its demand.
    const route = (from: number, to: number) => {
      const up = paths[from],
        p = ps[to],
        k = p.kind;
      if (gone.has(to) || up.root === to || this.blown.has(to)) return;
      if ((manualControl(k) || k === "watercontact") && !c.closed.has(to))
        return;
      if (k === "pump" && r.waterControls.stopped.has(to)) return;
      if (
        this.signals[to].length &&
        !this.signals[to].some((j) => prev[j] && !gone.has(j)) &&
        (electricLoad(k) || reservoir(k))
      )
        return;
      const root = ps[up.root].kind;
      if (k === "battery" && !generates(root)) return;
      if (k === "cell" && root === "cell") return;
      if (reservoir(k)) to += n;
      const seen = paths[to];
      if (seen) {
        if (
          seen.depth !== up.depth + 1 ||
          seen.v > up.v ||
          seen.root === up.root
        )
          return;
        if (seen.v === up.v) {
          seen.parents.push(from);
          return;
        }
        seen.root = up.root;
        seen.parents = [from];
        seen.v = up.v;
        return;
      }
      add(to, up.v, Infinity, from);
    };
    for (let h = 0; h < order.length; h++) {
      const i = order[h];
      if (i >= n) continue;
      const p = ps[i],
        k = p.kind,
        b = paths[i];
      if (k === "transformer") {
        b.ratio = Math.min(p.strength ?? 2, 40 / b.v);
        b.v *= b.ratio;
      }
      for (const j of this.outputs[i]) route(i, j);
      if (k === "tesla" && r.ticks % 60 < 12) {
        let near = -1,
          best = 230 * (p.strength ?? 1) * this.level(i);
        for (const j of this.metal) {
          if (gone.has(j)) continue;
          const d = M.Vector.magnitude(
            M.Vector.sub(bs[i].position, bs[j].position),
          );
          if (d < best) {
            near = j;
            best = d;
          }
        }
        if (near >= 0) {
          this.arcs.set(i, near);
          route(i, near);
          if (r.ticks % 60 === 0) r.sound("click", 0.45, p.x);
        }
      }
      if (conductors.includes(k))
        for (const j of this.metal)
          if (!paths[j] && !gone.has(j) && touching(bs[i], bs[j])) route(i, j);
    }
    return { paths, order };
  }
  private balance(r: Run, paths: Branch[], order: number[]) {
    const ps = r.parts,
      n = ps.length;
    // Fold parallel conductances back towards the source. Series resistance
    // and reflected transformer loads are applied once per stage.
    for (let h = order.length - 1; h >= 0; h--) {
      const i = order[h],
        b = paths[i],
        j = i % n,
        p = ps[j],
        k = p.kind;
      if (i >= n) {
        if (k === "capacitor")
          b.conductance =
            0.1 *
            Math.max(
              0,
              1 - this.charge[j] / Math.max(this.input[j] || b.v, 0.05),
            );
        else {
          const need =
            (1 - this.charge[j]) * 120 * capacity(p) +
            this.amps[j] * this.volts[j];
          b.conductance =
            Math.min(k === "battery" ? 25 : 20, need / chargeEfficiency) /
            Math.max(100, b.v * b.v);
        }
      } else if (electricLoad(k)) b.conductance += this.demand(r, i);
      let g = b.conductance;
      if (k === "resistor") {
        b.ratio = 1 / (1 + 10 * (p.strength ?? 1) * g);
        g *= b.ratio;
      }
      if (k === "transformer") g *= (b.ratio * b.ratio) / transformerEfficiency;
      for (const parent of b.parents)
        paths[parent].conductance += g / b.parents.length;
    }
  }
  tick(r: Run, prev: boolean[]) {
    if (!this.supplies.length && !this.passive.length && !this.loads.length)
      return;
    const { parts: ps, bodies: bs, circuit: c, gone } = r,
      n = ps.length;
    const { paths, order } = this.routes(r, prev);
    this.balance(r, paths, order);
    this.input.fill(0);
    this.amps.fill(0);
    this.volts.fill(0);
    for (const i of this.supplies) c.active[i] = false;
    for (const i of this.passive) c.active[i] = false;
    for (const i of this.loads) {
      const p = ps[i];
      if (
        !this.connected[i] &&
        !gone.has(i) &&
        c.active[i] &&
        !this.signals[i].length &&
        p.kind !== "electro" &&
        p.kind !== "tesla"
      )
        this.volts[i] = 10;
      c.active[i] = this.volts[i] > 0;
      if (c.active[i]) this.amps[i] = this.volts[i] * this.demand(r, i);
    }
    // Propagate actual terminal voltages and branch currents to each load.
    for (const i of order) {
      const j = i % n,
        p = ps[j],
        k = p.kind,
        b = paths[i];
      const v = b.parents.length
        ? b.parents.reduce((sum, x) => sum + paths[x].v, 0) / b.parents.length
        : b.v;
      b.v = Math.min(
        v * b.ratio,
        b.conductance ? b.limit / b.conductance : Infinity,
      );
      if (k === "fuse" && b.v * b.conductance > (p.strength ?? 1.5) + 1e-9) {
        this.blown.add(i);
        r.sound("balloon", 0.45, p.x);
        b.v = 0;
      }
      if (b.v * b.conductance > 1e-6)
        for (const x of b.parents) {
          if (!this.flowing.has(x)) this.flowing.set(x, new Set());
          this.flowing.get(x)!.add(j);
        }
      if (i >= n) {
        this.input[j] = b.v;
        continue;
      }
      if (!carriesPower(k) && !electricLoad(k)) continue;
      this.volts[i] = b.v;
      this.amps[i] = b.v * b.conductance;
      c.active[i] = b.v >= (k === "capacitor" ? 5 : 0.05);
      if (shaft(k) && this.amps[i]) {
        const damping = Math.min(0.08, 0.0015 * this.amps[i] * b.v);
        M.Body.setAngularVelocity(bs[i], bs[i].angularVelocity * (1 - damping));
      }
    }
    for (const i of this.loads)
      if (ps[i].kind === "speaker" && c.active[i] && !prev[i])
        r.sound("speaker", Math.min(1, this.level(i)), ps[i].x);
    this.store(r, paths);
  }
  private store(r: Run, paths: Branch[]) {
    const { parts: ps, circuit: c, gone } = r,
      n = ps.length;
    for (const i of this.stores) {
      if (gone.has(i)) continue;
      const p = ps[i],
        before = this.charge[i],
        v = this.input[i];
      if (p.kind === "capacitor") {
        const dt = 1 / (120 * (p.strength ?? 1));
        const incoming = Math.min(
          Math.max(0, v - before),
          10 * v * (paths[n + i]?.conductance ?? 0),
        );
        this.charge[i] = clamp(
          before + dt * (incoming - 10 * this.amps[i]),
          0,
          40,
        );
      } else {
        const net =
          chargeEfficiency * v * v * (paths[n + i]?.conductance ?? 0) -
          this.volts[i] * this.amps[i];
        const value = before + net / (120 * capacity(p));
        this.charge[i] = value < 1e-10 ? 0 : Math.min(1, value);
        if (!this.charge[i]) c.active[i] = false;
      }
      this.flow[i] = Math.sign(this.charge[i] - before);
    }
  }
  reading(i: number, k: string) {
    if (k === "cell" || k === "battery") return this.charge[i];
    if (k === "capacitor") return Math.min(1, this.charge[i] / 10);
    if (k === "fuse" && this.blown.has(i)) return -1;
    if (k === "ammeter") return this.amps[i];
    return this.volts[i];
  }
}
