import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part as p } from "../src/registry.ts";
function run(r: Run, n: number) {
  for (let i = 0; i < n; i++) r.step();
  return r;
}
test("The mouse notices the same cheese it pursues and loses interest after removal", () => {
  const parts = [p("mouse", 140, 200), p("cheese", 220, 200)];
  const before = structuredClone(parts),
    r = run(new Run(parts, 0), 16);
  const mouse = r.living.poses.get(0)!;
  assert.equal(r.machines.focus.get(0), r.parts[1]);
  assert(mouse.interest! > 0.6);
  r.gone.add(1);
  run(r, 32);
  assert.equal(r.machines.focus.size, 0);
  assert(mouse.interest! < 0.02);
  assert.deepEqual(parts, before);
});
test("A powered bot greets once and strains only on reaching the wall", () => {
  const parts = [
    { ...p("robot", 196, 206, 0, 126, 158), strength: 2 },
    p("beam", 467, 199, 90, 174, 31),
    p("plank", 310, 302, 0, 562, 33),
  ];
  const r = run(new Run(parts), 110),
    bot = r.living.poses.get(0)!;
  assert.equal(bot.wake, 1);
  assert.equal(bot.pushing, 0);
  run(r, 250);
  assert.equal(bot.pushing, 1);
  assert.equal(bot.wake, 1);
  assert.deepEqual(run(new Run(parts), 360).living.poses, r.living.poses);
});
test("Fish turns, duck calls and toy grins use the actual event ticks", () => {
  const r = new Run([
    p("pool", 310, 203, 0, 545, 266),
    p("fish", 227, 206, 0, 171, 108),
    p("toy", 710, 180),
    p("duck", 495, 57),
  ]);
  run(r, 32);
  assert.equal(r.living.poses.get(2)?.call, 5);
  const duck = r.living.poses.get(3)!;
  assert(duck.wet && duck.entered === duck.call);
  run(r, 62);
  const fish = r.living.poses.get(1)!;
  assert(fish.wet && fish.turn! > 0 && fish.facing === -1);
});
