import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";
import { targets, pairOptions, subset } from "../src/graph.ts";
import { port } from "../src/water-links.ts";
import { machineHint } from "../src/machine-hints.ts";
import { decode, encode, portable } from "../src/share.ts";
import { stampBlock, deleteSelection, copySelection } from "../src/editor.ts";
import { component } from "../src/inventions.ts";
import { custom } from "../src/custom.ts";
import { waterMachines } from "../src/water-workshop.ts";
const board = { width: 1000, height: 600 };
const line = (): Part[] => [
  { ...p("pump", 130, 70), links: [{ type: "tube", to: 1 }] },
  { ...p("tap", 410, 130), links: [{ type: "hose", to: 2 }] },
  p("nozzle", 770, 260),
  { ...p("bucket", 770, 510), fixed: true },
];
function advance(r: Run, n = 240) {
  while (n--) r.step();
  return r;
}
test("Travel takes time, a tap stops new arrivals and replay drains the same downstream drops", async () => {
  const ps = line(),
    r = advance(new Run(ps), 20),
    rec = new Recording();
  assert.equal(r.machines.drops.length, 0);
  assert(r.plumbing.streams.size);
  advance(r, 140);
  assert(r.plumbing.sprayed.has(2));
  rec.input(r, 1, true);
  rec.input(r, 1, false);
  advance(r, 140);
  assert.equal(machineHint(r)?.target, 1);
  const n = r.machines.drops.length;
  advance(r, 80);
  assert.equal(r.machines.drops.length, n);
  rec.input(r, 1, true);
  advance(r, 120);
  assert(r.machines.drops.length > n);
  const replay = await reconstruct(ps, 1, board, rec.events, r.ticks);
  const locations = (run: Run) => run.machines.drops.map((d) => d.position);
  assert.deepEqual(locations(replay!.r), locations(r));
  assert.deepEqual(ps, line());
  const slow = line();
  slow[1].strength = 0.5;
  const delivered = (parts: Part[]) => {
    const run = advance(new Run(parts), 400);
    return run.plumbing.delivered.get(run.parts[1].links![0])!;
  };
  assert.equal(delivered(slow), Math.floor(delivered(ps) / 2));
});
test("Funnel needs a falling drop and lower exit. A pump can lift water. A wired pump waits for power.", () => {
  const ps = structuredClone(waterMachines[1].parts);
  ps[3].y = 90;
  const r = advance(new Run(ps));
  assert(r.plumbing.caught.has(1) && !r.plumbing.sprayed.size);
  assert.equal(machineHint(r)?.target, 3);
  ps[1].x += 130;
  assert.equal(advance(new Run(ps)).plumbing.caught.size, 0);
  const wired = line();
  wired.push({ ...p("switch", 100, 400), links: [{ type: "wire", to: 0 }] });
  assert.equal(advance(new Run(wired)).plumbing.sprayed.size, 0);
  const jet = line();
  jet[2].a = 90;
  jet[2].flip = true;
  const outlet = port(jet[2], true);
  assert.equal(outlet.dx, 1);
  const launch = advance(new Run(jet), 145);
  assert(launch.machines.drops.some((d) => d.velocity.x > 5));
});
test("Junction shares flow, endpoints follow moving bodies, plumbing adds no joints", () => {
  const ps = structuredClone(waterMachines[0].parts);
  ps[4].fixed = false;
  const r = advance(new Run(ps), 200);
  const [a, b] = r.parts[1].links!.map((l) => r.plumbing.delivered.get(l)!);
  assert(a > 0 && b > 0 && Math.abs(a - b) <= 1);
  assert(a + b <= Math.floor(r.ticks / 12));
  assert(port(r.parts[4], false).y > port(ps[4], false).y);
  assert.equal(r.engine.world.constraints.length, 0);
});
test("Water connections respect inlet capacity, direction, cycle checks, import and copy boundaries", () => {
  const ps = line();
  const d = { title: "Water", level: -1, parts: ps };
  assert.deepEqual(decode(encode(d)).parts, ps);
  assert(!targets(ps, p("pump", 500, 150), "hose")(ps[2]));
  assert.deepEqual(
    pairOptions([ps[2], p("pump", 150, 100)], [0, 1])
      .slice(0, 2)
      .map((l) => l.source),
    [1, 1],
  );
  const block = copySelection(ps, [2, 1, 0]);
  assert.deepEqual(component(d, [2, 1, 0]).parts, block);
  assert.deepEqual(
    stampBlock(ps, block, board, true, undefined, 1)!.parts[6].links,
    [{ type: "tube", to: 5 }],
  );
  assert.deepEqual(deleteSelection(ps, new Set([1])).parts[0].links, []);
  assert.deepEqual(subset(advance(new Run(ps)).parts, [1, 2])[0].links, [
    { type: "hose", to: 1 },
  ]);
  ps[0].links!.push({ type: "hose", to: 2 });
  assert.throws(() => decode(portable(d)));
  ps[0].kind = "tap";
  ps[0].links!.pop();
  ps[1].links![0].to = 0;
  assert.throws(() => decode(portable(d)));
  ps[1].kind = "bucket";
  assert.throws(() => decode(portable(d)));
});
test("Imported custom bucket puzzle accepts plumbing while preserving its locked setup and stock", () => {
  const ps = line();
  const d = decode(
    encode({
      level: -1,
      title: "Hose",
      parts: [ps[3]],
      puzzle: {
        goal: "bucket",
        stock: { pump: 1, tap: 1, nozzle: 1 },
        par: 3,
        bonus: 5,
      },
    }),
  );
  const level = custom(d);
  const setup = level.setup.map((q) => ({ ...q, locked: true }));
  const added = stampBlock(
    setup,
    copySelection(ps, [0, 1, 2]),
    board,
    false,
    level.stock,
    2,
  )!;
  assert(!stampBlock(added.parts, [ps[0]], board, false, level.stock, 3));
  assert.equal(added.parts[0].locked, true);
  assert(!level.win(advance(new Run(setup))));
  assert(level.win(advance(new Run([...setup, ...subset(ps, [0, 1, 2], 1)]))));
});
