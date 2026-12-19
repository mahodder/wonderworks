import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { airMachines } from "../src/air-lab.ts";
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
const scene = (i: number) => structuredClone(airMachines[i].parts);
test("A tank feeds a motor after charging and isolates the supply with a valve", () => {
  const ps = scene(1),
    r = step(new Run(ps), 60);
  assert(r.air.pressure(2) > 0.5);
  const rec = new Recording();
  rec.input(r, 1, true);
  step(r, 250);
  assert(r.air.pressure(2) < 0.01);
  assert.equal(machineHint(r)?.target, 1);
  const remaining = r.air.pressure(0);
  step(r, 100);
  assert(Math.abs(r.air.pressure(0) - remaining) < 0.0001);
  assert.equal(ps[0].initialAir, 100);
});
test("Venting moves the collision surface and seeking restores it", async () => {
  const ps = scene(4),
    r = step(new Run(ps), 250),
    rec = new Recording();
  assert(r.bodies[3].circleRadius! > 50);
  rec.input(r, 3, true);
  step(r, 45);
  const copy = await reconstruct(
    ps,
    1,
    { width: 1000, height: 600 },
    rec.events,
    r.ticks,
  );
  assert.equal(copy!.r.bodies[3].circleRadius, r.bodies[3].circleRadius);
  step(r, 100);
  assert(Math.abs(r.bodies[3].circleRadius! - 32) < 0.01);
  assert.equal(ps[3].w, 64);
});
test("A low-pressure signal cycles real battery power", () => {
  const ps = scene(7),
    r = new Run(ps);
  let starts = 0,
    stops = 0;
  for (let t = 0; t < 1500; t++) {
    const prev = r.circuit.active[0];
    r.step();
    if (prev !== r.circuit.active[0]) prev ? stops++ : starts++;
  }
  assert(starts > 2 && stops > 2);
  ps.pop();
  assert.equal(step(new Run(ps)).air.pressure(1), 0);
});
test("Hoses reject loops, double inlets and water", () => {
  const ps = scene(6);
  assert(!targets(ps, ps[2], "air")(ps[1]));
  for (const link of [
    { type: "air", to: 1 },
    { type: "air", to: 3 },
    { type: "tube", to: 2 },
  ] as const) {
    const parts = [...ps, { ...p("airvalve", 110, 150), links: [link] }];
    assert.throws(() => decode(portable({ parts, title: "Bad", level: -1 })));
  }
  const loop: Part[] = [0, 1].map((i) => ({
    ...p("airvalve", 125 + i * 170, 300),
    links: [{ type: "air", to: 1 - i }],
  }));
  assert.throws(() =>
    decode(portable({ parts: loop, title: "Bad", level: -1 })),
  );
});
test("Air parts, belts and hoses round-trip, respect inlet limits and remap together", () => {
  for (const m of airMachines)
    assert.deepEqual(decode(encode({ ...m, level: -1 })).parts, m.parts);
  const ps = scene(3),
    d = { parts: ps, title: "Air", level: -1 };
  const block = copySelection(ps, [1, 2, 3]);
  assert.deepEqual(component(d, [1, 2, 3]).parts, block);
  assert.deepEqual(subset(step(new Run(ps)).parts, [1, 2, 3])[1].links, [
    { type: "drive", to: 2 },
  ]);
  assert.deepEqual(deleteSelection(ps, new Set([2])).parts[1].links, []);
  assert(!targets(ps, ps[2], "tube")(ps[1]));
  ps.push({ ...p("pump", 655, 127), links: [{ type: "tube", to: 2 }] });
  assert.throws(() => decode(portable(d)));
  const liftPart = { ...p("airpiston", 500, 425), area: 12, stroke: 700 };
  const result = decode(encode({ ...d, parts: [liftPart] })).parts[0];
  assert.equal(result.area, 3);
  assert.equal(result.stroke, 320);
});
test("A shared bulb puzzle accepts a pneumatic solution with locked generator and limited stock", () => {
  const ps = scene(3);
  const d = decode(
    encode({
      title: "Pneumatic",
      level: -1,
      parts: subset(ps, [3, 4]),
      puzzle: {
        goal: "lamp",
        stock: { compressor: 1, airmotor: 1 },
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
    { ...ps[0], links: [{ type: "air", to: 3 }] },
    { ...ps[2], links: [{ type: "drive", to: 0 }] },
  ];
  assert(l.win(step(new Run(parts))));
});
