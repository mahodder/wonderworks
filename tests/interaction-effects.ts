import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part as p } from "../src/registry.ts";
import { wirePoint } from "../src/link-art.ts";
import { Impacts } from "../src/impact-art.ts";
function step(r: Run, n: number) {
  for (let i = 0; i < n; i++) r.step();
  return r;
}
test("Contact debris matches the surface, flies outward and expires on replay", () => {
  const parts = ["beam", "plank", "ice"].flatMap((k, i) => [
    p(k, 115 + i * 195, 267, 0, 167, 34),
    p("steel", 115 + i * 195, 42, 0, 58, 58),
  ]);
  const original = structuredClone(parts);
  const r = step(new Run(parts), 94);
  const hits = r.animation.impacts.hits;
  assert.deepEqual(
    hits.map((h) => h.material),
    ["spark", "wood", "frost"],
  );
  assert(
    hits.every((h) => Math.sin(h.angle) < -0.95 && h.y > 245 && h.y < 260),
  );
  assert.deepEqual(step(new Run(parts), 94).animation.impacts.hits, hits);
  step(r, 60);
  assert.equal(hits.length, 0);
  assert.deepEqual(parts, original);
});
test("Dense hits stay bounded and gentle taps do not spawn debris", () => {
  const effects = new Impacts(),
    a = p("steel", 100, 100),
    b = p("plank", 100, 150);
  for (let i = 0; i < 60; i++)
    effects.add(i, a, { x: 0, y: -1 }, 8, a, b, true);
  assert.equal(effects.hits.length, 32);
  effects.step(116);
  effects.add(117, a, { x: 0, y: -1 }, 1, a, b, true);
  assert.deepEqual(effects.hits, []);
});
test("The current follows the curved wire and restarts on each rising edge", () => {
  assert.equal(wirePoint(200, 0).x, 0);
  assert.equal(wirePoint(200, 1).x, 200);
  assert.deepEqual(wirePoint(200, 0.5), { x: 100, y: 30, angle: 0 });
  const r = new Run([
    { ...p("timer", 100, 100), delay: 0.5, links: [{ type: "wire", to: 1 }] },
    p("lamp", 300, 100),
    { ...p("battery", 300, 330), links: [{ type: "wire", to: 1 }] },
  ]);
  step(r, 75);
  assert.equal(r.animation.get(1)?.poweredAt, 61);
  step(r, 30);
  assert.equal(r.animation.get(1)?.poweredAt, 61);
  step(r, 90);
  assert.equal(r.animation.get(1)?.poweredAt, 181);
});
test("Water carried out of an active pool leaves a short exit spray", () => {
  const r = new Run(
    [
      p("pool", 300, 300, 0, 360, 180),
      { ...p("steel", 300, 213), motion: { x: 0, y: -7, spin: 0 } },
    ],
    0,
  );
  step(r, 16);
  assert(r.animation.get(0)?.waves?.some((w) => w.exit && w.spray));
  step(r, 100);
  assert.equal(r.animation.get(0)?.waves?.length, 0);
});
