import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import M from "matter-js";
import { carriesPower, electricLoad, part as p } from "../src/registry.ts";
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
        wired(p("voltmeter", 670, 160), 4),
        p("lamp", 900, 160),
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
  assert(a.power.volts[1] < 10);
  step(a, 3);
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

const wire = (k: string, x: number, ...to: number[]) =>
  wired(p(k, x, 160), ...to);
const close = (a: number, b: number) =>
  assert(Math.abs(a - b) < 1e-7, a + " vs " + b);

test("A blue signal never supplies a load, power wire or storage. It enables a separately powered device", () => {
  for (const kind of [
    "lamp",
    "motor",
    "speaker",
    "fan",
    "electro",
    "laser",
    "belt",
    "winch",
    "tesla",
    "capacitor",
    "cell",
    "resistor",
    "ammeter",
  ]) {
    const ps = [wire("not", 120, 1), p(kind, 750, 160)];
    const r = step(new Run(ps, 0), 150);
    assert(r.circuit.active[0]);
    assert(!r.circuit.active[1], kind);
    assert.equal(r.power.volts[1], 0);
    assert.equal(r.power.charge[1], 0);
    if (kind === "lamp") assert.match(machineHint(r)!.advice, /battery/);
  }
  const ps = [
    wire("battery", 120, 2),
    { ...wire("timer", 360, 2), delay: 1 },
    bulb(),
  ];
  const r = step(new Run(ps), 120);
  assert(!r.circuit.active[2]);
  assert.equal(r.power.charge[0], 1);
  step(r, 120);
  close(r.power.charge[0], 0.95);
  assert(r.circuit.active[2]);
  step(r);
  assert(!r.circuit.active[2] && !r.power.carriesCurrent(0, 2));
});
test("Meters do not create loads. Parallel branches draw independent currents and only their own fuse opens", () => {
  for (const count of [0, 1, 2, 3]) {
    const ps = [
      wire("battery", 90, 1, 2),
      p("voltmeter", 160, 400),
      wire("ammeter", 305, 3),
      wire("fuse", 510, ...Array.from({ length: count }, (_, j) => j + 4)),
      ...Array.from({ length: count }, (_, j) => p("lamp", 780, 110 + 160 * j)),
    ];
    const r = step(new Run(ps), 8);
    assert.equal(r.power.blown.has(3), count > 1);
    assert.equal(r.power.amps[2], count > 1 ? 0 : count);
    assert.equal(r.power.volts[1], 10);
    if (!count) assert.equal(r.power.charge[0], 1);
    if (count > 1) {
      ps[0].links!.push({ type: "wire", to: ps.length });
      ps.push(p("lamp", 400, 415));
      const other = step(new Run(ps), 5);
      assert(other.circuit.active.at(-1));
      assert.equal(other.power.amps[0], 1);
      assert.equal(other.power.amps[2], 0);
    }
  }
});
test("The resistance of a branch includes all its bulbs and zero-current probes", () => {
  const ps = [
    wire("battery", 90, 1),
    wire("resistor", 300, 2),
    wire("resistor", 510, 3, 4),
    p("voltmeter", 740, 430),
    bulb(),
  ];
  const r = step(new Run(ps), 120);
  close(r.power.volts[3], 10 / 3);
  close(r.power.amps[0], 1 / 3);
  close(r.animation.get(4)!.level, 1 / 3);
  close(r.power.charge[0], 1 - 1 / 60);
  ps[2] = wire("resistor", 510, 3, 4, 5);
  ps.push(p("lamp", 900, 390));
  close(step(new Run(ps), 5).power.volts[3], 2);
  ps[2] = wire("resistor", 510, 3);
  close(step(new Run(ps), 5).power.volts[3], 10);
});
test("Transformer boosts voltage at a cost, and identical parallel batteries share consumption", () => {
  const ps = [wire("battery", 100, 1), wire("transformer", 350, 2), bulb()];
  const r = step(new Run(ps), 40);
  close(r.power.volts[2], 20);
  close(r.power.amps[2], 2);
  close(r.power.amps[0], 4 / 0.9);
  const pair = [
    wire("battery", 100, 1),
    bulb(),
    wired(p("battery", 100, 430), 1),
  ];
  for (const order of [
    [0, 1, 2],
    [2, 1, 0],
  ]) {
    const run = step(new Run(subset(pair, order)), 120);
    close(run.power.charge[0], 0.975);
    close(run.power.charge[2], 0.975);
  }
});
test("Advanced battery settings apply to portable custom puzzles, starting charge and maximum current", () => {
  const ps = [
    { ...wire("battery", 95, 1, 2), currentLimit: 1, initialCharge: 50 },
    bulb(),
    p("lamp", 740, 405),
  ];
  const d = decode(
    encode({
      parts: ps,
      title: "Two bulbs",
      level: -1,
      puzzle: { goal: "lamp", stock: { battery: 1 }, par: 1, bonus: 5 },
    }),
  );
  const r = step(new Run(d.parts), 120);
  assert(custom(d).win(r));
  close(r.power.volts[1], 5);
  close(r.power.amps[0], 1);
  close(r.power.charge[0], 0.475);
  close(new Run(d.parts).power.charge[0], 0.5);
  const flat = step(
    new Run([{ ...ps[0], initialCharge: 0 }, ...ps.slice(1)]),
    5,
  );
  assert(!flat.circuit.active[1]);
  const weak = step(
    new Run([{ ...ps[0], initialCharge: 2, currentLimit: 5 }, ...ps.slice(1)]),
  );
  assert(weak.power.volts[1] > 0 && weak.power.volts[1] < 10);
});
test("Capacitor holds when isolated and discharges faster with more parallel bulbs", () => {
  const volts = [0, 1, 3].map((count) => {
    const ps = [
      wire("battery", 84, 1),
      { ...control(), reverse: true },
      wire("capacitor", 551, 3),
      wired(
        p("switch", 710, 160),
        ...Array.from({ length: count }, (_, i) => 4 + i),
      ),
      ...Array.from({ length: count }, (_, i) => p("lamp", 910, 100 + i * 160)),
    ];
    const r = step(new Run(ps), 360),
      at = r.power.charge[2];
    r.circuit.toggles.add(1);
    r.circuit.toggles.add(3);
    step(r, 90);
    if (!count) close(r.power.charge[2], at);
    return r.power.charge[2];
  });
  assert(
    volts[0] > 9 && volts[0] > volts[1] && volts[1] > volts[2] && volts[2] > 0,
  );
});
test("Solar voltage reflects beam intensity and angle. A motor starts directly from the panel", () => {
  const run = (intensity: number, a: number) =>
    step(
      new Run(
        [
          { ...p("laser", 120, 160), intensity },
          wired(p("solar", 400, 160, a), 2),
          p("motor", 770, 160),
        ],
        0,
      ),
      90,
    );
  const bright = run(1, 0),
    dim = run(0.25, 0),
    tilted = run(1, 60);
  close(bright.power.volts[2], 10);
  close(dim.power.volts[2], 5);
  assert(tilted.power.volts[2] < 10 && tilted.power.volts[2] > 5);
  assert(
    bright.bodies[2].angularVelocity > dim.bodies[2].angularVelocity &&
      dim.bodies[2].angularVelocity > 0,
  );
});
test("Motor and laser return paths lose energy even while recharging", () => {
  for (const parts of [
    [
      { ...p("motor", 550, 160), links: [{ type: "drive" as const, to: 2 }] },
      wired(p("generator", 550, 430), 0),
    ],
    [p("laser", 360, 160), wire("solar", 750, 0)],
  ]) {
    const r = step(new Run([wire("battery", 100, 1), ...parts], 0), 240);
    assert(r.power.amps[2] > 0 && r.power.charge[0] < 0.98);
    step(r, 4200);
    assert(!r.circuit.active[1]);
    assert(r.power.charge[0] < 0.01);
  }
});
test("Loading a spinning generator slows it. Stalling a motor increases demand", () => {
  const spin = (loaded: boolean) => {
    const r = new Run(
      [loaded ? wire("generator", 180, 1) : p("generator", 180, 160), bulb()],
      0,
    );
    M.Body.setAngularVelocity(r.bodies[0], 0.045);
    return step(r, 30).bodies[0].angularVelocity;
  };
  assert(spin(true) < spin(false));
  const run = (fixed: boolean) =>
    step(
      new Run([wire("battery", 110, 1), { ...p("motor", 500, 160), fixed }], 0),
      120,
    );
  assert(run(true).power.amps[0] > run(false).power.amps[0]);
});
test("Puzzle signals require their intended control as well as power", () => {
  for (const i of [7, 8]) {
    const ps = levels[i].setup;
    assert(
      !levels[i].win(step(new Run([...ps, wire("battery", 200, 0)]), 120)),
    );
    assert(!levels[i].win(step(new Run([...ps, wire("not", 200, 0)]), 120)));
  }
});

test("Every supplied example and puzzle uses real power for its wired electrical devices", () => {
  const sample = decode(
    readFileSync(
      new URL("../WonderWorks-Bounce-and-press.json", import.meta.url),
      "utf8",
    ),
  );
  for (const { title, parts } of [
    ...examples,
    sample,
    ...levels.map((l) => ({ title: l.title, parts: l.setup })),
  ]) {
    const r = new Run(parts);
    parts.forEach(({ kind }, i) => {
      const inputs = r.circuit.sources[i];
      if (electricLoad(kind) && inputs.length)
        assert(
          inputs.some((j) => carriesPower(parts[j].kind)),
          title + " / " + kind,
        );
    });
  }
  const r = step(new Run(sample.parts), 260);
  assert.equal(r.circuit.count[7], 1);
  assert(r.circuit.active[6] && r.power.amps[8] > 0);
});
