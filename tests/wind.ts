import assert from "node:assert/strict";
import test from "node:test";
import { Run } from "../src/physics.ts";
import { part as p, type Part } from "../src/registry.ts";
import { wired, windPower } from "../src/machines-examples.ts";
import { machineHint } from "../src/machine-hints.ts";
import { possible, subset, routeThrough } from "../src/graph.ts";
import { custom } from "../src/custom.ts";
import { decode, encode } from "../src/share.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";
import { Screening } from "../src/cinema.ts";
import { motionLayers } from "../src/motion-audio.ts";
import { levels } from "../src/levels.ts";

function advance(r: Run, n = 240) {
  for (let i = 0; i < n; i++) r.step();
  return r;
}
const turbine = (...to: number[]) => wired(p("windturbine", 300, 255), ...to);
const wind = () => p("wind", 300, 227);
const lamp = () => p("lamp", 750, 150);
const fan = () => p("fan", 300, 438);
const build = (air: Part, ...extra: Part[]) =>
  advance(new Run([turbine(2), air, lamp(), ...extra]));

test("A breeze powers the lamp directly. The tower stays put and only the rotor turns", () => {
  const still = build(p("wind", 535, 240)),
    r = build(wind());
  assert(!still.circuit.active[2] && still.power.volts[0] === 0);
  assert.match(machineHint(still)!.advice, /hub/);
  assert.equal(r.parts[0].a, 0);
  assert(r.wind.rotors.get(0)!.speed > 0 && r.power.carriesCurrent(0, 2));
  assert.equal(r.animation.get(0)!.travel, r.wind.rotors.get(0)!.angle);
  assert(r.circuit.active[2] && r.power.volts[2] === r.power.volts[0]);
  assert.equal(machineHint(r), undefined);
  assert(motionLayers(r).has("fanLoop"));
  const weak = build({ ...wind(), strength: 0.5 }),
    back = build({ ...wind(), reverse: true });
  assert(weak.power.volts[2] > 0 && weak.power.volts[2] < r.power.volts[2]);
  assert(back.wind.rotors.get(0)!.speed < 0);
  assert.equal(back.power.volts[2], r.power.volts[2]);
  assert(
    !advance(new Run([turbine(1), lamp(), p("teapot", 270, 450)])).circuit
      .active[1],
  );
});
test("Aim at the actual hub of a rotated, flipped or resized tower", () => {
  for (const [a, flip, x] of [
    [90, false, 356],
    [90, true, 244],
    [-90, false, 244],
  ] as const) {
    const tower = { ...turbine(2), a, flip, h: 400, mirror: true };
    const zone = p("wind", x, 255, 0, 45, 45);
    const run = advance(new Run([tower, zone, lamp()]));
    assert(run.circuit.active[2]);
    assert(Math.abs(run.bodies[0].parts[1].position.x - x) < 1e-6);
    assert(
      !advance(new Run([tower, { ...zone, x: 300 }, lamp()])).circuit.active[2],
    );
  }
});
test("A jet loses force with distance, respects a wall and only reaches the hub in its stream", () => {
  const r = build(fan());
  assert(r.circuit.active[2]);
  assert(build(p("fan", 300, 374)).power.volts[2] > r.power.volts[2]);
  assert(!build(fan(), p("wall", 300, 375, 90)).circuit.active[2]);
  assert(!build(p("fan", 300, 500)).circuit.active[2]);
  assert(!build(p("fan", 400, 438)).circuit.active[2]);
  assert(build(p("fan", 120, 227, 90)).circuit.active[2]);
});
test("A nozzle can spin a turbine until the tank runs out of air", () => {
  const tank: Part = {
    ...p("airtank", 740, 455),
    initialAir: 100,
    links: [{ type: "air", to: 1 }],
  };
  const nozzle = p("airnozzle", 300, 438);
  assert(!build(nozzle).circuit.active[2]);
  assert(!build(nozzle, tank, p("wall", 300, 375, 90)).circuit.active[2]);
  assert(!build({ ...nozzle, flip: true }, tank).circuit.active[2]);
  for (const jet of [nozzle, { ...nozzle, y: 65, flip: true }]) {
    const r = build(jet, tank);
    assert(r.circuit.active[2] && r.power.amps[0] > 0);
    advance(r, 2200);
    assert(!r.circuit.active[2] && !r.wind.rotors.get(0)!.speed);
  }
  const compressor: Part = { ...p("compressor", 740, 455), links: tank.links };
  const battery = wired({ ...p("battery", 650, 165), delay: 1 }, 3);
  const loop = advance(new Run([turbine(2), nozzle, battery, compressor]), 700);
  assert(!loop.circuit.active[3] && loop.power.charge[2] < 0.01);
});
test("Extra loads slow the blades, opening the circuit unloads them, and removing wind lets them coast", () => {
  const ps = [turbine(2, 3), wind(), lamp(), p("lamp", 750, 415)];
  const r = advance(new Run(ps)),
    one = build(wind());
  assert(
    r.power.volts[0] < one.power.volts[0] &&
      r.power.amps[0] > one.power.amps[0],
  );
  const sw = [turbine(2), wind(), wired(p("switch", 530, 340), 3), lamp()];
  const off = advance(new Run(sw));
  assert(
    !off.circuit.active[3] &&
      off.power.amps[0] === 0 &&
      off.power.volts[0] > one.power.volts[0],
  );
  off.circuit.toggles.add(2);
  assert(advance(off, 3).circuit.active[3]);
  off.gone.add(1);
  assert(advance(off, 10).circuit.active[3]);
  advance(off, 420);
  assert(!off.circuit.active[3] && !off.wind.rotors.get(0)!.speed);
});
test("A wired jet cannot keep itself running through one or more wind turbines", () => {
  for (const double of [true, false]) {
    const ps = [
      turbine(2),
      { ...fan(), w: 420 },
      wired({ ...p("battery", 700, 400), delay: 1 }, 1),
    ];
    if (double) ps.push({ ...turbine(2), x: 465 });
    const r = advance(new Run(ps), 80);
    assert(r.power.amps[0] > 0 && r.power.charge[2] < 0.75);
    advance(r, 800);
    assert(!r.circuit.active[1] && r.power.charge[2] < 0.01);
  }
});
test("Turbine connects to a battery or motor with one power wire and can be routed through a toggle", () => {
  const t = turbine(2);
  assert(possible(t, p("battery", 100, 100), "wire"));
  assert(!possible(lamp(), t, "wire"));
  assert(!possible(t, lamp(), "drive"));
  const r = advance(new Run([t, wind(), p("motor", 700, 210)]));
  assert(r.bodies[2].angularVelocity > 0.02);
  const ps = [
    t,
    wind(),
    { ...p("battery", 720, 250), initialCharge: 0 },
    wired(p("switch", 570, 310), 2),
  ];
  assert(routeThrough(ps, 3, 0));
  const control = advance(new Run(ps));
  assert.equal(control.power.charge[2], 0);
  control.circuit.toggles.add(3);
  advance(control);
  assert(control.power.charge[2] > 0);
});
test("Catch the breeze charges only while held and replays on the same ticks without changing the design", async () => {
  const ps = structuredClone(windPower.parts);
  const r = new Run(ps),
    rec = new Recording();
  advance(r, 120);
  const first = r.power.charge[4];
  rec.input(r, 3, true);
  advance(r, 150);
  const charged = r.power.charge[4];
  assert(charged > first && r.circuit.active[2]);
  rec.input(r, 3, false);
  advance(r, 90);
  assert.equal(r.power.charge[4], charged);
  const size = { width: 1000, height: 600 },
    replay = await reconstruct(ps, 1, size, rec.events, r.ticks);
  const film = new Screening(ps, 1, size, rec.events, r.ticks);
  while (!film.finished) film.advance(24, true);
  for (const rr of [replay!.r, film.run]) {
    assert.deepEqual(rr.wind.rotors, r.wind.rotors);
    assert.deepEqual(rr.power.charge, r.power.charge);
  }
  assert.deepEqual(ps, windPower.parts);
  assert.equal(new Run(ps).wind.rotors.get(1)!.speed, 0);
});
test("Portable puzzle stock, remapped wires and the two mechanical wind puzzles remain distinct", () => {
  const parts = subset(windPower.parts, [2, 1, 0]);
  const puzzle = decode(
    encode({
      title: "Wind lab",
      level: -1,
      parts,
      puzzle: {
        stock: { windturbine: 1, wind: 1 },
        goal: "lamp",
        par: 2,
        bonus: 1,
      },
    }),
  );
  assert.deepEqual(puzzle.parts[1].links, [{ type: "wire", to: 0 }]);
  assert(custom(puzzle).win(advance(new Run(puzzle.parts))));
  assert(!custom(puzzle).win(advance(new Run(subset(puzzle.parts, [0, 1])))));
  for (const l of levels.filter((l) =>
    ["Wind farm", "Harvest the wind"].includes(l.title),
  ))
    assert(!l.stock.windturbine);
});
