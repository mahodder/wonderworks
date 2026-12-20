import { stampBlock } from "../src/editor.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { part } from "../src/registry.ts";
import { fitsBoard } from "../src/builder.ts";
import {
  grips,
  resizeWidth,
  turnDelta,
  gripRadius,
} from "../src/edit-geometry.ts";
import { rotateGroup } from "../src/graph.ts";
import { transform } from "../src/sockets.ts";
import { proposeProperties } from "../src/property-draft.ts";
import { encode, decode } from "../src/share.ts";
import { vesselMinimum } from "../src/water-links.ts";
const board = { width: 1000, height: 600 };
test("A blocked turn preserves every group member and distance across editing paths", () => {
  const ps = [part("crate", 100, 300), part("crate", 900, 300)];
  ps[0].links = [{ type: "rope", to: 1, length: 800 }];
  const original = structuredClone(ps);
  for (let i = 0; i < 6; i++) {
    const prior = structuredClone(ps);
    const ok = rotateGroup(ps, [0, 1], ps[0], 15, board);
    assert.equal(ok, i < 2);
    if (!ok) assert.deepEqual(ps, prior);
    assert(fitsBoard(ps, board));
    assert(
      Math.abs(Math.hypot(ps[1].x - ps[0].x, ps[1].y - ps[0].y) - 800) < 1e-6,
    );
  }
  assert.equal(
    proposeProperties(original, 0, [0, 1], board, { a: 90 }),
    undefined,
  );
  assert(!transform(original, [0, 1], 1, 90, board));
  assert.equal(original[0].a, 0);
  assert.deepEqual(ps[0].links, original[0].links);
  assert(rotateGroup(ps, [0, 1], original[0], 0, board, original));
  assert.deepEqual(ps, original);
});
test("Group scaling respects the same limits as sharing and scales internal links once", () => {
  for (const kind of [
    "tank",
    "basin",
    "tipper",
    "ram",
    "airpiston",
    "hydrolift",
  ]) {
    const ps = [part(kind, 340, 310), part("crate", 580, 285)];
    ps[0].links = [{ type: "rope", to: 1, length: 200 }];
    const old = structuredClone(ps);
    const min = vesselMinimum(kind) / Math.min(ps[0].w, ps[0].h);
    assert(!transform(ps, [0, 1], min - 0.01, 0, board), kind);
    assert.deepEqual(ps, old);
    assert(transform(ps, [0, 1], Math.ceil(100 * min) / 100, 0, board), kind);
    const copy = decode(encode({ parts: ps, title: "Sizes", level: -1 }));
    assert.equal(ps[0].w, copy.parts[0].w);
    assert.equal(ps[0].h, copy.parts[0].h);
    assert.equal(ps[0].links[0].length, 200 * (Math.ceil(100 * min) / 100));
  }
});
test("Handle travel follows the rotated axis, including reverse grips and large imported widths", () => {
  for (const angle of [0, 30, 90, 155]) {
    const p = part("plank", 500, 300, angle),
      a = (angle * Math.PI) / 180;
    for (const side of [1, -1]) {
      assert.equal(
        resizeWidth(p, -80 * Math.sin(a), 80 * Math.cos(a), side, board)?.w,
        p.w,
      );
      assert.equal(
        resizeWidth(p, 20 * Math.cos(a), 20 * Math.sin(a), side, board)?.w,
        p.w + side * 40,
      );
    }
  }
  assert.equal(
    resizeWidth(part("plank", 500, 300, 0, 670), -1, 0, 1, board)?.w,
    668,
  );
  const ball = resizeWidth(part("marble", 200, 300), 120, 0, 1, board)!;
  assert.equal(ball.w, 200);
  assert.equal(ball.h, 200);
});
test("Grips stay reachable and separated at corners, with a toolbar and a rope control", () => {
  const obstacles = [
    { left: 80, right: 920, top: 32, bottom: 88 },
    { left: 606, right: 630, top: 288, bottom: 312 },
  ];
  for (const p of [
    part("plank", 500, 300),
    part("crate", 32, 32),
    part("crate", 968, 568),
    part("plank", 400, 11),
    part("marble", 981, 19),
  ]) {
    const [turn, size] = grips(p, { z: 1, x: 0, y: 0 }, 1000, 600, obstacles);
    for (const q of [turn, size]) {
      assert(
        q.x >= gripRadius &&
          q.x <= 1000 - gripRadius &&
          q.y >= gripRadius &&
          q.y <= 600 - gripRadius,
      );
      assert(
        obstacles.every(
          (b) =>
            q.x + 22 < b.left ||
            q.x - 22 > b.right ||
            q.y + 22 < b.top ||
            q.y - 22 > b.bottom,
        ),
      );
    }
    assert(Math.hypot(turn.x - size.x, turn.y - size.y) >= 44);
  }
  assert.equal(
    turnDelta(part("plank", 400, 11), { x: 400, y: 58 }, { x: 394, y: 58 }),
    5,
  );
});
test("A reusable component cannot silently shrink a vessel below its portable size", () => {
  const kit = [part("tank", 100, 200), part("crate", 1600, 200)];
  const before = structuredClone(kit);
  assert.equal(
    stampBlock([], kit, { width: 600, height: 1000 }, true, undefined, 1),
    undefined,
  );
  assert.deepEqual(kit, before);
  assert(
    stampBlock([], kit, { width: 2000, height: 1200 }, true, undefined, 1),
  );
});
