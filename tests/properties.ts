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
