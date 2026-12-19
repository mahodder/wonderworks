import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part } from "../src/registry.ts";
import { surfaceProfile } from "../src/water-art.ts";
import { EditorEffects } from "../src/editor-fx.ts";

test("Pool entry, surface displacement and replay use simulation ticks without changing the design", () => {
  const ps = [part("pool", 500, 400, 0, 480, 300), part("steel", 510, 90)];
  const original = structuredClone(ps);
  const play = () => {
    const r = new Run(ps);
    const waves = r.animation.get(0)!.waves!;
    for (let t = 0; t < 140 && !waves.length; t++) r.step();
    assert(waves[0]?.spray);
    assert(Math.abs(waves[0].x - 10) < 1);
    const tick = r.ticks;
    const profile = surfaceProfile(ps[0], waves, tick);
    assert(profile.some((x) => x < 0));
    const mirror = surfaceProfile({ ...ps[0], mirror: true }, waves, tick);
    assert.deepEqual(profile, mirror.reverse());
    for (let t = 0; t < 110; t++) r.step();
    assert.equal(waves.length, 0);
    return { tick, profile };
  };
  assert.deepEqual(play(), play());
  assert.deepEqual(ps, original);
});
test("Surface travel leaves a wake, submerged starts produce no entry spray and a switched-off pool is quiet", () => {
  const ps = [
    part("pool", 500, 350, 0, 650, 240),
    { ...part("raft", 400, 231), motion: { x: 4, y: 0, spin: 0 } },
    part("steel", 540, 355),
  ];
  const r = new Run(ps, 0);
  for (let t = 0; t < 15; t++) r.step();
  const waves = r.animation.get(0)!.waves!;
  assert(waves.length > 0 && waves.every((x) => !x.spray && x.drift > 0));
  r.circuit.active[0] = false;
  r.animation.water.step(r);
  assert.equal(waves.length, 0);
});
test("Repeated pump splashes stay bounded", () => {
  const r = new Run([
    part("pool", 500, 400, 0, 650, 220),
    part("pump", 500, 80),
  ]);
  let seen = false;
  for (let t = 0; t < 480; t++) {
    r.step();
    const waves = r.animation.get(0)!.waves!;
    assert(waves.length <= 20);
    if (waves.some((x) => x.spray)) seen = true;
  }
  assert(seen);
});
test("Editor feedback expires without editing a part or its links", () => {
  const fx = new EditorEffects();
  const p = {
    ...part("crate", 100, 100),
    links: [{ to: 1, type: "rope" as const }],
  };
  const original = structuredClone(p);
  fx.signal("remove", p, 100);
  assert(fx.pending);
  fx.draw({} as CanvasRenderingContext2D, 1, 400);
  assert(!fx.pending);
  assert.deepEqual(p, original);
});

test("Placement settles, history ignores reordering and rewind clears cleanly", () => {
  const fx = new EditorEffects();
  const a = part("gear", 250, 180),
    b = part("plank", 355, 210);
  const design = [a, b],
    original = structuredClone(design);
  fx.signal("place", a, 0);
  assert(fx.scale(a, 50) > 1);
  assert.equal(fx.scale(b, 50), 1);
  assert.equal(fx.scale(a, 280), 1);
  fx.history(design, [b, a]);
  assert(!fx.pending);
  fx.history([a, b, a], design);
  assert(fx.pending);
  fx.clear();
  fx.rewind(design, design, new Set());
  assert(!fx.pending);
  fx.rewind([{ ...a, x: 450 }, b], design, new Set([1]));
  assert(fx.pending);
  fx.draw({} as CanvasRenderingContext2D, 1, performance.now() + 301);
  assert(!fx.pending);
  assert.deepEqual(design, original);
});
