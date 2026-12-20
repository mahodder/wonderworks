import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { factoryMachines } from "../src/factory-lab.ts";
import { part as p, type Part } from "../src/registry.ts";
import { component } from "../src/inventions.ts";
import { subset } from "../src/graph.ts";
import { deleteSelection, copySelection } from "../src/editor.ts";
import { decode, encode } from "../src/share.ts";
import { custom } from "../src/custom.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";
import { machineHint } from "../src/machine-hints.ts";
const step = (r: Run, t = 500) => {
  while (t--) r.step();
  return r;
};
const scene = (i: number) => structuredClone(factoryMachines[i].parts);
test("Signal edges queue simultaneous deliveries and the counter resets with the machine", () => {
  const ps: Part[] = [
    p("parcel", 450, 120),
    p("parcel", 550, 120),
    { ...p("dispatch", 500, 507), links: [{ type: "wire", to: 3 }] },
    { ...p("batch", 800, 450), batchSize: 2 },
  ];
  const r = step(new Run(ps));
  assert.deepEqual(r.circuit.count, [0, 0, 2, 2]);
  assert(r.circuit.active[3]);
  assert.equal(new Run(ps).circuit.count[3], 0);
});
test("Wrong labels pass through, new labels stay inside the run, and deliveries clear generated cargo", () => {
  const ps = scene(6);
  const r = step(new Run(ps));
  assert.equal(r.factory.loose.size, 0);
  assert.equal(r.factory.stamped, 3);
  ps.splice(1, 1);
  const wrong = step(new Run(ps));
  assert.equal(wrong.circuit.count[1], 0);
  assert.equal(machineHint(wrong)?.target, 1);
  const parcel = p("parcel", 500, 87);
  const printed = step(new Run([parcel, {...p("stamper", 500, 230),route:1}]));
  assert.equal(printed.parts[0].route, 1);
  assert.equal(parcel.route, undefined);
});
test("Feeder waits for a free outlet. Conveyor carries generated parcels through the scanner", () => {
  const ps = scene(1);
  ps[0] = { ...p("feeder", 198, 56), batchSize: 1 };
  const r = step(new Run(ps));
  assert.equal(r.circuit.count[3], 1);
  assert(r.circuit.wiredBells.has(2));
  const jam = step(new Run([ps[0], p("platform", 198, 121)]));
  assert.equal(jam.circuit.count[0], 0);
  assert.equal(machineHint(jam)?.target, 0);
});
test("Tapping a diverter changes the destination in replay", async () => {
  const ps = scene(2),
    r = new Run(ps),
    rec = new Recording();
  step(r, 15);
  rec.input(r, 1, true);
  step(r);
  rec.input(r, 1, false);
  step(r, 220);
  assert.deepEqual(r.circuit.count.slice(2), [0, 1]);
  const seek = await reconstruct(
    ps,
    1,
    { width: 1000, height: 600 },
    rec.events,
    r.ticks,
  );
  assert.deepEqual(seek!.r.circuit.count, r.circuit.count);
});
test("Factory component, clipboard, deletion, paused state, imported limits and custom order", () => {
  for (const m of factoryMachines)
    assert.deepEqual(decode(encode({ ...m, level: -1 })).parts, m.parts);
  const ps = scene(7),
    d = { parts: ps, title: "Order", level: -1 };
  const ids = [0, 1, 2];
  assert.deepEqual(copySelection(ps, ids), component(d, ids).parts);
  assert.deepEqual(subset(step(new Run(ps)).parts, ids)[2].links, [
    { type: "wire", to: 0 },
  ]);
  assert.deepEqual(deleteSelection(ps, new Set([2])).parts[1].links, []);
  const target = decode(
    encode({
      ...d,
      parts: [{ ...p("dispatch", 500, 510), route: 1 }],
      puzzle: { goal: "dispatch", par: 1, bonus: 5, stock: { feeder: 1 } },
    }),
  );
  const level = custom(target),
    build = (route: number) =>
      step(new Run([...level.setup, { ...p("feeder", 500, 77), route }]));
  assert(!level.win(build(0)));
  assert(level.win(build(1)));
  const q = decode(
    encode({ ...d, parts: [{ ...ps[0], batchSize: 1e6, route: 50 }] }),
  ).parts[0];
  assert.equal(q.batchSize, 20);
  assert.equal(q.route, 2);
});
