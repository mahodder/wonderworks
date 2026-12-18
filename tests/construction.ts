import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part } from "../src/registry.ts";
import { arrange, pattern } from "../src/precision.ts";
import { edges, History } from "../src/builder.ts";
import { pairOptions, subset } from "../src/graph.ts";
import { encode, decode } from "../src/share.ts";
import { Run } from "../src/physics.ts";
const board = { width: 1000, height: 600 };
const near = (x: number, y: number) =>
  assert(Math.abs(x - y) < 1e-6, x + " differs from " + y);
const mixed = () => [
  p("beam", 450, 200, 90, 140, 24),
  p("bowl", 145, 405, 45),
  p("rail", 700, 335, 30, 80, 40),
];
test("Edge alignment accounts for rotated pieces, round pieces and selection order", () => {
  const ps = mixed();
  near(edges(ps[0])[0], 12);
  near(edges(ps[0])[1], 70);
  near(edges(ps[1])[1], 30);
  near(edges(ps[2])[0], 20 * Math.sqrt(3) + 10);
  for (const [mode, axis, sign, value] of [
    ["minx", "x", -1, 115],
    ["maxx", "x", 1, 710 + 20 * Math.sqrt(3)],
    ["miny", "y", -1, 130],
    ["maxy", "y", 1, 435],
  ] as const) {
    const parts = mixed();
    assert(arrange(parts, mode, board));
    parts.forEach((q, i) => {
      near(q[axis] + sign * edges(q)[axis === "x" ? 0 : 1], value);
      const other = axis === "x" ? "y" : "x";
      assert.equal(q[other], ps[i][other]);
    });
  }
  assert(arrange(ps, "liney", board));
  assert(ps.every((q) => q.y === 200));
});
test("Equal clear gaps preserve both outer edges in each direction", () => {
  for (const axis of ["x", "y"] as const) {
    const ps = mixed();
    const half = (q: Part) => edges(q)[axis === "x" ? 0 : 1];
    const order = ps.slice().sort((a, b) => a[axis] - b[axis]);
    const [first, middle, last] = order;
    const left = first[axis] - half(first),
      right = last[axis] + half(last);
    assert(arrange(ps, "gap" + axis, board));
    near(first[axis] - half(first), left);
    near(last[axis] + half(last), right);
    near(
      middle[axis] - half(middle) - first[axis] - half(first),
      last[axis] - half(last) - middle[axis] - half(middle),
    );
    assert.equal(ps[0].kind, "beam");
  }
});
test("Impossible, locked or incomplete arrangements are rejected as a whole", () => {
  const ps = [p("marble", 30, 120), p("crate", 50, 260), p("crate", 75, 400)];
  for (const mode of ["gapx", "linex", "oops"]) {
    const before = structuredClone(ps);
    assert(!arrange(ps, mode, board));
    assert.deepEqual(ps, before);
  }
  assert(!arrange(ps.slice(1), "gapy", board));
  assert(!arrange([], "minx", board));
  for (const flag of ["frozen", "locked"] as const) {
    const group = mixed();
    group[1][flag] = true;
    const before = structuredClone(group);
    assert(!arrange(group, "miny", board));
    assert.deepEqual(group, before);
  }
});
test("Pair connections honour direction, even with the receiver picked first", () => {
  const ps = [p("bell", 450, 150), p("plate", 170, 380), p("crate", 170, 125)];
  for (const ids of [
    [0, 1],
    [1, 0],
  ])
    assert.deepEqual(pairOptions(ps, ids)[0], {
      source: 1,
      target: 0,
      type: "wire",
    });
  ps[1].links = [{ type: "wire", to: 0 }];
  assert(!pairOptions(ps, [0, 1]).some((q) => q.type === "wire"));
  const r = new Run(ps);
  for (let t = 0; t < 320; t++) r.step();
  assert(r.circuit.wiredBells.has(0));
  for (const ids of [[0], [1, 1], [0, 1, 2], [0, 9]])
    assert.deepEqual(pairOptions(ps, ids), []);
  ps[0].frozen = true;
  assert.deepEqual(pairOptions(ps, [1, 0]), []);
});
test("A rope winds from the winch or pulley and mechanical duplicates stay hidden", () => {
  const ps = [
    p("crate", 400, 490),
    p("winch", 400, 140),
    p("pulley", 600, 140),
    p("motor", 200, 140),
  ];
  for (const source of [1, 2]) {
    for (const ids of [
      [0, source],
      [source, 0],
    ]) {
      assert.deepEqual(
        pairOptions(ps, ids).filter((l) => l.type === "rope"),
        [{ type: "rope", source, target: 0 }],
      );
    }
  }
  assert.deepEqual(
    pairOptions(ps, [1, 3]).find((l) => l.type === "drive"),
    { type: "drive", source: 3, target: 1 },
  );
  ps[1].links = [{ type: "rope", to: 0 }];
  for (const ids of [
    [0, 1],
    [1, 0],
  ])
    assert(!pairOptions(ps, ids).some((q) => q.type === "rope"));
});
test("Arrange, repeat, undo and share keep group IDs and remap internal links only", () => {
  const ps = [p("bell", 360, 250), p("lamp", 750, 390), p("battery", 120, 170)];
  ps[0].group = ps[2].group = 56;
  ps[2].links = [
    { type: "wire", to: 0 },
    { type: "wire", to: 1 },
  ];
  const history = new History();
  const before = JSON.stringify(ps);
  assert(arrange([ps[2], ps[0]], "miny", board));
  history.record(before, ps);
  assert.equal(ps[0].group, 56);
  const copies = pattern(ps, [2, 0], board, 2, 180, 90, 0);
  assert.equal(copies[0].group, copies[1].group);
  assert.notEqual(copies[0].group, 56);
  const saved = decode(
    encode({ title: "Pairs", level: -1, parts: [...ps, ...copies] }),
  ).parts;
  assert.deepEqual(saved[2].links, ps[2].links);
  assert.deepEqual(saved[3].links, [{ type: "wire", to: 4 }]);
  assert.deepEqual(subset(saved, [3, 4])[0].links, [{ type: "wire", to: 1 }]);
  assert.deepEqual(history.move(ps, false), JSON.parse(before));
});
