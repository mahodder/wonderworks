import test from "node:test";
import assert from "node:assert/strict";
import {
  dimensions,
  frameRatio,
  miniView,
  boardLayout,
  usableWidth,
  usableHeight,
} from "../src/board.ts";
import { History } from "../src/builder.ts";
import { Run } from "../src/physics.ts";
import { part } from "../src/registry.ts";
import { decode, portable } from "../src/share.ts";
test("1280 by 1010 Play uses the top and bottom of the green surface", () => {
  const frame = frameRatio(1280, 947);
  const board = dimensions(false, 1, frame);
  assert.equal(board.width, 1000);
  assert(Math.abs(board.height - 815) < 2);
  const parts = [part("marble", 500, 22)];
  const run = new Run(parts, 1, undefined, board);
  for (let i = 0; i < 460; i++) run.step();
  assert(Math.abs(run.parts[0].y - board.height + 19) < 2);
  const d = decode(
    portable({ title: "Tall", parts: run.parts, level: -1, frame }),
  );
  assert.equal(d.frame, frame);
  assert(d.parts[0].y > 720);
});
test("Fitting and scaling undo separately and legacy worlds retain their floor", () => {
  const h = new History();
  h.fit(1.3);
  h.resize(2);
  h.move([], false);
  assert.equal(h.size, 1);
  h.move([], false);
  assert.equal(h.frame, undefined);
  assert.equal(dimensions(false, h.size, h.frame).height, 600);
  h.move([], true);
  assert.equal(h.frame, 1.3);
  h.move([], true);
  assert.equal(h.size, 2);
  assert.equal(dimensions(false, 1, 8).height, 600);
});
test("Fitted thumbnails contain both corners in every orientation", () => {
  for (const frame of [0.4, 0.68, 1, 1.29, 2.5]) {
    const { width, height } = dimensions(false, 2, frame);
    const { x, y, z } = miniView(false, 2, frame);
    assert(
      x >= -0.001 &&
        y >= -0.001 &&
        x + z * width <= 360.001 &&
        y + z * height <= 216.001,
    );
  }
});

test("The painted rails meet the usable bounds with the tray open, collapsed and in Play", () => {
  for (const [width, height] of [
    [1792, 922],
    [1280, 841],
    [768, 854],
    [1366, 598],
    [1512, 810],
  ]) {
    const frame = frameRatio(width, height);
    const world = dimensions(false, 1, frame);
    for (const h of [height, height + 106]) {
      const layout = boardLayout(width, h, world.width, world.height, true);
      assert(
        Math.abs(layout.width * usableWidth - world.width * layout.z) < 0.01,
      );
      assert(
        Math.abs(layout.height * usableHeight - world.height * layout.z) < 0.01,
      );
      assert(layout.z * world.width >= (usableWidth - 0.002) * width);
      assert(layout.z * world.width <= width);
      assert(layout.z * world.height <= h);
    }
  }
});

test("Creative fits both legacy and saved boards without changing their dimensions", () => {
  for (const frame of [undefined, 0.4, 0.68, 1, 1.5, 2.5]) {
    for (const scale of [1, 1.5, 2]) {
      const world = dimensions(false, scale, frame);
      for (const [w, h] of [
        [768, 854],
        [1024, 598],
        [1366, 600],
        [1600, 920],
      ]) {
        const layout = boardLayout(w, h, world.width, world.height, true);
        assert(
          Math.abs(
            (layout.width * (3840 - 614)) / 3840 - world.width * layout.z,
          ) < 0.01,
        );
        assert(
          Math.abs((layout.height * 2000) / 2160 - world.height * layout.z) <
            0.01,
        );
        assert(
          layout.innerWidth <= w * 0.96 + 0.01 && layout.height <= h + 0.01,
        );
        assert(
          Math.abs(layout.innerWidth - w * 0.96) < 0.01 ||
            Math.abs(layout.height - h) < 0.01,
        );
      }
    }
  }
});
