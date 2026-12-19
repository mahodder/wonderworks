import test from "node:test";
import { wired } from "../src/levels.ts";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part, rad } from "../src/registry.ts";
function advance(r: Run, n: number) {
  for (let j = 0; j < n; j++) r.step();
}
test("An off-centre contact drives the ball and the mirrored bed without editing the design", () => {
  const parts = [
    part("rubber", 330, 100),
    { ...part("spring", 300, 280), mirror: true },
  ];
  const copy = structuredClone(parts);
  const r = new Run(parts);
  for (let j = 0; j < 100 && r.animation.get(1)!.age !== 0; j++) r.step();
  const ball = r.animation.get(0)!,
    pad = r.animation.get(1)!;
  assert.equal(pad.age, 0);
  assert.equal(ball.age, 0);
  assert(ball.strength > 0 && Math.sin(ball.angle) < -0.99);
  assert(pad.angle < -0.4 && pad.angle > -0.55);
  assert.deepEqual(parts, copy);
  const replay = new Run(parts);
  advance(replay, r.ticks);
  assert.deepEqual(replay.animation.get(1), pad);
  assert.deepEqual(replay.animation.get(0), ball);
});
test("Power transitions preserve belt and fan phase, the shaft tracks the body and the lamp cools", () => {
  const r = new Run(
    [
      part("switch", 100, 100),
      part("belt", 300, 100),
      part("fan", 500, 100),
      part("lamp", 150, 250),
      part("motor", 350, 250, 28),
      wired(part("battery", 94, 440), 0),
    ].map((p, i) =>
      i
        ? { ...p, reverse: true }
        : {
            ...p,
            links: [1, 2, 3, 4].map((to) => ({ type: "wire" as const, to })),
          },
    ),
    0,
  );
  const s = (i: number) => r.animation.get(i)!;
  r.circuit.toggles.add(0);
  advance(r, 3);
  assert(s(3).level > 0 && s(3).level < 1);
  advance(r, 65);
  assert.equal(s(4).mount, 28);
  assert.equal(s(4).travel, rad(r.parts[4].a - 28));
  assert(s(4).travel < 0);
  r.circuit.toggles.clear();
  advance(r, 2);
  const belt = s(1).travel,
    fan = s(2).travel;
  assert(!r.circuit.active[3] && s(3).level > 0 && s(3).level < 1);
  advance(r, 10);
  assert(s(1).travel < belt && s(2).travel < fan);
  advance(r, 160);
  assert.equal(s(3).level, 0);
  assert.equal(s(2).level, 0);
  assert.equal(s(1).level, 0);
});
test("Bell resonance and cannon recoil begin at their events and do not repeat while held", () => {
  const r = new Run(
    [
      {
        ...part("switch", 100, 100),
        links: [
          { type: "wire", to: 1 },
          { type: "wire", to: 2 },
        ],
      },
      part("bell", 200, 100),
      part("cannon", 300, 300),
      wired(part("battery", 94, 440), 0),
    ],
    0,
  );
  r.circuit.toggles.add(0);
  advance(r, 2);
  assert.equal(r.animation.get(1)!.age, 0);
  assert.equal(r.animation.get(2)!.age, 0);
  assert.equal(r.actions.balls.length, 1);
  advance(r, 20);
  assert.equal(r.animation.get(1)!.age, 20);
  assert.equal(r.animation.get(2)!.age, 20);
});
test("Water spray follows actual drops and keeps a bounded history", () => {
  const r = new Run([part("waterwheel", 300, 240), part("pump", 343, 105)]);
  advance(r, 200);
  const spray = r.animation.get(0)!.splashes!;
  assert(spray.length > 1 && spray.length <= 6);
  assert(spray[0].age > spray.at(-1)!.age);
  assert(spray.every((d) => d.age < 84 && d.angle < 0));
});

test("Build impacts follow the local point on a rotated rail and expire after settling", () => {
  const r = new Run([part("steel", 340, 120), part("rail", 300, 260, 9)]);
  for (let n = 0; n < 160 && !r.animation.get(1)?.contact; n++) r.step();
  const s = r.animation.get(1)!;
  assert(s.contact && s.contact.x > 20 && s.contact.y < 0);
  assert(s.age === 0 && s.strength > 0);
  advance(r, 12);
  assert(s.age >= 10);
});

test("Optical highlights match traced endpoints and clear when the laser goes dark", () => {
  const r = new Run(
    [
      { ...part("switch", 80, 60), links: [{ type: "wire", to: 1 }] },
      part("laser", 100, 220),
      part("concave", 600, 250),
      wired(part("battery", 94, 440), 0),
    ],
    0,
  );
  r.circuit.toggles.add(0);
  advance(r, 4);
  const ray = r.actions.rays[0];
  assert.equal(ray.target, 2);
  assert.deepEqual(r.animation.get(2)?.lights?.[0], {
    ...ray.points.at(-1),
    band: ray.band,
  });
  r.circuit.toggles.clear();
  advance(r, 4);
  assert.equal(r.animation.get(2)?.lights, undefined);
});

test("A held signal strikes chimes once and the meter needle smoothly follows its live reading", () => {
  const r = new Run(
    [
      {
        ...part("switch", 100, 90),
        links: [
          { type: "wire", to: 1 },
          { type: "wire", to: 2 },
        ],
      },
      part("chimes", 280, 150),
      part("voltmeter", 460, 150),
      wired(part("battery", 94, 440), 0),
    ],
    0,
  );
  r.circuit.toggles.add(0);
  advance(r, 5);
  const s = r.animation.get(1)!,
    needle = r.animation.get(2)!.needle!;
  assert(needle > 0 && needle < r.power.reading(2, "voltmeter"));
  const age = s.age;
  advance(r, 60);
  assert.equal(s.age, age + 60);
  assert(
    Math.abs(r.animation.get(2)!.needle! - r.power.reading(2, "voltmeter")) <
      0.01,
  );
});
test("Visual timer progress follows the circuit clock including a disconnected input", () => {
  const r = new Run(
    [
      { ...part("switch", 100, 90), links: [{ type: "wire", to: 1 }] },
      { ...part("timer", 300, 80), delay: 0.5 },
      wired(part("battery", 94, 440), 0),
    ],
    0,
  );
  advance(r, 10);
  assert.equal(r.animation.get(1)!.progress, 0);
  r.circuit.toggles.add(0);
  advance(r, 31);
  assert.equal(r.animation.get(1)!.progress, 0.5);
  r.circuit.toggles.clear();
  advance(r, 3);
  assert.equal(r.animation.get(1)!.progress, 0);
});

test("A returning beam keeps each coloured contact once on both glass faces", () => {
  const r = new Run(
    [
      { ...part("laser", 100, 210), band: 0 },
      { ...part("laser", 100, 265), band: 2 },
      part("glassblock", 500, 240),
      part("mirror", 700, 240, 90, 200, 22),
    ],
    0,
  );
  advance(r, 4);
  const contacts = r.animation.get(2)?.lights;
  assert.deepEqual(
    contacts?.map((q) => q.band),
    [0, 0, 2, 2],
  );
  assert.equal(new Set(contacts?.map((q) => q.x)).size, 2);
});
