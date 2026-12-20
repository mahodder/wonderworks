import { test } from "node:test";
import assert from "node:assert/strict";
import { part } from "../src/registry.ts";
import {
  adjustMove,
  adjustTurn,
  angleDisplay,
  dragSize,
  pivot,
  resizeAt,
  settings,
} from "../src/adjust.ts";
import { align } from "../src/placement.ts";
import { grips } from "../src/edit-geometry.ts";
const board = { width: 1000, height: 600 };
function close(a: number, b: number) {
  assert(Math.abs(a - b) < 1e-6);
}
test("Rotated size handles follow their own axes and leave the pin still", () => {
  const p = { ...part("plank", 500, 300), a: 30 };
  const opt = settings(p);
  opt.mode = "size";
  for (const anchor of ["top", "bottom", "left", "right", "centre"] as const) {
    opt.anchor = anchor;
    const before = pivot(p, anchor);
    const handles = grips(
      p,
      { x: 0, y: 0, z: 1 },
      1000,
      600,
      [],
      undefined,
      opt,
    );
    assert.equal(handles.length, 3);
    for (const key of ["w", "h"] as const) {
      const side = handles[key === "w" ? 1 : 2].side;
      const q = dragSize(
        p,
        key,
        side * (key === "w" ? 17 : -10),
        side * (key === "w" ? 10 : 17),
        side,
        opt,
        board,
      );
      assert(q);
      assert.notEqual(q[key], p[key]);
      const pin = pivot(q, anchor);
      close(pin.x, before.x);
      close(pin.y, before.y);
    }
  }
  opt.lock = true;
  const q = resizeAt(p, "h", 44, opt, board);
  assert(q);
  close(q.w, 380);
});
test("Round sizes, water limits and wall restrictions survive exact edits", () => {
  const p = part("marble", 200, 200),
    opt = settings(p);
  assert.equal(resizeAt(p, "w", 90, opt, board)?.h, 90);
  assert(!resizeAt(p, "w", 201, opt, board));
  const tank = part("tank", 500, 300);
  assert(!resizeAt(tank, "h", 2, settings(tank), board));
  const ramp = part("plank", 100, 11),
    s = settings(ramp);
  s.anchor = "right";
  const old = structuredClone(ramp);
  assert(!adjustTurn([ramp], [0], ramp, 15, s, board));
  assert(!resizeAt(ramp, "w", 230, s, board));
  assert.deepEqual(ramp, old);
});
test("A group can turn about its mean or one end without losing its links", () => {
  const p = part("plank", 400, 300),
    q = part("crate", 600, 300),
    group = [p, q],
    s = settings(p);
  p.links = [{ type: "rope", to: 1, length: 200 }];
  s.anchor = "group";
  assert(adjustTurn(group, [0, 1], p, 90, s, board));
  close(p.x, 500);
  close(q.y, 400);
  s.anchor = "left";
  const at = pivot(p, s.anchor);
  assert(adjustTurn(group, [0, 1], p, -15, s, board));
  close(pivot(p, s.anchor).x, at.x);
  close(pivot(p, s.anchor).y, at.y);
  close(Math.hypot(p.x - q.x, p.y - q.y), 200);
  assert.equal(p.links[0].to, 1);
  assert.equal(angleDisplay(-721), 359);
  const prior = structuredClone(group);
  assert(!adjustMove(group, -900, 0, "free", board, true));
  assert.deepEqual(group, prior);
  assert(adjustMove(group, 50, 10, "y", board));
  close(p.x, prior[0].x);
  close(q.y, prior[1].y + 10);
});
test("A named snap stays a few pixels longer but lets go beyond its range", () => {
  const p = part("crate", 140, 170),
    q = part("crate", 303, 320);
  const at = (x: number, previous?: { x: number; y: number }) =>
    align(p, x, 170, [q], [], 20, 1, board, previous);
  const first = at(301);
  assert.equal(first.labelX, "Centres aligned");
  assert.equal(at(313).labelX, "");
  assert.equal(at(313, first.part).part.x, 303);
  assert.equal(at(317, first.part).labelX, "");
  const ramp = part("plank", 300, 300);
  assert.equal(
    align(ramp, 490, 300, [ramp], [], 20, 1, board).labelX,
    "Ends meet",
  );
  const gear = part("gear", 300, 300);
  assert.equal(
    align(gear, 300 + gear.w, 300, [gear], [], 20, 1, board).labelX,
    "Gears touch",
  );
});
