import test from "node:test";
import assert from "node:assert/strict";
import { coverFrame, marbleAt } from "../src/title-art.ts";

test("Cover anchors follow the desktop crop and portrait poster", () => {
  const full = coverFrame(1672, 941);
  assert.deepEqual(full, { x: 0, y: 0, z: 1 });
  const tablet = coverFrame(768, 1024);
  assert.equal(tablet.y, 0);
  assert.equal(tablet.z * 941, 1024 * 0.57);
  assert.equal(tablet.x + 1672 * tablet.z * 0.85, 768 * 0.85);
  const wide = coverFrame(1024, 900);
  assert.ok(Math.abs(wide.x + 1672 * wide.z * 0.6 - 1024 * 0.6) < 1e-8);
});
test("Marble waits at the chute, follows each bend and stops inside the return", () => {
  assert.deepEqual(marbleAt(-1), marbleAt(0.55));
  assert.deepEqual(marbleAt(8), marbleAt(6.11));
  for (const [t, x, y] of [
    [1.12, 1030, 292],
    [2.02, 885, 359],
    [3.04, 1071, 421],
    [4.07, 898, 505],
    [6.11, 1128, 651],
  ]) {
    const p = marbleAt(t);
    assert.equal(p.x, x);
    assert.equal(p.y, y);
  }
  let previous = marbleAt(0);
  for (let tick = 1; tick <= 960; tick++) {
    const p = marbleAt(tick / 120);
    assert.ok(Math.hypot(p.x - previous.x, p.y - previous.y) < 4);
    assert.equal(
      Math.sign(p.spin - previous.spin),
      Math.sign(p.x - previous.x),
    );
    previous = p;
  }
});
