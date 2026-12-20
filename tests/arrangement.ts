import assert from "node:assert/strict";
import { test } from "node:test";
import { part } from "../src/registry.ts";
import {
  interval,
  lineUp,
  copyOverlaps,
  linkChanges,
} from "../src/arrangement.ts";
import { pattern } from "../src/precision.ts";
import { partBounds } from "../src/builder.ts";
const board = { width: 1000, height: 600 };
test("Repeated sets clear the entire source and report deliberate overlaps", () => {
  const ps = [part("plank", 300, 300), part("crate", 560, 300)];
  assert.equal(interval(ps, 0), 395);
  assert.equal(interval(ps, 90), 72);
  const row = (gap: number) => [
    ...ps,
    ...pattern(ps, [0, 1], board, 4, gap, 0, 0),
  ];
  assert.equal(row(395).length, 4);
  assert.equal(copyOverlaps(row(395), 2, 2).collisions.size, 0);
  assert.deepEqual(
    [...copyOverlaps(row(198), 2, 2).collisions].slice(0, 2),
    [2, 1],
  );
  assert.equal(interval([part("domino", 120, 120)], 0), 36);
  const rotated = part("plank", 500, 300, 45);
  assert.equal(interval([rotated], 45), 198);
  const loop = pattern([rotated], [0], board, 6, 200, 0, 90);
  assert(copyOverlaps([rotated, ...loop], 1, 1).collisions.has(0));
});
test("Line up assemblies and distribute clear gaps in one proposal", () => {
  const a = part("crate", 100, 100),
    b = part("crate", 180, 130),
    c = part("plank", 440, 250),
    d = part("crate", 840, 300);
  a.group = b.group = 12;
  const ps = [a, b, c, d];
  assert(lineUp(ps, ["maxy", "gapx"], board));
  assert.equal(b.x - a.x, 80);
  assert.equal(b.y - a.y, 30);
  assert.equal(b.group, 12);
  const box = partBounds([a, b]);
  assert.equal(box.y + box.h, c.y + c.h / 2);
  assert.equal(c.x - c.w / 2 - box.x - box.w, d.x - d.w / 2 - c.x - c.w / 2);
  assert(!lineUp([a, b], ["liney"], board));
  assert(lineUp([a, b], ["liney"], board, true));
  assert.equal(a.y, b.y);
  c.frozen = true;
  const before = structuredClone(ps);
  assert(!lineUp(ps, ["miny"], board));
  assert.deepEqual(ps, before);
});
test("Preview warns about external links, speed ratios, rope tension and gear separation without changing links", () => {
  const a = part("gear", 200, 300),
    b = part("gear", 200 + a.w, 300),
    c = part("crate", 200, 400);
  a.links = [{ type: "drive", to: 1, belt: "crossed" }];
  c.links = [{ type: "rope", to: 0, length: 100 }];
  const ps = [a, b, c],
    after = structuredClone(ps);
  after[0].x -= 100;
  after[0].w *= 0.75;
  const repeat = linkChanges(ps, ps, [0, 1], true);
  assert.equal(repeat.notes.length, 1);
  const changes = linkChanges(ps, after, [0], false);
  assert.equal(changes.notes.length, 3);
  assert.equal(changes.marks.size, 3);
  assert.deepEqual(
    after.map((p) => p.links),
    ps.map((p) => p.links),
  );
});
