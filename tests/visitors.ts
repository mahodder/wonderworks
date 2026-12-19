import test from "node:test";
import { wired } from "../src/levels.ts";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part } from "../src/registry.ts";

test("A marble rings the bell and invites a guest on the same tick", () => {
  const parts = [part("bell", 500, 405), part("marble", 500, 95)];
  const r = new Run(parts);
  for (let i = 0; i < 240 && !r.animation.visit; i++) r.step();
  assert.equal(r.bursts.get(0), r.ticks);
  assert.deepEqual(r.animation.visit, { at: r.ticks, count: 1, kind: "music" });
  assert.equal(new Run(parts).animation.visit, undefined);
});
for (const kind of ["lamp", "party", "drum"] as const) {
  test(
    kind + " invites once per rising edge with time to retreat between visits",
    () => {
      const parts = [
        {
          ...part("switch", 310, 270),
          links: [{ type: "wire" as const, to: 1 }],
        },
        part(kind, 540, 270),
        wired(part("battery", 100, 270), 0),
      ];
      const before = JSON.stringify(parts);
      const r = new Run(parts);
      for (let t = 0; t < 960; t++) {
        if (t % 320 === 34 || t % 320 === 204) r.circuit.toggles.add(0);
        if (t % 320 === 180 || t % 320 === 210) r.circuit.toggles.delete(0);
        r.step();
      }
      assert.equal(r.animation.visit?.count, 3);
      assert.equal(
        r.animation.visit?.kind,
        kind === "lamp" ? "light" : kind === "drum" ? "music" : "party",
      );
      assert.equal(JSON.stringify(parts), before);
    },
  );
}
