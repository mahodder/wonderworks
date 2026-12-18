import test from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { examples, wired } from "../src/machines-examples.ts";
import { decode, encode } from "../src/share.ts";
import { reconstruct } from "../src/timeline.ts";
import { subset } from "../src/graph.ts";
function run(r: Run, n: number) {
  for (let t = 0; t < n; t++) r.step();
  return r;
}
const machine = (id: number) =>
  decode(encode({ ...examples[id], level: -1 })).parts;
test("A hard bowling ball strike breaks an unconnected crate and starts a timed cascade", async () => {
  const ps = machine(29),
    original = structuredClone(ps);
  const r = run(new Run(ps), 225);
  assert.equal(r.materials.shards.filter((q) => q.wood).length, 6);
  assert(r.gone.has(1) && r.rings.has(9) && r.circuit.active[10]);
  const start = r.bursts.get(5)!;
  assert(start > r.bursts.get(1)!);
  for (let i = 6; i <= 8; i++)
    assert.equal(r.bursts.get(i), start + 30 * (i - 5));
  const replay = await reconstruct(
    ps,
    1,
    { width: 1000, height: 600 },
    [],
    225,
  );
  assert.deepEqual(replay!.r.bursts, r.bursts);
  const keep = ps.flatMap((_, i) => (r.gone.has(i) ? [] : [i]));
  const copy = subset(r.parts, keep);
  assert(copy.every((p) => p.links?.every((l) => l.to < copy.length) ?? true));
  run(r, 500);
  assert(!r.materials.shards.length);
  assert.deepEqual(ps, original);
  assert.equal(new Run(ps).gone.size, 0);
});
test("A soft tap, a pinned crate or either end of a connection stays whole", () => {
  for (const kind of [
    "soft",
    "fixed",
    "rope",
    "outgoing",
    "locked",
    "light",
    "steel",
  ]) {
    const ps = machine(29).slice(0, 4);
    if (kind === "soft") ps[0].y = 221;
    if (kind === "fixed") ps[1].fixed = true;
    if (kind === "locked") ps[1].locked = true;
    if (kind === "light") ps[0] = p("tennis", 150, 80);
    if (kind === "steel") ps[0] = p("steel", 150, 80);
    if (kind === "rope") ps[2].links = [{ type: "rope", to: 1, length: 450 }];
    if (kind === "outgoing")
      ps[1].links = [{ type: "rope", to: 2, length: 450 }];
    const r = run(new Run(ps), 120);
    assert.equal(r.gone.has(1), kind === "steel", kind);
  }
});
test("A wall or extra space breaks the cascade, reversing storage order keeps timing", () => {
  const ps: Part[] = [
    p("tnt", 150, 280),
    p("tnt", 286, 280),
    wired(p("switch", 800, 455), 1),
    p("bell", 417, 280),
  ];
  for (const parts of [ps, subset(ps, [3, 2, 1, 0])]) {
    const r = run(new Run(parts), 30);
    assert.equal(r.rings.size, 0);
    r.step();
    assert.equal(r.rings.size, 1);
  }
  assert(!run(new Run([...ps, p("wall", 216, 280)]), 100).rings.size);
  ps[0].x = 68;
  assert(!run(new Run(ps), 100).rings.size);
});
test("A redirected stream fills the bucket, cutting the air wets the countdown toy until Reset", () => {
  const ps = machine(30);
  const dry = run(new Run(ps), 340);
  assert(
    dry.machines.buckets.has(7) &&
      dry.gone.has(2) &&
      dry.rings.has(3) &&
      dry.circuit.active[4],
  );
  const wet = run(new Run(ps), 155);
  wet.circuit.toggles.add(5);
  run(wet, 450);
  assert(wet.actions.wet.has(2) && !wet.gone.has(2) && !wet.rings.size);
  assert.equal(wet.actions.visual.get(2), -1);
  assert.equal(new Run(ps).actions.wet.size, 0);
});
