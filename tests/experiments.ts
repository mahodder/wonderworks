import test from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { machineHint } from "../src/machine-hints.ts";
import {
  examples,
  experiments,
  candleExperiment,
  rainbowExperiment,
} from "../src/machines-examples.ts";
import { decode, encode } from "../src/share.ts";
import { reconstruct } from "../src/timeline.ts";
import { exampleHelp } from "../src/example-view.ts";
import { examplePrompts } from "../src/example-prompts.ts";

test("Every example has short, optional guidance for its own starting parts", () => {
  assert.equal(new Set(examples.map((e) => e.title)).size, examples.length);
  assert.equal(
    Object.keys(examplePrompts).length + experiments.length,
    examples.length,
  );
  for (const [index, { title, parts }] of examples.entries()) {
    const featured = experiments.find((e) => e.index === index);
    const text = featured
      ? [featured.question, featured.instructions, featured.hint]
      : [examplePrompts[title]];
    for (const line of text) {
      assert(line, title);
      assert.match(line, /[.?]$/, title);
      assert.doesNotMatch(line, /\b(?:centers?|colors?|colored|click)\b/i);
      for (const sentence of line.split(/[.?!] +/))
        assert(sentence.split(/\s+/).length <= 20, title + " · " + sentence);
    }
    const html = exampleHelp(index, parts);
    assert(html.includes('class="experimentHelp"'), title);
    assert.equal(html.includes("<details"), !!featured, title);
    assert.equal(exampleHelp(index, []), "", title);
  }
});

function advance(r: Run, ticks = 240) {
  while (ticks-- > 0) r.step();
  return r;
}
function copy(index: number) {
  return decode(encode({ ...examples[index], level: -1 })).parts;
}
test("The falling crate rings the bell and can put the candle out with either air or water", async () => {
  const ps = copy(candleExperiment.index);
  const original = structuredClone(ps);
  const r = advance(new Run(ps));
  assert(r.rings.has(2) && r.machines.buckets.has(8));
  assert(r.circuit.active[6]);
  assert.equal(machineHint(r)?.target, 5);
  assert.deepEqual(ps, original);
  for (const water of [false, true]) {
    const moved = structuredClone(ps);
    if (water) moved[4].x = moved[6].x;
    else moved[5].y = 141;
    const run = advance(new Run(moved));
    assert(run.rings.has(2) && run.actions.extinguished.has(6));
    assert.equal(run.actions.wet.has(6), water);
    assert(!machineHint(run));
    const replay = await reconstruct(
      moved,
      1,
      { width: 1000, height: 600 },
      [],
      240,
    );
    assert.deepEqual(replay!.r.actions.extinguished, run.actions.extinguished);
    moved[0].fixed = true;
    assert(
      advance(new Run(moved)).circuit.active[6],
      "the crate starts both solutions",
    );
  }
});
test("Rainbow mystery can interrupt red or blue independently and restore white without Reset", () => {
  const ps = copy(rainbowExperiment.index);
  const r = advance(new Run(ps), 36);
  const white = () =>
    r.actions.rays.some((ray) => ray.band === 3 && ray.target === 3);
  assert(white() && r.rings.has(4) && r.circuit.active[5]);
  assert.deepEqual(
    r.actions.rays.map((q) => q.band),
    [3, 0, 1, 2, 3],
  );
  for (const id of [6, 8]) {
    r.circuit.toggles.add(id);
    advance(r, 12);
    assert(!white() && !r.circuit.active[5]);
    assert.equal(machineHint(r)?.target, id);
    assert.match(machineHint(r)!.advice, id === 6 ? /red/ : /blue/);
    r.circuit.toggles.clear();
    advance(r, 12);
    assert(white() && r.circuit.active[5] && !machineHint(r));
  }
  ps[2].y += 90;
  assert(!advance(new Run(ps), 24).circuit.active[5]);
});
