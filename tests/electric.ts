import { test } from "node:test";
import assert from "node:assert/strict";
import M from "matter-js";
import { part as p } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { solarRecharge, examples, wired } from "../src/machines-examples.ts";
import {
  possible,
  pairOptions,
  routeThrough,
  routesThrough,
  subset,
} from "../src/graph.ts";
import { machineHint } from "../src/machine-hints.ts";
import { encode, decode } from "../src/share.ts";
import { custom } from "../src/custom.ts";
import { levels } from "../src/levels.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";
import { Screening } from "../src/cinema.ts";
const board = { width: 1000, height: 600 };
function step(r: Run, n = 1) {
  for (let i = 0; i < n; i++) r.step();
  return r;
}
const battery = (to: number) =>
  wired({ ...p("battery", 100, 160), delay: 2 }, to);
const control = (k = "switch", to = 2) => wired(p(k, 340, 160), to);
const bulb = () => p("lamp", 700, 160);
for (const k of ["switch", "button"]) {
  test(
    k +
      " changes position without inventing a supply, including taps and impacts",
    () => {
      const ps = [control(k, 1), bulb()];
      const r = new Run(ps);
      new Recording().input(r, 0, true);
      r.circuit.pulses.add(0);
      step(r, 130);
      assert(r.circuit.closed.has(0));
      assert(!r.circuit.active[0] && !r.circuit.active[1]);
      assert.equal(r.power.volts[0], 0);
      assert.match(machineHint(r)!.advice, /battery/);
      assert(
        !levels[5].win(
          step(new Run([bulb(), { ...control(k, 0), reverse: true }]), 20),
        ),
      );
    },
  );
  test(
    k +
      " carries the incoming voltage only while closed and idle charge is retained",
    () => {
      const ps = [
        battery(1),
        wired(p("resistor", 220, 160), 2),
        control(k, 3),
        p("voltmeter", 670, 160),
      ];
      const r = step(new Run(ps), 310);
      assert.equal(r.power.charge[0], 1);
      const rec = new Recording();
      rec.input(r, 2, true);
      step(r, 5);
      assert.equal(r.power.volts[3], 5);
      assert(r.power.charge[0] < 1);
      rec.input(r, 2, k === "switch");
      step(r, 5);
      assert.equal(r.power.volts[3], 0);
      const reserve = r.power.charge[0];
      assert.equal(step(r, 600).power.charge[0], reserve);
    },
  );
}
test("A direct wire bypasses the control until explicitly rerouted, without disturbing other links", () => {
  const ps = [
    wired(p("battery", 100, 160), 2, 3),
    control(),
    bulb(),
    p("speaker", 700, 400),
  ];
  const before = step(new Run(ps), 120);
  assert(before.circuit.active[2]);
  assert.match(machineHint(before)!.title, /around/);
  assert(routeThrough(ps, 1, 0));
  assert.deepEqual(
    ps[0].links?.map((l) => l.to),
    [3, 1],
  );
  const r = step(new Run(ps), 3);
  assert(!r.circuit.active[2] && r.circuit.active[3]);
  r.circuit.toggles.add(1);
  assert(step(r, 2).circuit.active[2]);
  assert(!routeThrough(ps, 1, 0));
  ps[0] = { ...battery(2), locked: true };
  assert.deepEqual(routesThrough(ps, 1), []);
});
test("Series controls require both, parallel branches add load and flatten the battery sooner", () => {
  const r = new Run([
    battery(1),
    { ...control(), reverse: true },
    control("button", 3),
    bulb(),
  ]);
  step(r, 200);
  assert.equal(r.power.charge[0], 1);
  r.circuit.held.add(2);
  assert(step(r, 2).circuit.active[3]);
  r.circuit.toggles.add(1);
  assert(!step(r, 3).circuit.active[3]);
  const ps = [wired(battery(1), 1, 2), bulb(), p("lamp", 700, 370)];
  const a = step(new Run(ps), 120);
  assert.equal(a.power.charge[0], 0);
  assert(!step(a).circuit.active[1]);
  const b = step(new Run([battery(1), bulb()]), 120);
  assert(Math.abs(b.power.charge[0] - 0.5) < 1e-8);
  assert.equal(new Run(ps).power.charge[0], 1);
});
for (const k of ["generator", "turbine", "solar"]) {
  test(
    k + " restores a discharged battery through a switched charging lead",
    () => {
      const ps = [
        battery(1),
        bulb(),
        wired(p(k, 320, 400), 3),
        control("switch", 0),
      ];
      ps[3].y = 400;
      ps[3].x = 570;
      if (k === "solar") ps.push(p("laser", 110, 400));
      assert(possible(ps[2], ps[0], "wire"));
      const r = step(new Run(ps, 0), 260);
      assert(!r.circuit.active[1]);
      assert.equal(r.power.charge[0], 0);
      r.circuit.toggles.add(3);
      for (let t = 0; t < 130; t++) {
        if (k !== "solar") M.Body.setAngularVelocity(r.bodies[2], 0.1);
        r.step();
      }
      assert(r.power.charge[0] > 0.45 && r.circuit.active[1]);
      r.circuit.toggles.clear();
      assert.equal(step(r, 250).power.charge[0], 0);
    },
  );
}
test("Neither a battery feedback path nor a digital timer can refill the battery", () => {
  const ps = [
    wired(battery(1), 1, 2),
    bulb(),
    { ...control("switch", 0), reverse: true },
    wired(p("timer", 230, 430), 0),
  ];
  const r = step(new Run(ps), 850);
  assert.equal(r.power.charge[0], 0);
  assert(!r.circuit.active[1]);
  assert(!possible(ps[3], ps[0], "wire"));
  assert(!possible(ps[0], battery(0), "wire"));
});
test("Supply and charge survive reordering, shared and custom machines, replay and seek", async () => {
  const original = structuredClone(solarRecharge.parts);
  const d = decode(
    encode({
      parts: original,
      title: "Battery lab",
      level: -1,
      puzzle: { goal: "lamp", stock: { battery: 1 }, par: 1, bonus: 5 },
    }),
  );
  const r = new Run(d.parts);
  const rec = new Recording();
  for (let t = 0; t < 860; t++) {
    if (t === 650 || t === 790) rec.input(r, 2, t === 650);
    if (t === 710) rec.input(r, 4, true);
    if (t === 620) assert(!custom(d).win(r));
    if (t === 672) assert(custom(d).win(r));
    r.step();
  }
  const saved = await reconstruct(d.parts, 1, board, rec.events, r.ticks);
  const film = new Screening(d.parts, 1, board, rec.events, r.ticks);
  while (!film.finished) film.advance(30, true);
  for (const replay of [film.run, saved!.r]) {
    assert.deepEqual(replay.power.charge, r.power.charge);
    assert.deepEqual(replay.circuit.active, r.circuit.active);
  }
  assert.deepEqual(original, solarRecharge.parts);
  const copy = subset(d.parts, [5, 4, 3]);
  assert(step(new Run(copy), 3).circuit.active[0]);
  assert(!step(new Run(subset(copy, [0, 1])), 3).circuit.active[0]);
  assert(
    pairOptions(
      [bulb(), control("switch", 0), battery(1)].map((q) => ({
        ...q,
        links: [],
      })),
      [1, 2],
    ).some((x) => x.type === "wire" && x.source === 2),
  );
});
test("Every example control has a supply", () => {
  for (const { title, parts } of examples) {
    const r = new Run(parts);
    parts.forEach(({ kind }, i) => {
      if (kind === "switch" || kind === "button")
        assert(r.circuit.sources[i].length, title);
    });
  }
});
test("Routing both loose controls uses the order selected and leaves an existing powered branch alone", () => {
  const ps = [battery(2), control(), bulb(), control("button")];
  ps[3].y = 365;
  const original = structuredClone(ps);
  assert(routeThrough(ps, 1, 1));
  assert.deepEqual(
    ps.map((q) => q.links?.[0].to),
    [1, 3, undefined, 2],
  );
  const r = new Run(ps);
  r.circuit.held.add(3);
  assert(!step(r, 5).circuit.active[2]);
  r.circuit.toggles.add(1);
  assert(step(r, 5).circuit.active[2]);
  r.circuit.held.clear();
  assert(!step(r, 5).circuit.active[2]);
  original[0].links!.push({ type: "wire", to: 3 });
  assert.equal(routesThrough(original, 1).length, 1);
  original[3].locked = true;
  assert(!routeThrough(original, 3, 0));
});
