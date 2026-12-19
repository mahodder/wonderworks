import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part, spectrum } from "../src/registry.ts";
import { collectLights } from "../src/lighting.ts";

function sample(r: Run, reduce = false) {
  return collectLights(r.parts, r, reduce, r.ticks);
}
test("A flipped wick follows its mount and goes dark with the flame", () => {
  const p = { ...part("candle", 200, 100, 90), flip: true };
  const [wick] = collectLights([p], undefined, true, 123);
  assert.equal(wick.x, p.x - 0.39 * p.h);
  assert.equal(wick.y, p.y);
  const r = new Run([p], 0);
  r.step();
  assert.equal(sample(r).length, 1);
  r.circuit.active[0] = false;
  assert.deepEqual(sample(r), []);
});
test("Reflected light uses actual ray endpoints and bands without editing the design", () => {
  const ps = [
    { ...part("laser", 100, 200), band: 2 },
    part("mirror", 500, 200, 90),
  ];
  const before = structuredClone(ps);
  const r = new Run(ps, 0);
  r.step();
  const ray = r.actions.rays[0],
    hit = ray.points.at(-1)!;
  const lights = sample(r);
  assert(
    lights.some(
      (l) => l.x === hit.x && l.y === hit.y && l.colour === spectrum[2],
    ),
  );
  assert.deepEqual(sample(r), lights);
  assert.deepEqual(ps, before);
});
test("The blast outlives its source briefly and reduced motion skips it", () => {
  const r = new Run([part("tnt", 200, 200)], 0);
  r.step();
  assert(r.gone.has(0));
  assert(sample(r)[0].power > 0);
  assert.deepEqual(sample(r, true), []);
  for (let i = 0; i < 43; i++) r.step();
  assert.deepEqual(sample(r), []);
});
test("Exhaust tracks a launching rocket and stops at burnout", () => {
  const r = new Run([part("rocket", 300, 500)], 0);
  r.step();
  assert(sample(r)[0].y > r.parts[0].y);
  assert.deepEqual(sample(r, true), []);
  for (let i = 0; i < 110; i++) r.step();
  assert.deepEqual(sample(r), []);
});
