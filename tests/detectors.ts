import test from "node:test";
import assert from "node:assert/strict";
import { Circuit } from "../src/logic.ts";
import { local } from "../src/builder.ts";
import { part } from "../src/registry.ts";

test("Dense detectors match individual local bounds across rotations, removals and pin changes", () => {
  const ps = Array.from({ length: 120 }, (_, i) => ({
    ...part(
      i % 2 ? "sensor" : "plate",
      40 + 80 * (i % 12),
      50 + 50 * Math.floor(i / 12),
      i * 15,
    ),
    strength: 0.25 + (i % 4),
    fixed: i !== 4,
  }));
  ps.push(
    ...Array.from({ length: 20 }, (_, i) => ({
      ...part("marble", 50 + i * 42, 100 + i * 15),
      strength: 1,
      fixed: false,
    })),
  );
  const c = new Circuit(ps);
  const gone = new Set<number>();
  for (let tick = 0; tick < 12; tick++) {
    ps[120 + tick].fixed = true;
    gone.add(ps.length - tick - 1);
    gone.add(tick);
    ps[4].a += 10;
    for (const p of ps) if (!p.fixed) p.y += 7;
    c.tick(ps, gone, new Set(), () => {});
    for (let i = 0; i < 120; i++) {
      const p = ps[i];
      const expected =
        !gone.has(i) &&
        ps.some((q, j) => {
          if (i === j || q.fixed || gone.has(j)) return false;
          const [x, y] = local(p, q.x, q.y);
          return (
            Math.abs(x) < (p.w + q.w) / 2 &&
            y < 0 &&
            -y < p.h / 2 + q.h / 2 + (p.kind === "plate" ? 5 : 180 * p.strength)
          );
        });
      assert.equal(c.active[i], expected, "tick " + tick + " detector " + i);
    }
  }
});
