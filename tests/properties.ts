import { test } from "node:test";
import assert from "node:assert/strict";
import { controls } from "../src/inspector.ts";
import { part, defs } from "../src/registry.ts";
import { sampleScene } from "../src/property-preview.ts";
test("All toys have a safe independent preview and a single Advanced section", () => {
  for (const kind of Object.keys(defs)) {
    const p = part(kind, 200, 100);
    const html = controls(p);
    const fields = Array.from(html.matchAll(/id="([^"]+)"/g), (m) => m[1]);
    assert(fields.includes("advanced"), kind);
    assert.equal(new Set(fields).size, fields.length, kind);
    const original = structuredClone(p);
    const run = sampleScene(p);
    for (let t = 0; t < 60; t++) run.step();
    assert(Number.isFinite(run.parts[0].x + run.parts[0].y), kind);
    assert.deepEqual(p, original);
  }
});
test("Preview isolates board links and shows the selected power-off behaviour", () => {
  const motor = part("motor", 80, 80);
  motor.links = [{ type: "drive", to: 99 }];
  motor.stopMode = "coast";
  const r = sampleScene(motor);
  for (let i = 0; i < 160; i++) r.step();
  r.circuit.toggles.add(1);
  for (let i = 0; i < 8; i++) r.step();
  assert.equal(r.motors.states.get(0)?.label, "Coasting");
  assert.equal(motor.links[0].to, 99);
});

import { proposeProperties } from "../src/property-draft.ts";
import { connectionSettings } from "../src/property-links.ts";

test("Property drafts rotate a group on a copy and reject impossible sizes", () => {
  const ps = [part("gear", 210, 120), part("gear", 310, 120)];
  const before = structuredClone(ps),
    board = { width: 1000, height: 600 };
  const next = proposeProperties(ps, 0, [0, 1], board, { a: 90, w: 80 })!;
  assert.equal(next[0].h, 80);
  assert.equal(next[1].x, 210);
  assert.equal(next[1].y, 220);
  assert.equal(proposeProperties(ps, 0, [0, 1], board, { w: 680 }), undefined);
  assert.deepEqual(ps, before);
});

test("Numbered incoming belts respect locks and puzzle link restrictions", () => {
  const ps = [
    part("motor", 110, 100),
    part("gear", 280, 100),
    part("gear", 470, 100),
  ];
  ps[0].links = [
    { type: "drive", to: 1 },
    { type: "drive", to: 2 },
  ];
  const html = connectionSettings(ps, 2, () => true);
  assert.match(html, /Gear 2/);
  assert.match(html, /beltIn0_1/);
  assert.doesNotMatch(
    connectionSettings(ps, 2, () => false),
    /<select/,
  );
  ps[0].locked = true;
  assert.doesNotMatch(
    connectionSettings(ps, 2, () => true),
    /<select/,
  );
});

test("Examples demonstrate a loaded winch, air, water, parcels, light and travel", () => {
  const sample = (kind: string) => {
    const r = sampleScene(part(kind, 0, 0));
    for (let t = 0; t < 140; t++) r.step();
    return r;
  };
  assert(sample("pump").reservoirs.level(1)! > 0);
  assert(sample("compressor").air.pressure(1) > 0);
  assert(sample("hydrolift").hydraulics.cylinders.get(0)!.travel > 0);
  assert(sample("battery").circuit.active[1]);
  assert(sample("winch").parts[1].y < 130);
  assert(sample("feeder").factory.loose.size > 0);
  const original = part("marble", 20, 20);
  const r = sampleScene({ ...original, weight: 4 }, original, true);
  for (let t = 0; t < 110; t++) r.step();
  assert(r.parts[2].a > 0);
  assert.equal(original.y, 20);
});
