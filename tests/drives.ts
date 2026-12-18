import test from "node:test";
import assert from "node:assert/strict";
import { part as p, type Link } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { rotationPreview } from "../src/drives.ts";
import { align } from "../src/placement.ts";
import { anchor, snapSocket } from "../src/sockets.ts";
import { decode, encode } from "../src/share.ts";
import { subset } from "../src/graph.ts";

test("Radial snap accepts either moving rim, ignores unrelated parts and respects bypass", () => {
  const m = p("motor", 300, 200),
    g = p("gear", 300, 200);
  for (const [moving, other] of [
    [m, g],
    [g, m],
    [g, g],
  ]) {
    const place = (grid: number) =>
      align(moving, 357, 276, [other], [], grid, 1, {
        width: 1000,
        height: 600,
      }).part;
    const q = place(20);
    assert(
      Math.abs(Math.hypot(q.x - 300, q.y - 200) - (moving.w + other.w) / 2) <
        1e-6,
    );
    assert.equal(place(0).x, 357);
  }
  assert.equal(
    align(m, 357, 276, [p("wheel", 300, 200)], [], 20, 1, {
      width: 1000,
      height: 600,
    }).part.x,
    360,
  );
});
test("Gear train preview follows reverse, open loop conflict and crossed belt correction", () => {
  const m = p("motor", 300, 200),
    ps = [m, p("gear", 389, 200), p("gear", 485, 200)];
  m.reverse = true;
  const preview = rotationPreview(ps, 2)!;
  assert.deepEqual(
    [...preview.members.values()].map((f) => Math.sign(f) * preview.direction),
    [-1, 1, -1],
  );
  m.links = [{ type: "drive", to: 1, belt: "open" }];
  assert(rotationPreview(ps, 0)?.blocked);
  m.links[0].belt = "crossed";
  assert.equal(rotationPreview(ps, 0)?.blocked, false);
  const run = new Run(ps);
  for (let i = 0; i < 120; i++) run.step();
  assert(run.parts[0].a < 0 && run.parts[1].a > 0 && run.parts[2].a < 0);
});
test("Belt speed follows pulley size in either link direction, legacy drives stay direct", () => {
  for (const mode of ["open", "crossed", undefined] as const)
    for (const owner of [0, 1])
      for (const width of [41, 164]) {
        const ps = [
          p("motor", 300, 200),
          p("wheel", 600, 200, 0, width, width),
        ];
        const link: Link = { type: "drive", to: 1 - owner };
        if (mode) link.belt = mode;
        ps[owner].links = [link];
        const run = new Run(ps);
        for (let i = 0; i < 180; i++) run.step();
        const [a, b] = run.bodies.map((b) => b.angularVelocity);
        assert(a > 0);
        const expected = mode ? (mode === "open" ? 82 : -82) / width : 1;
        assert.equal(rotationPreview(ps, 0)!.members.get(1), expected);
        // Matter applies size-dependent air drag after the drive solve.
        assert(Math.abs(b / a / expected - 1) < 0.001);
      }
});
test("Rotating rod sockets move the load by two crank radii and hold length at either end", () => {
  const m = p("motor", 300, 200, 90);
  assert.equal(snapSocket(m, "rod", 300, 230), 0.75);
  assert.equal(snapSocket(m, "rod", 300, 170), -0.75);
  assert.equal(snapSocket(m, "rope", 300, 170), 0);
  for (const f of [0, 0.75, -0.75])
    for (const owner of [0, 1]) {
      const ps = [p("motor", 300, 200), p("wood", 500, 200)];
      ps[owner].links = [
        { type: "rod", to: 1 - owner, ...(owner ? { end: f } : { from: f }) },
      ];
      const run = new Run(ps, 0),
        xs = [];
      for (let i = 0; i < 360; i++) {
        run.step();
        const [motor, load] = run.parts,
          a = anchor(motor, f);
        assert(
          Math.abs(Math.hypot(a.x - load.x, a.y - load.y) - (200 - 41 * f)) <
            0.1,
        );
        xs.push(load.x);
      }
      assert(
        Math.abs(Math.max(...xs) - Math.min(...xs) - Math.abs(f) * 82) < 0.3,
      );
      assert.equal(ps[1].x, 500);
    }
});
test("Crank and belt survive remapping and WW1 sharing", () => {
  const ps = [p("motor", 250, 200), p("wood", 500, 200), p("wheel", 750, 200)];
  ps[0].links = [
    { type: "rod", from: -0.6, to: 1 },
    { type: "drive", belt: "crossed", to: 2 },
  ];
  const parts = subset(ps, [2, 0, 1]);
  assert.deepEqual(
    parts[1].links?.map((l) => l.to),
    [2, 0],
  );
  const design = { title: "Crank", level: -1, portrait: false, parts };
  assert.deepEqual(decode(encode(design)), design);
});
