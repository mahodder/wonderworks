import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";
import { decode, encode, portable } from "../src/share.ts";
import { subset } from "../src/graph.ts";
import { copySelection, deleteSelection } from "../src/editor.ts";
import { component } from "../src/inventions.ts";
import { custom } from "../src/custom.ts";
import { machineHint } from "../src/machine-hints.ts";
import { displaced, inWater } from "../src/water.ts";
import { storageMachines } from "../src/water-storage.ts";

function advance(r: Run, n = 360) {
  while (n--) r.step();
  return r;
}
const layout = (): Part[] => [
  {
    ...p("tank", 250, 170),
    initialWater: 100,
    drainRate: 20,
    links: [
      { type: "tube", to: 1 },
      { type: "overflow", to: 2 },
    ],
  },
  p("drain", 250, 455),
  p("basin", 700, 440),
];
test("A tap empties exactly the starting amount. Replay and reset keep the design intact", async () => {
  const ps = layout(),
    r = advance(new Run(ps), 120),
    rec = new Recording();
  assert.equal(machineHint(r)?.target, 0);
  assert.equal(r.reservoirs.level(0), 1);
  rec.input(r, 0, true);
  rec.input(r, 0, false);
  advance(r);
  assert.equal(r.reservoirs.level(0), 0);
  assert.equal(r.reservoirs.drains.get(1), r.reservoirs.stores.get(0)!.size);
  assert.equal(r.reservoirs.level(2), 0);
  const replay = await reconstruct(
    ps,
    1,
    { width: 1000, height: 600 },
    rec.events,
    r.ticks,
  );
  assert.deepEqual(replay!.r.reservoirs.stores, r.reservoirs.stores);
  assert.deepEqual(ps, layout());
  assert.equal(new Run(ps).reservoirs.level(0), 1);
});
test("Extra drops take the high tube even while the bottom is closed", () => {
  const ps = layout();
  ps.push({ ...p("pump", 95, 65), links: [{ type: "hose", to: 0 }] });
  const r = advance(new Run(ps));
  assert.equal(r.reservoirs.level(0), 1);
  assert.equal(r.reservoirs.drains.get(1), 0);
  const received = r.reservoirs.stores.get(2)!.amount;
  assert(received > 0);
  assert.equal(received, r.plumbing.delivered.get(r.parts[0].links![1]));
});
test("Gravity and closed taps hold stored water. A free grate collects falling drops", () => {
  const ps = layout();
  ps[0].open = true;
  ps[1].y = 40;
  assert.equal(advance(new Run(ps)).reservoirs.level(0), 1);
  ps[1] = { ...p("tap", 490, 320), reverse: true };
  assert.equal(advance(new Run(ps)).reservoirs.level(0), 1);
  const r = advance(new Run([p("pump", 450, 120), p("drain", 450, 440)]));
  assert((r.reservoirs.drains.get(1) ?? 0) > 10);
});
test("A tilted tank lifts only objects below the horizontal surface", () => {
  const r = advance(
    new Run([{ ...p("tank", 500, 250, 20), initialWater: 50 }]),
    1,
  );
  const pool = r.reservoirs.pools[0],
    y = pool.surfaceY!;
  for (const x of [470, 530]) {
    assert(!inWater(pool, x, y - 10));
    assert(inWater(pool, x, y + 10));
    assert(
      Math.abs(displaced(p("crate", x, y, 0, 20, 20), pool).wet - 0.5) < 1e-6,
    );
  }
});
test("Water adds mass and a mirrored tipping bucket pours left then returns", () => {
  const r = new Run(storageMachines[2].parts),
    dry = r.bodies[2].mass;
  advance(r, 160);
  assert(r.bodies[2].mass > dry);
  const tip = advance(
    new Run([{ ...p("tipper", 500, 200), initialWater: 100, mirror: true }]),
    42,
  );
  assert(tip.parts[0].a < -90);
  assert(tip.machines.drops.some((d) => d.position.x < 440));
  advance(tip, 65);
  assert.equal(tip.parts[0].a, 0);
  assert.equal(tip.reservoirs.level(0), 0);
});
test("Separate outlets survive sharing, copy, components, deletion and paused subsets", () => {
  const ps = layout(),
    d = { title: "Storage", level: -1, parts: ps };
  assert.deepEqual(decode(encode(d)).parts, ps);
  const block = copySelection(ps, [0, 2]);
  assert.deepEqual(component(d, [0, 2]).parts, block);
  assert.deepEqual(block[0].links, [{ type: "overflow", to: 1 }]);
  assert.deepEqual(
    deleteSelection(ps, new Set([1])).parts[0].links,
    block[0].links,
  );
  assert.deepEqual(
    subset(advance(new Run(ps)).parts, [0, 2])[0].links,
    block[0].links,
  );
  ps[0].links![0].type = "overflow";
  assert.throws(() => decode(portable(d)));
});
test("An imported bucket puzzle can be solved with a tank while its starting bucket stays locked", () => {
  const d = decode(
    encode({
      level: -1,
      title: "Rain",
      parts: [{ ...p("bucket", 400, 490), fixed: true }],
      puzzle: { goal: "bucket", stock: { tank: 1 }, par: 1, bonus: 5 },
    }),
  );
  const level = custom(d),
    setup = level.setup.map((q) => ({ ...q, locked: true }));
  assert(!level.win(advance(new Run(setup))));
  assert(
    level.win(
      advance(
        new Run([
          ...setup,
          { ...p("tank", 400, 150), initialWater: 100, open: true },
        ]),
      ),
    ),
  );
});
test("An outlet partway up stops flowing at its own height. Lowering it empties the tank", () => {
  const ps = layout();
  ps[0].open = true;
  ps[1].y = 185;
  const r = advance(new Run(ps));
  const left = r.reservoirs.level(0)!;
  assert(left > 0.4 && left < 0.55);
  assert.equal(machineHint(r)?.target, 1);
  ps[1].y = 410;
  assert.equal(advance(new Run(ps)).reservoirs.level(0), 0);
});
test("All four example machines round-trip as portable projects", () => {
  for (const machine of storageMachines) {
    const design = { ...machine, level: -1 };
    assert.deepEqual(decode(encode(design)).parts, machine.parts);
  }
});
