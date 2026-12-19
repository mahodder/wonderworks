import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import {
  hydraulicMachines,
  hydraulicDiscoveries,
} from "../src/hydraulic-lab.ts";
import { machineHint } from "../src/machine-hints.ts";
import { subset, targets } from "../src/graph.ts";
import { component } from "../src/inventions.ts";
import { copySelection, deleteSelection } from "../src/editor.ts";
import { custom } from "../src/custom.ts";
import { decode, encode, portable } from "../src/share.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";

function step(r: Run, n = 400) {
  while (n--) r.step();
  return r;
}
const scene = (i: number) => structuredClone(hydraulicMachines[i].parts);
const lift = (r: Run, i = 3) => r.hydraulics.cylinders.get(i)!;
test("A gauge passes drops on and measures pressure at its own height", () => {
  const ps = scene(0);
  const r = step(new Run(ps));
  const pressure = (i: number) => r.hydraulics.pressure.get(i)!;
  assert(pressure(2) > 1 && pressure(3) > pressure(2));
  assert.equal(lift(r).travel, 200);
  ps[0].y = 530;
  ps[0].strength = 0.5;
  const low = step(new Run(ps));
  assert.equal(low.hydraulics.pressure.get(2), 0);
  assert.equal(lift(low).travel, 0);
  assert.equal(machineHint(low)?.target, 2);
});
test("A full tank lifts the crate and returns it after draining. Pressure falls with the waterline", () => {
  const ps = scene(3),
    r = step(new Run(ps), 120);
  const high = r.hydraulics.pressure.get(1)!;
  step(r, 200);
  assert(high > r.hydraulics.pressure.get(1)!);
  assert(r.parts[3].y < 230);
  step(r, 650);
  assert.equal(r.reservoirs.level(0), 0);
  assert.equal(lift(r, 2).travel, 0);
  assert(r.parts[3].y > 370);
  assert.deepEqual(ps, scene(3));
});
test("A larger face lifts more but needs more water for the same travel", () => {
  const ps = hydraulicDiscoveries[1].start();
  const stalled = step(new Run(ps));
  assert(lift(stalled, 0).blocked);
  assert.equal(machineHint(stalled)?.target, 0);
  ps[0].area = 2.5;
  const big = step(new Run(ps), 210);
  assert(lift(big, 0).travel > 40 && big.parts[1].y < 344);
  ps[0].area = 1;
  ps[2].strength = 3;
  assert(lift(step(new Run(ps), 210), 0).travel > lift(big, 0).travel);
});
test("A fixed obstacle stops a moving plate and an unpinned base cannot push", () => {
  const ps = scene(0).slice(0, 4);
  ps.push(p("platform", 743, 298, 0, 140, 24));
  const r = step(new Run(ps));
  assert(lift(r).blocked && lift(r).travel <= 104 && lift(r).travel > 100);
  ps[3].fixed = false;
  assert(!step(new Run(ps)).hydraulics.cylinders.has(3));
});
test("Tap closure stops new flow. Replay reconstructs extension, cargo position and retraction", async () => {
  const ps = scene(0),
    r = step(new Run(ps), 190),
    rec = new Recording();
  assert(lift(r).travel > 0);
  rec.input(r, 1, true);
  rec.input(r, 1, false);
  step(r, 420);
  assert.equal(lift(r).travel, 0);
  rec.input(r, 1, true);
  rec.input(r, 1, false);
  step(r, 230);
  const copy = (await reconstruct(
    ps,
    1,
    { width: 1000, height: 600 },
    rec.events,
    r.ticks,
  ))!.r;
  assert.equal(lift(copy).travel, lift(r).travel);
  assert.equal(copy.parts[4].y, r.parts[4].y);
  assert(lift(r).travel > 0);
});
test("A throttled line moves less volume. A wired pump without power does no work", () => {
  const ps = scene(0);
  const normal = lift(step(new Run(ps), 200)).travel;
  ps[1].strength = 0.5;
  const half = lift(step(new Run(ps), 200)).travel;
  assert(half > 0 && half < normal * 0.65);
  ps.push({ ...p("switch", 120, 380), links: [{ type: "wire", to: 0 }] });
  assert.equal(lift(step(new Run(ps))).travel, 0);
});
test("Water motor drives in both directions and needs flow to start", () => {
  const ps = scene(2);
  for (const reverse of [true, false]) {
    ps[2].reverse = reverse;
    const r = step(new Run(ps));
    assert.equal(Math.sign(r.bodies[3].angularVelocity), reverse ? -1 : 1);
    assert(r.power.carriesCurrent(3, 4));
    assert(r.reservoirs.drains.get(5)! > 0);
  }
  // A loose jet can transfer a little momentum without pressurising the shaft.
  delete ps[1].links;
  const splash = step(new Run(ps));
  assert.equal(splash.hydraulics.pressure.get(2), 0);
  assert(Math.abs(splash.bodies[2].angularVelocity) < 0.01);
  delete ps[0].links;
  assert(!step(new Run(ps)).circuit.active[4]);
});
test("Hydraulic parts, belts and tubes round-trip, respect inlet limits and remap together", () => {
  for (const m of hydraulicMachines)
    assert.deepEqual(decode(encode({ ...m, level: -1 })).parts, m.parts);
  const ps = scene(2),
    d = { parts: ps, title: "Water", level: -1 };
  const block = copySelection(ps, [1, 2, 3]);
  assert.deepEqual(component(d, [1, 2, 3]).parts, block);
  assert.deepEqual(subset(step(new Run(ps)).parts, [1, 2, 3])[1].links, [
    { type: "drive", to: 2 },
  ]);
  assert.deepEqual(deleteSelection(ps, new Set([2])).parts[1].links, []);
  assert(!targets(ps, ps[2], "tube")(ps[1]));
  ps.push({ ...p("pump", 655, 127), links: [{ type: "tube", to: 2 }] });
  assert.throws(() => decode(portable(d)));
  const liftPart = { ...p("hydrolift", 500, 425), area: 12, stroke: 700 };
  const result = decode(encode({ ...d, parts: [liftPart] })).parts[0];
  assert.equal(result.area, 3);
  assert.equal(result.stroke, 320);
});
test("A shared bulb puzzle accepts a hydraulic solution with locked generator and limited stock", () => {
  const ps = scene(2);
  const d = decode(
    encode({
      title: "Hydro",
      level: -1,
      parts: subset(ps, [3, 4]),
      puzzle: {
        goal: "lamp",
        stock: { pump: 1, watermotor: 1 },
        par: 2,
        bonus: 6,
      },
    }),
  );
  const l = custom(d),
    locked = l.setup.map((q) => ({ ...q, locked: true }));
  assert(!l.win(step(new Run(locked))));
  const parts: Part[] = [
    ...locked,
    { ...ps[0], links: [{ type: "hose", to: 3 }] },
    { ...ps[2], links: [{ type: "drive", to: 0 }] },
  ];
  assert(l.win(step(new Run(parts))));
});
