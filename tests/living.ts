import test from "node:test";
import assert from "node:assert/strict";
import M from "matter-js";
import { Run } from "../src/physics.ts";
import { part as p } from "../src/registry.ts";
import { examples, wired } from "../src/levels.ts";
import { decode, encode } from "../src/share.ts";
import { reconstruct } from "../src/timeline.ts";
function advance(r: Run, n = 100) {
  for (let i = 0; i < n; i++) r.step();
  return r;
}
test("Black hole strength affects acceleration and capture, without pulling mounted or distant parts", () => {
  const run = (strength: number) =>
    new Run(
      [
        { ...p("blackhole", 500, 300), strength },
        p("marble", 330, 300),
        p("crate", 75, 300),
        p("plank", 500, 385),
        p("gear", 500, 220),
      ],
      0,
    );
  const slow = advance(run(0.1), 12),
    fast = advance(run(4), 12);
  assert(fast.bodies[1].speed > slow.bodies[1].speed * 5);
  advance(slow, 30);
  advance(fast, 30);
  assert(!slow.gone.size);
  assert.deepEqual([...fast.gone], [1]);
  assert(!M.Composite.allBodies(fast.engine.world).includes(fast.bodies[1]));
  assert.equal(fast.parts[2].x, 75);
  assert.equal(fast.parts[3].y, 385);
  assert.equal(fast.parts[4].y, 220);
});
test("A switch controls the hole, swallowed ropes detach and reset preserves the design", () => {
  const parts = [
    wired(p("switch", 100, 90), 1),
    { ...p("blackhole", 500, 300), strength: 2.3 },
    p("marble", 490, 300),
    {
      ...p("plank", 500, 90),
      links: [{ type: "rope" as const, to: 2, length: 300 }],
    },
    wired(p("battery", 100, 285), 0),
  ];
  const backup = structuredClone(parts);
  const r = advance(new Run(parts, 0), 8);
  assert(!r.gone.size);
  r.circuit.toggles.add(0);
  advance(r, 3);
  assert(r.gone.has(2));
  assert.equal(r.actions.ropes.size, 0);
  assert.equal(M.Composite.allConstraints(r.engine.world).length, 0);
  assert.deepEqual(parts, backup);
  const restored = decode(encode({ parts, title: "Pull", level: -1 })).parts;
  assert.equal(restored[1].strength, 2.3);
  const reset = new Run(restored);
  assert.equal(reset.actions.ropes.size, 1);
  assert(!reset.gone.size);
});
test("High speed crossings, multiple holes and temporary objects are removed only once", () => {
  const sounds: string[] = [];
  const r = new Run(
    [
      p("blackhole", 500, 300, 0, 24, 24),
      p("blackhole", 500, 300, 0, 24, 24),
      p("golf", 473, 300),
    ],
    0,
    (k) => sounds.push(k),
  );
  M.Body.setVelocity(r.bodies[2], { x: 100, y: 0 });
  const drop = M.Bodies.circle(500, 300, 3, { isSensor: true });
  r.machines.drops.push(drop);
  M.Composite.add(r.engine.world, drop);
  r.step();
  assert(r.gone.has(2));
  assert.equal(r.machines.drops.length, 0);
  assert.equal(sounds.filter((k) => k === "gulp").length, 1);
});
test("Cosmic cleanup captures all seven balls and both balloons and replays exactly", async () => {
  const ps = examples.find((e) => e.title === "Cosmic cleanup")!.parts;
  const r = advance(new Run(ps), 480);
  assert.deepEqual(
    [...r.gone].sort((a, b) => a - b),
    [7, 8, 9, 10, 11, 12, 13, 14, 15],
  );
  const result = await reconstruct(
    ps,
    1,
    { width: 1000, height: 600 },
    [],
    480,
  );
  assert.deepEqual(r.gone, result!.r.gone);
  assert.deepEqual(r.holes.swallowed, result!.r.holes.swallowed);
});
test("Living poses and calls follow motion, water and waking", () => {
  const sounds: string[] = [];
  const ps = [
    p("cat", 75, 510),
    p("mouse", 234, 510),
    p("cheese", 395, 510),
    p("train", 147, 120),
    p("robot", 355, 90),
    p("pool", 750, 454),
    p("duck", 690, 415),
    p("fish", 770, 450),
    p("teapot", 880, 174),
  ];
  const r = advance(new Run(ps, 1, (k) => sounds.push(k)), 40);
  assert(r.living.poses.get(0)!.wake > 0);
  assert(r.living.poses.get(1)!.stride > 0);
  assert(r.living.poses.get(7)!.wet);
  for (const k of ["quack", "whistle", "servo", "boil"])
    assert(sounds.includes(k), k);
  assert.deepEqual(r.living.poses, advance(new Run(ps), 40).living.poses);
});
test("An unpinned black hole floats, responds to motion and stays inside the board", () => {
  const hole = { ...p("blackhole", 230, 320), fixed: false };
  const ps = [wired(p("switch", 80, 80), 1), hole];
  const r = new Run(ps, 2, undefined, { width: 600, height: 1000 });
  const floating = advance(new Run([hole, p("float", 230, 320)]), 120);
  assert.equal(floating.parts[0].y, 320);
  advance(r, 400);
  assert.equal(r.parts[1].y, 320);
  r.circuit.toggles.add(0);
  advance(r, 200);
  assert.equal(r.parts[1].y, 320);
  M.Body.setVelocity(r.bodies[1], { x: 22, y: 24 });
  advance(r, 120);
  assert.equal(r.parts[1].x, 548);
  assert.equal(r.parts[1].y, 948);
  M.Body.setVelocity(r.bodies[1], { x: -22, y: -24 });
  advance(r, 150);
  assert.equal(r.parts[1].x, 52);
  assert.equal(r.parts[1].y, 52);
  assert.equal(hole.y, 320);
});
test("An active core absorbs a laser before the eye and releases it when disabled", () => {
  const r = new Run([
    p("laser", 100, 300),
    { ...p("blackhole", 500, 300), fixed: false },
    p("receiver", 820, 300),
    wired(p("switch", 90, 80), 1),
    wired(p("battery", 215, 80), 3),
  ]);
  advance(r, 3);
  assert(r.circuit.active[2]);
  r.circuit.toggles.add(3);
  advance(r, 200);
  assert(!r.circuit.active[2]);
  assert(r.holes.lit.has(1));
  assert(Math.abs(r.actions.visual.get(0)! - (400 - 104 * 0.235)) < 1e-6);
  r.circuit.toggles.clear();
  advance(r, 3);
  assert(r.circuit.active[2]);
  assert.equal(r.holes.lit.size, 0);
});
test("Laser absorption respects direction, diameter, misses and closer walls", () => {
  const laser = { ...p("laser", 800, 300), mirror: true };
  const setup = [laser, p("blackhole", 500, 545), p("receiver", 200, 300)];
  assert(advance(new Run(setup), 2).circuit.active[2]);
  const wide = [laser, p("blackhole", 500, 330, 0, 180, 180), setup[2]];
  assert(advance(new Run(wide), 2).holes.lit.has(1));
  assert(!advance(new Run([...wide, p("wall", 660, 300)]), 2).holes.lit.size);
  assert(
    advance(new Run([laser, p("blackhole", 915, 300), setup[2]]), 2).circuit
      .active[2],
  );
  assert(
    advance(
      new Run([p("laser", 300, 100, 90), p("blackhole", 300, 320)]),
      2,
    ).holes.lit.has(1),
  );
});
test("Laser deflection increases with strength and falls with distance", () => {
  const shoot = (strength: number, y: number) => {
    const r = advance(
      new Run([p("laser", 100, 180), { ...p("blackhole", 500, y), strength }]),
      1,
    );
    return r.actions.beams.get(0)!.at(-1)!.y - 180;
  };
  assert.equal(shoot(4, 420), 0);
  assert(shoot(0.1, 300) > 0);
  assert(shoot(0.1, 300) < shoot(1, 300));
  assert(shoot(1, 300) < shoot(2, 300));
  assert(shoot(1, 340) < shoot(1, 300));
  assert(Math.abs(shoot(1, 300) + shoot(1, 60)) < 1e-6);
});
test("Bent beam hits actual targets and returns to a straight path on switch-off", () => {
  const ps = examples.at(12)!.parts;
  const r = advance(new Run(ps), 5);
  assert(r.circuit.active[3] && r.rings.has(4));
  r.circuit.toggles.add(6);
  advance(r, 3);
  assert(!r.circuit.active[3]);
  assert.deepEqual(r.actions.beams.get(0)!.at(-1), { x: 677, y: 180 });
  const toys = [
    ...ps.slice(0, 3),
    p("balloon", 850, 396),
    p("bubble", 850, 180),
  ];
  const hit = advance(new Run(toys), 1);
  assert(hit.gone.has(3) && !hit.gone.has(4));
});
test("Near misses can curve into the core, including mirrored beams", () => {
  const r = advance(
    new Run([
      { ...p("laser", 800, 300), mirror: true },
      p("blackhole", 500, 330),
      p("receiver", 200, 300),
    ]),
    2,
  );
  assert(r.holes.lit.has(1));
  assert(!r.circuit.active[2]);
});
