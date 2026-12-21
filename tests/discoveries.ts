import test from "node:test";
import assert from "node:assert/strict";
import { discoveries, type Discovery } from "../src/discoveries.ts";
import { Run } from "../src/physics.ts";
import { part as p, type Part } from "../src/registry.ts";
import { read, commitLibrary, data } from "../src/storage.ts";
import { decode, encode } from "../src/share.ts";

import { discoveryHelp, discoveryStamp } from "../src/discovery-view.ts";
test("Discovery pages have distinct names, concise instructions and clear stamp messages", () => {
  assert.equal(
    new Set(discoveries.map((d) => d.title)).size,
    discoveries.length,
  );
  assert.equal(new Set(discoveries.map((d) => d.id)).size, discoveries.length);
  for (const page of discoveries) {
    for (const line of [page.goal, page.hint, page.why]) {
      assert.match(line, /[.?]$/);
      assert.doesNotMatch(line, /\b(?:centers?|colors?|colored|click)\b/i);
      for (const sentence of line.split(/[.?!] +/))
        assert(sentence.split(/\s+/).length <= 20, sentence);
    }
    const help = discoveryHelp(page);
    assert(help.includes(page.goal) && help.includes(page.hint));
    const saved = discoveryStamp(page, true);
    const failed = discoveryStamp(page, false);
    assert(saved.includes(page.why) && failed.includes(page.why));
    assert.match(saved, /Stamp earned/);
    assert.match(failed, /stamp didn’t save/);
    assert.doesNotMatch(failed, /Stamp earned/);
  }
});

function solves(goal: Discovery, ps: Part[], tap = -1) {
  const r = new Run(ps);
  for (let t = 0; t < 520; t++) {
    if (t === 90 && tap >= 0) r.circuit.toggles.add(tap);
    r.step();
    if (goal.solved(r, ps)) return true;
  }
  return false;
}
const solutions: Record<string, (ps: Part[]) => number | void> = {
  address: (ps) => {
    ps[1].route = 1;
  },
  readbox: (ps) => {
    ps[1].links = [{ type: "wire", to: 2 }];
  },
  turnbox: (ps) => {
    ps[1].reverse = true;
  },
  twobays: (ps) => {
    ps[1].route = 1;
  },
  relabel: (ps) => {
    ps[1].route = 1;
  },
  sortsix: (ps) => {
    ps[0].route = 2;
  },
  ordernow: (ps) => {
    ps[2].batchSize = 3;
  },
  stopline: (ps) => {
    ps[2].links!.push({ type: "wire", to: 0 });
  },
  airlift: (ps) => {
    ps[0].links = [{ type: "air", to: 1 }];
  },
  reserve: (ps) => {
    ps[0].initialAir = 100;
  },
  twins: (ps) => {
    ps[1].links!.push({ type: "air", to: 3 });
  },
  airlight: () => 1,
  exhale: () => 1,
  quickshot: (ps) => {
    ps[1].threshold = 25;
  },
  whistle: (ps) => {
    ps[1].links!.push({ type: "air", to: 2 });
  },
  ready: (ps) => {
    ps[2].links = [{ type: "wire", to: 3 }];
  },
  head: (ps) => {
    ps[0].y = 99;
  },
  wideface: (ps) => {
    ps[0].area = 2.5;
  },
  push: () => 5,
  hydro: (ps) => {
    ps[2].links = [{ type: "drive", to: 3 }];
  },
  rainlight: (ps) => {
    ps[3].x = 495;
  },
  watermark: (ps) => {
    ps[2].x = 493;
  },
  autofill: (ps) => {
    ps[0].autoFill = true;
  },
  lowwater: (ps) => {
    ps[2].reverse = true;
  },
  empty: () => 0,
  spill: (ps) => {
    ps[1].links = [{ type: "overflow", to: 2 }];
  },
  pour: (ps) => {
    ps[0].x = 450;
  },
  waterload: (ps) => {
    ps[4].x = 270;
  },
  hose: (ps) => {
    ps[0].links = [{ type: "hose", to: 1 }];
  },
  catch: (ps) => {
    ps[1].x = ps[0].x;
  },
  fork: (ps) => {
    ps[1].links!.push({ type: "hose", to: 3 });
  },
  signal: (ps) => {
    ps[2].links = [{ type: "wire", to: 1 }];
  },
  flame: (ps) => {
    ps[4].x = ps[6].x;
  },
  prism: () => 6,
  wood: (ps) => {
    ps[0].y = 70;
  },
  water: () => 5,
  lift: (ps) => {
    ps[8].spool = 20;
  },
};
for (const goal of discoveries)
  test("Discovery · " + goal.title, () => {
    const original = goal.start();
    assert(!solves(goal, original), "the starter must wait for a change");
    const ps = decode(
      encode({ title: goal.title, level: -1, parts: original }),
    ).parts;
    const tap = solutions[goal.id](ps);
    assert(solves(goal, ps, tap ?? -1));
    assert.deepEqual(goal.start(), original);
  });
test("Discovery stamps need the stated cause, even with alternative builds", () => {
  const [signal, flame, prism, , , lift] = discoveries;
  assert(!solves(signal, [p("marble", 200, 150), p("bell", 200, 450)]));
  const alt = signal.start();
  alt[0].links = [{ type: "wire", to: 1 }];
  assert(solves(signal, alt, 0));
  const ps = flame.start();
  ps[5].y = 120;
  assert(solves(flame, ps));
  assert(
    !solves(prism, [
      p("laser", 100, 200),
      { ...p("colorsensor", 500, 200), band: 3 },
    ]),
  );
  const single = lift.start().slice(0, 7);
  assert(!solves(lift, single));
});
test("Older profiles start with no stamps, and failed saves leave them untouched", () => {
  const saved = JSON.stringify({ stars: [3], version: 1 });
  const profile = read({ getItem: () => saved, setItem: () => {} });
  assert.deepEqual(profile.discoveries, []);
  assert.deepEqual(profile.stars, [3]);
  assert(
    !commitLibrary(
      { discoveries: ["water"] },
      {
        getItem: () => null,
        setItem: () => {
          throw new Error("full");
        },
      },
    ),
  );
  assert.deepEqual(data.discoveries, []);
});
