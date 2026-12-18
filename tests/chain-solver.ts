import assert from "node:assert/strict";
import test from "node:test";
import M from "matter-js";
import { beadJoint, withBeadSolver } from "../src/chain-solver.ts";
import { Run } from "../src/physics.ts";
import { part, type Link } from "../src/registry.ts";

const api = M.Constraint as typeof M.Constraint & { solve: unknown };
test("chain solver restores Matter after a failed step", () => {
  const stock = api.solve;
  assert.throws(
    () =>
      withBeadSolver(() => {
        assert.notEqual(api.solve, stock);
        throw new Error("interrupted step");
      }),
    /interrupted step/,
  );
  assert.equal(api.solve, stock);
});

for (const link of [
  { type: "chain", to: 1, from: 1, end: -0.5 },
  { type: "rope", to: 1, flex: true, length: 440, tension: 0.8 },
] satisfies Link[]) {
  test(
    link.type +
      " matches Matter through socket movement, collisions and substeps",
    () => {
      const parts = [
        { ...part("plank", 150, 100, 15, 100, 20), fixed: true, links: [link] },
        { ...part("plank", 500, 110, 10, 100, 20), fixed: false },
        { ...part("plank", 320, 230, 5, 100, 20), fixed: true },
      ];
      function scene(stock: boolean) {
        const run = new Run(parts);
        const joints = [...run.chains.joints.values()][0];
        assert.equal(
          joints.filter((j) => beadJoint in j).length,
          joints.length - 2,
        );
        if (stock) for (const j of joints) Reflect.deleteProperty(j, beadJoint);
        M.Body.setVelocity(run.bodies[1], { x: 1, y: 18 });
        return run;
      }
      const reference = scene(true),
        fast = scene(false);
      function state(r: Run) {
        return [...r.chains.links.values()][0].map((b) => [
          b.position.x,
          b.position.y,
          b.angle,
          b.velocity.x,
          b.velocity.y,
          b.angularVelocity,
        ]);
      }
      for (let i = 0; i < 240; i++) {
        reference.step();
        fast.step();
        assert.deepEqual(state(fast), state(reference), "tick " + i);
      }
    },
  );
}
