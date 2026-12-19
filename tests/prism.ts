import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part as p, type Part } from "../src/registry.ts";
import { examples } from "../src/levels.ts";
import { decode, portable } from "../src/share.ts";

function trace(parts: Part[]) {
  const r = new Run(parts);
  r.step();
  return r.actions.rays;
}
const angle = (ray: ReturnType<typeof trace>[number]) => {
  const [a, b] = ray.points;
  return Math.atan2(b.y - a.y, b.x - a.x);
};
test("Single colours bend toward the base through successive prisms", () => {
  let last = 0;
  for (const band of [0, 1, 2]) {
    const rays = trace([
      { ...p("laser", 80, 200), band },
      p("prism", 240, 200),
      p("prism", 420, 233),
    ]);
    assert.deepEqual(
      rays.map((q) => q.band),
      [band, band, band],
    );
    assert(angle(rays[1]) > last);
    assert(angle(rays[2]) > angle(rays[1]));
    last = angle(rays[1]);
  }
});
test("Isolating blue from a white fan yields just blue after the next prism", () => {
  const rays = trace(examples[18].parts);
  assert.deepEqual(
    rays.map((q) => q.band),
    [3, 0, 1, 2, 2],
  );
  assert.equal(rays.at(-1)!.target, 5);
  assert(angle(rays[4]) > angle(rays[3]));
});
test("An inverted matched pair restores white and original heading by flip or rotation", () => {
  for (const flip of [true, false]) {
    const parts = structuredClone(examples[19].parts);
    Object.assign(parts[2], { flip, a: flip ? 0 : 180 });
    const saved = decode(portable({ title: "White", parts, level: -1 })).parts;
    const rays = trace(saved);
    assert.deepEqual(
      rays.map((q) => q.band),
      [3, 0, 1, 2, 3],
    );
    assert(Math.abs(angle(rays[4])) < 1e-6);
    assert.equal(rays[4].target, 3);
    assert.equal(saved[3].band, 3);
  }
});
test("Partial, unequal and upright pairs cannot produce white", () => {
  for (const changes of [{ y: 260 }, { strength: 1.5 }, { flip: false }]) {
    const parts = structuredClone(examples[19].parts);
    Object.assign(parts[2], changes);
    const rays = trace(parts);
    assert.equal(rays.filter((q) => q.band === 3).length, 1);
    const r = new Run(parts);
    for (let i = 0; i < 5; i++) r.step();
    assert(!r.circuit.active[3] && !r.rings.size);
  }
});
test("A stopped branch prevents white even when the second prism spans the full fan", () => {
  const parts = structuredClone(examples[19].parts);
  parts.push(p("marble", 470, 244));
  const rays = trace(parts);
  assert.equal(rays[1].target, parts.length - 1);
  assert.deepEqual(
    rays.map((q) => q.band),
    [3, 0, 1, 2, 1, 2],
  );
});

test("A new laser splits through a prism immediately and old beam colours survive import", () => {
  const laser = p("laser", 85, 225);
  const prism = p("prism", 245, 225);
  assert.deepEqual(
    trace([laser, prism]).map((ray) => ray.band),
    [3, 0, 1, 2],
  );
  for (const band of [undefined, 0, 1, 2, 3]) {
    const d = decode(
      portable({
        title: "Laser",
        level: -1,
        parts: [{ ...laser, band }, prism],
      }),
    );
    assert.equal(trace(d.parts)[0].band, band ?? 0);
  }
});
