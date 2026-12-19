import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { waterLabMachines, waterLabDiscoveries } from "../src/water-lab.ts";
import { wired } from "../src/machines-examples.ts";
import { machineHint } from "../src/machine-hints.ts";
import { subset, possible } from "../src/graph.ts";
import { copySelection, deleteSelection } from "../src/editor.ts";
import { component } from "../src/inventions.ts";
import { custom } from "../src/custom.ts";
import { decode, encode } from "../src/share.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";

function step(r: Run, n = 240) {
  while (n--) r.step();
  return r;
}
const base = (): Part[] => [
  { ...p("pump", 95, 110), autoFill: true, links: [{ type: "hose", to: 1 }] },
  p("tank", 855, 370),
];
test("A splash briefly closes a powered contact without consuming the falling drop", () => {
  const ps = structuredClone(waterLabMachines[0].parts);
  ps[3].x = 275;
  const r = step(new Run(ps), 130);
  assert.equal(machineHint(r)?.target, 1);
  assert(!r.circuit.active[2]);
  r.plumbing.emit(r, 495, 296, 0, 3);
  step(r, 1);
  assert(r.power.carriesCurrent(1, 2) && r.circuit.active[2]);
  step(r, 105);
  assert(!r.circuit.active[2]);
  assert.equal(r.reservoirs.drains.get(4), 1);
  ps[0].links = [];
  ps[3].x = 495;
  const dry = step(new Run(ps));
  assert(dry.waterControls.wet.has(1) && !dry.circuit.active[2]);
  assert(!possible(p("levelsensor", 100, 100), ps[1], "wire"));
});
test("Steady water closes a contact until the waterline falls. A level signal alone cannot power a pump", () => {
  const ps = [
    { ...p("basin", 420, 250), initialWater: 100 },
    wired(p("watercontact", 400, 250), 2),
    p("lamp", 740, 250),
    wired(p("battery", 115, 250), 1),
  ];
  const r = step(new Run(ps), 4);
  assert(r.circuit.active[2]);
  r.circuit.toggles.add(0);
  step(r, 360);
  assert(!r.waterControls.wet.has(1) && !r.circuit.active[2]);
  const s = step(
    new Run([
      p("pool", 300, 250),
      wired(p("levelsensor", 300, 250), 2),
      p("pump", 700, 120),
    ]),
  );
  assert(
    s.circuit.active[1] && !s.circuit.active[2] && s.power.missingSupply(2),
  );
});
test("Level probes ignore stray drops and a low probe outside the container stays off", () => {
  const ps = [
    p("tank", 550, 330),
    { ...p("levelsensor", 250, 330), reverse: true },
    p("levelsensor", 550, 330),
  ];
  const r = new Run(ps);
  r.plumbing.emit(r, 550, 330, 0, 1);
  step(r, 1);
  assert(!r.circuit.active[1] && !r.circuit.active[2]);
  step(r, 130);
  assert.equal(machineHint(r)?.target, 1);
  ps[1].x = 550;
  assert(step(new Run(ps), 1).circuit.active[1]);
});
test("Long hoses count in-flight drops. A stopped pump uses no power and resumes only below its low mark", async () => {
  const ps = base();
  ps.push(wired(p("battery", 300, 290), 0));
  const r = step(new Run(ps), 540),
    s = r.reservoirs.stores.get(1)!;
  assert.equal(s.amount, Math.round(s.size * 0.75));
  assert.equal(s.spilled, 0);
  assert.equal(r.power.amps[2], 0);
  const rec = new Recording();
  rec.input(r, 1, true);
  rec.input(r, 1, false);
  step(r, 40);
  assert(!r.circuit.active[0]);
  step(r, 70);
  assert(r.circuit.active[0]);
  rec.input(r, 1, true);
  rec.input(r, 1, false);
  step(r, 400);
  assert.equal(r.waterControls.starts.get(0), 2);
  const replay = await reconstruct(
    ps,
    1,
    { width: 1000, height: 600 },
    rec.events,
    r.ticks,
  );
  assert.deepEqual(replay!.r.reservoirs.stores, r.reservoirs.stores);
  assert.deepEqual(replay!.r.waterControls.starts, r.waterControls.starts);
  assert.equal(new Run(ps).reservoirs.level(1), 0);
});
test("Auto-fill respects external power, stored starting level and missing targets", () => {
  const ps = base();
  ps.push(wired({ ...p("battery", 220, 300), initialCharge: 0 }, 0));
  assert.equal(step(new Run(ps)).reservoirs.level(1), 0);
  ps.pop();
  ps[1].initialWater = 55;
  assert(!step(new Run(ps)).waterControls.starts.size);
  const cut = deleteSelection(ps, new Set([1])).parts;
  const r = step(new Run(cut));
  assert(!r.machines.drops.length && machineHint(r)?.target === 0);
  assert(step(new Run([p("pump", 195, 145)])).machines.drops.length);
});
test("Controls survive sharing, components, clipboard and paused copies with their endpoints", () => {
  for (const machine of waterLabMachines)
    assert.deepEqual(
      decode(encode({ ...machine, level: -1 })).parts,
      machine.parts,
    );
  const ps = base();
  ps[0].startAt = 60;
  ps[0].stopAt = 45;
  ps.push(wired({ ...p("levelsensor", 845, 355), reverse: true }, 0));
  const d = decode(encode({ title: "Refill", level: -1, parts: ps }));
  assert.equal(d.parts[0].startAt, 40);
  assert.equal(d.parts[0].stopAt, 45);
  const block = copySelection(d.parts, [0, 1, 2]);
  assert.deepEqual(component(d, [0, 1, 2]).parts, block);
  assert.deepEqual(subset(step(new Run(d.parts)).parts, [0, 1, 2]), d.parts);
  assert.deepEqual(subset(d.parts, [0, 2])[1].links, [{ type: "wire", to: 0 }]);
});
test("Imported custom bulb puzzles retain contact wiring and pump stock", () => {
  const parts = structuredClone(waterLabMachines[0].parts.slice(0, 3));
  const l = custom(
    decode(
      encode({
        title: "Splash",
        level: -1,
        parts,
        puzzle: { goal: "lamp", stock: { pump: 1 }, par: 1, bonus: 5 },
      }),
    ),
  );
  assert.equal(l.stock.pump, 1);
  assert(!l.win(step(new Run(l.setup))));
  assert(l.win(step(new Run([...l.setup, p("pump", 495, 90)]))));
});
test("A full tank and an ordinary pump cannot earn an automatic stop stamp", () => {
  const page = waterLabDiscoveries[2],
    ps = page.start();
  ps[1].initialWater = 75;
  ps[0].autoFill = true;
  assert(!page.solved(step(new Run(ps)), ps));
  ps[0].autoFill = false;
  assert(!page.solved(step(new Run(ps)), ps));
});
