import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part, type LinkType } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { decode, encode } from "../src/share.ts";
import { subset, unsupportedLink } from "../src/graph.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";
import { interactionMachines } from "../src/interaction-examples.ts";
import { previewLight } from "../src/beam-preview.ts";
import { Score } from "../src/challenges.ts";
import { discoveries } from "../src/discoveries.ts";
import { levels } from "../src/levels.ts";
import { custom, type Rules } from "../src/custom.ts";
import { machineHint } from "../src/machine-hints.ts";

function link(q: Part, type: LinkType, ...ids: number[]): Part {
  return { ...q, links: ids.map((to) => ({ type, to })) };
}
const wire = (q: Part, ...ids: number[]) => link(q, "wire", ...ids);
const advance = (r: Run, n: number) => {
  while (n--) r.step();
  return r;
};
const start = (ps: Part[], n = 240, g = 1) => advance(new Run(ps, g), n);
const portable = (parts: Part[]) =>
  decode(encode({ title: "Check", level: -1, parts })).parts;

for (const source of ["compressor", "pump", "fan"]) {
  const air = source === "compressor",
    wind = source === "fan";
  const supply = wind
    ? p("fan", 465, 420)
    : link(p(source, 225, 240), air ? "air" : "tube", 2);
  const motor = p(
    wind ? "windmill" : air ? "airmotor" : "watermotor",
    465,
    240,
  );
  test(
    source + " cannot recharge its only supply through one or two generators",
    () => {
      for (const split of [false, true]) {
        const ps = [
          wire({ ...p("battery", 115, 415), initialCharge: 30 }, 1),
          supply,
          link(motor, "drive", ...(split ? [3, 4] : [3])),
          wire(p("generator", 655, 240), 0),
        ];
        if (split) ps.push(wire(p("generator", 655, 430), 0));
        const r = start(portable(ps), 180);
        assert(r.power.amps[3] > 0);
        assert(r.power.charge[0] < 0.3);
        advance(r, 1020);
        assert(r.power.charge[0] < 0.01);
      }
    },
  );
  test(source + " keeps driving a generator when a second motor coasts", () => {
    const r = start([
      supply.kind === "fan" ? supply : link(supply, air ? "air" : "tube", 1),
      link(motor, "drive", 2),
      wire(p("generator", 660, 230), 3),
      p("lamp", 840, 250),
      wire(p("switch", 135, 460), 5),
      link({ ...p("motor", 245, 460), stopMode: "coast" }, "drive", 1),
      wire(p("battery", 74, 370), 4),
    ]);
    assert(!r.circuit.active[5] && r.power.amps[3] > 0);
  });
}
test("Independent overlapping bin pulses count once each, even after reordering", () => {
  for (const dy of [0, 30, 130]) {
    const ps = [
      p("parcel", 280, 90),
      p("parcel", 715, 90 + dy),
      wire(p("dispatch", 280, 510), 4),
      wire(p("dispatch", 715, 510), 4),
      wire({ ...p("batch", 500, 325), batchSize: 2 }, 5),
      p("bell", 500, 125),
    ];
    assert.equal(start(ps).circuit.count[4], 2);
    assert(start(subset(ps, [5, 4, 3, 2, 1, 0])).rings.has(0));
  }
});
const feed = { ...p("feeder", 500, 80), batchSize: 1 };
test("A feeder parcel can operate a plate and a sensor without becoming editable", () => {
  const ps = [feed, p("plate", 500, 500), p("sensor", 500, 550)];
  const r = start(ps);
  assert(r.circuit.active[1] && r.circuit.active[2]);
  assert.equal(r.parts.length, 3);
  assert.equal(r.bodies.length, 3);
  assert.equal(r.factory.loose.size, 1);
  assert.equal(new Run(ps).factory.loose.size, 0);
});
test("Pressure plates see current angles and expanding shapes", () => {
  for (const angle of [0, 90]) {
    const r = start([
      { ...p("plank", 500, 275, angle, 200, 20), fixed: false },
      p("plate", 500, 500),
    ]);
    assert(r.circuit.active[1]);
  }
  const r = start(
    [
      link(p("compressor", 150, 170), "air", 1),
      { ...p("inflatable", 500, 300), fixed: false },
      p("plate", 500, 377),
    ],
    1,
    0,
  );
  assert(!r.circuit.active[2]);
  assert(advance(r, 399).circuit.active[2]);
});
test("Loose cargo takes paint, sticks, travels, floats and can be captured", () => {
  const get = (k: string, more: Part[] = []) =>
    start([feed, p(k, 500, 300), ...more], 200);
  assert([...get("paint").factory.loose.values()][0].color);
  assert.equal(get("sticky").bonds.size, 1);
  for (const kind of ["portal", "wormhole"])
    assert(
      [...get(kind, [p(kind, 825, 340)]).factory.loose.keys()][0].position.x >
        780,
    );
  assert.equal(get("blackhole").factory.loose.size, 0);
  for (const kind of [
    "pool",
    "wind",
    "float",
    "gravity",
    "orbit",
    "vortex",
    "repel",
    "drag",
    "fan",
  ]) {
    const ps = [
      feed,
      kind === "fan" ? p("fan", 355, 250, 90) : p(kind, 470, 260, 0, 280, 225),
    ];
    const r = start(ps, 80),
      control = start([p("parcel", 500, 147), ps[1]], 80);
    const at = [...r.factory.loose.keys()][0].position;
    assert(
      Math.hypot(at.x - control.parts[0].x, at.y - control.parts[0].y) < 1,
      kind,
    );
  }
  const belt = start(
    [feed, p("claw", 685, 215, 0, 190, 40), p("belt", 410, 327, 0, 435, 38)],
    345,
  );
  assert.equal(belt.machines.grips.size, 1);
});

const page = (id: string) => discoveries.find((d) => d.id === id)!;
const stamped = (id: string, ps: Part[], n = 400) => {
  const d = page(id),
    r = new Run(ps);
  while (n--) {
    r.step();
    if (d.solved(r, ps)) return true;
  }
  return false;
};
test("Beam previews sample the door, pressure and water markers without editing the board", () => {
  const battery = wire(p("battery", 100, 480), 1);
  const door = [
    battery,
    wire({ ...p("switch", 300, 480), reverse: true }, 3),
    p("laser", 140, 260),
    p("gate", 460, 260, 90),
    p("receiver", 780, 260),
  ];
  for (const ps of [
    door,
    [...door.slice(0, 1), { ...door[1], reverse: false }, ...door.slice(2)],
    ...["pressureswitch", "levelsensor"].map((k) => [
      wire(p("battery", 125, 490), 2),
      wire(p(k, 450, 165), 2),
      p("laser", 160, 100),
      p("receiver", 830, 100),
      { ...p("tank", 450, 320), initialWater: 75 },
    ]),
  ]) {
    const before = structuredClone(ps),
      i = ps.findIndex((q) => q.kind === "receiver");
    const preview = previewLight(ps, 1000, 600)!;
    assert.equal(preview.circuit.active[i], ps === door);
    assert.equal(start(ps, 5).circuit.active[i], ps === door);
    assert.deepEqual(ps, before);
  }
});
test("A flame starting underwater is out before it can pop anything", () => {
  for (const kind of ["pool", "tank", "basin"]) {
    const ps = [
      { ...p(kind, 500, 300), initialWater: 100 },
      p("candle", 500, 300),
      { ...p("balloon", 506, 230), fixed: true },
    ];
    const r = start(portable(ps), 5);
    assert.equal(r.actions.extinguished.get(1), 1);
    assert(!r.gone.has(2));
  }
});
test("Swimmers and wet poses follow a turned pool", () => {
  for (const k of ["fish", "duck"]) {
    const wet = start(
      [p("pool", 500, 300, 90, 300, 100), p(k, 500, 402)],
      8,
      0,
    );
    const dry = start(
      [p("pool", 500, 300, 90, 300, 100), p(k, 602, 300)],
      8,
      0,
    );
    assert(wet.living.poses.get(1)?.wet && !dry.living.poses.get(1)?.wet);
    if (k === "fish")
      assert(wet.bodies[1].speed > 1 && dry.bodies[1].speed < 0.1);
  }
});
test("Only the source that rang the bell earns credit", () => {
  const bell = p("bell", 770, 330);
  assert(
    !stamped("readbox", [
      bell,
      wire(p("reader", 300, 310), 0),
      wire(p("battery", 170, 100), 0),
    ]),
  );
  assert(
    !stamped("ordernow", [
      wire({ ...p("timer", 160, 250), delay: 0.1 }, 1),
      wire(p("batch", 420, 250), 2),
      bell,
    ]),
  );
  assert(
    !stamped("ready", [
      link(p("compressor", 118, 282), "air", 1),
      wire(p("pressureswitch", 595, 282), 2),
      bell,
      wire(p("battery", 820, 420), 2),
    ]),
  );
  const low = start(
    [bell, wire({ ...p("pressureswitch", 310, 300), reverse: true }, 0)],
    10,
  );
  assert(low.rings.has(0) && !levels[98].win(low));
  const ps = page("airlight").start();
  ps[1].reverse = false;
  ps[2].links = [];
  ps.push(link(p("motor", 704, 501), "drive", 3));
  assert(!stamped("airlight", ps));
});
test("Stamps follow the same parcel, lift and vent across reordered designs", () => {
  assert(
    !stamped("relabel", [
      { ...feed, x: 225, batchSize: 3 },
      { ...p("stamper", 225, 277), route: 1 },
      { ...feed, x: 745, batchSize: 3, route: 1 },
      { ...p("dispatch", 745, 506), route: 1 },
    ]),
  );
  const ps = page("airlift").start();
  ps[0] = link(ps[0], "air", 1);
  assert(stamped("airlift", portable(subset(ps, [0, 2, 1]))));
  assert(
    !stamped("airlift", [
      ps[0],
      ps[1],
      { ...ps[2], x: 330, y: 145, fixed: true },
    ]),
  );
  const d = page("exhale"),
    q = d.start();
  for (const t of [55, 56]) {
    const r = start(q, t),
      above = r.air.pressure(1) > 0.4;
    assert.equal(above, t === 56);
    r.circuit.toggles.add(1);
    r.step();
    assert.equal(d.solved(r, q), above);
  }
});
test("Manual sorting cannot impersonate a scanner. Late boxes get a useful hint", () => {
  const l = levels[109],
    r = new Run([...l.setup, wire(p("reader", 155, 180), 1)]);
  for (let t = 0; t < 850; t++) {
    r.step();
    if (t % 120 === 95) {
      if (!r.circuit.toggles.delete(1)) r.circuit.toggles.add(1);
    }
    assert(!l.win(r));
  }
  assert.deepEqual(r.circuit.count.slice(2, 4), [3, 3]);
  const late = start([
    p("parcel", 500, 95),
    wire(p("reader", 500, 155), 2),
    p("diverter", 500, 300),
  ]);
  assert.match(machineHint(late)!.advice, /closer/);
  const wildcard = start([
    ...levels[101].setup,
    { ...p("dispatch", 500, 506), route: 2 },
  ]);
  assert.equal(wildcard.factory.labels[1], 1);
  assert(!levels[101].win(wildcard));
});
test("Original v1, imported and newly authored puzzles use the same visible events", () => {
  function check(
    goal: Rules["goal"],
    parts: Part[],
    ticks: number,
    expected: boolean,
  ) {
    const puzzle = { goal, stock: { crate: 1 }, par: 1, bonus: 10 };
    const design = { title: "Events", parts, puzzle, level: -1 };
    for (const doc of [
      design,
      decode(JSON.stringify({ version: 1, ...design })),
      decode(encode(design)),
    ]) {
      assert.deepEqual(doc.puzzle, puzzle);
      assert.equal(custom(doc).win(start(doc.parts, ticks)), expected, goal);
    }
  }
  check(
    "cat",
    [p("cat", 430, 530), wire(p("battery", 150, 150), 2), p("bell", 570, 495)],
    10,
    true,
  );
  check(
    "bucket",
    [{ ...p("bucket", 500, 500), fixed: true, initialWater: 100 }],
    10,
    true,
  );
  check(
    "bucket",
    [{ ...p("bucket", 500, 500), fixed: true }, p("pump", 500, 100)],
    90,
    false,
  );
  for (const k of ["balloon", "glass"] as const)
    check(
      k,
      [{ ...p(k, 500, 203), fixed: false }, p("blackhole", 500, 300)],
      160,
      false,
    );
  check("balloon", [p("balloon", 500, 280), p("laser", 100, 280)], 8, true);
  check("glass", [p("glass", 500, 510), p("bowl", 500, 60)], 180, true);
});
test("Sky high scores supported towers only, independent of nearby loose blocks", () => {
  function score(parts: Part[]) {
    const s = new Score(),
      r = new Run(parts);
    for (let i = 0; i < 520; i++) {
      r.step();
      s.step(0, r);
    }
    return s.best;
  }
  assert.equal(score([p("brick", 232, 500), p("brick", 760, 500)]), 0);
  assert.equal(
    score([
      p("crate", 210, 80),
      p("crate", 790, 80),
      p("platform", 210, 140),
      p("platform", 790, 140),
    ]),
    0,
  );
  const height = score([
    p("crate", 300, 80),
    p("crate", 300, 180),
    p("platform", 300, 280),
    p("brick", 750, 100),
    p("spring", 750, 490),
  ]);
  assert(height > 115 && height < 135);
});
test("An unsupported imported wire can be flagged without stripping a working machine", () => {
  const ps = portable([wire(feed, 1), p("bell", 750, 120)]);
  assert.equal(unsupportedLink(ps)?.from.kind, "feeder");
  assert(start(ps, 20).rings.has(1));
  assert(
    !unsupportedLink([wire(p("reader", 350, 155), 1), p("bell", 750, 120)]),
  );
});

test("Both early fill puzzles require water at the rim and remain solvable within the time bonus", () => {
  for (const title of ["Fill the bucket", "Through the grate"]) {
    const l = levels.find((l) => l.title === title)!;
    const r = new Run([...l.setup, p("pump", l.setup[0].x, 100)]);
    let partial = false;
    for (let i = 0; i < l.bonus * 120 && !l.win(r); i++) {
      r.step();
      const f = r.reservoirs.level(0)!;
      if (f > 0 && f < 1) {
        partial = true;
        assert(!l.win(r));
      }
    }
    assert(partial && l.win(r));
    assert.equal(r.reservoirs.level(0), 1);
  }
});

for (const kind of ["tank", "basin"]) {
  test(kind + " keeps every drop when two taps slow a drain", () => {
    const ps = portable([
      link(
        { ...p(kind, 200, 120), initialWater: 100, open: true, drainRate: 20 },
        "tube",
        1,
      ),
      link({ ...p("tap", 410, 255), strength: 0.5 }, "hose", 2),
      link({ ...p("tap", 605, 360), strength: 0.5 }, "tube", 3),
      p("drain", 805, 500),
    ]);
    const r = start(ps, 120),
      store = r.reservoirs.stores.get(0)!;
    assert.equal(store.released, 5);
    assert.equal(store.amount, store.size - 5);
    advance(r, 1200);
    assert.equal(r.reservoirs.drains.get(3), store.size);
    assert.equal(store.amount, 0);
    assert.equal(r.plumbing.streams.size, 0);
  });
}
test("Stored water waits at a newly closed tap, then follows its reserved T branch", () => {
  const ps = portable([
    link({ ...p("tank", 175, 100), initialWater: 100, open: true }, "tube", 1),
    link(p("junction", 485, 210), "hose", 2, 3),
    link({ ...p("tap", 340, 345), strength: 0.5 }, "hose", 4),
    link(p("tap", 700, 345), "hose", 5),
    p("drain", 220, 525),
    p("drain", 780, 525),
  ]);
  const r = start(ps, 48),
    store = r.reservoirs.stores.get(0)!;
  assert.equal(store.released, 4);
  r.circuit.toggles.add(2);
  r.circuit.toggles.add(3);
  advance(r, 300);
  assert.equal(store.released, 4);
  assert.equal(r.reservoirs.drains.get(4), 0);
  assert.equal(r.reservoirs.drains.get(5), 0);
  assert.equal([...r.plumbing.streams.values()].flat().length, 4);
  r.circuit.toggles.clear();
  advance(r, 840);
  const a = r.reservoirs.drains.get(4)!,
    b = r.reservoirs.drains.get(5)!;
  assert.equal(a + b, store.size);
  assert(a > 0 && Math.abs(2 * a - b) <= 1);
});

test("Steam stops at solid scenery, passes mesh and points the same way as the spout", () => {
  for (const mirror of [true, false]) {
    const x = mirror ? 460 : 540;
    const ps = [
      { ...p("teapot", 500, 465), mirror },
      wire(p("turbine", x, 259), 2),
      p("lamp", 810, 190),
    ];
    const blocked = start([...ps, p("platform", x, 350)], 150);
    assert(!blocked.circuit.active[2]);
    assert.equal(blocked.actions.steamBlocks.get(0), 3);
    assert.equal(machineHint(blocked)?.target, 3);
    const reach = blocked.actions.visual.get(0)!;
    assert(
      Math.abs(465 - 0.36 * 76 - reach - blocked.bodies[3].bounds.max.y) < 0.1,
    );
    for (const extra of [
      [],
      [p("mesh", x, 350)],
      [p("platform", x + 220, 350)],
    ]) {
      const r = start([...ps, ...extra], 150);
      assert(r.circuit.active[2]);
      assert(!r.actions.steamBlocks.size);
    }
  }
});
test("Portals skip unpowered exits and need a second open portal", () => {
  const ps = [
    p("marble", 350, 150),
    p("portal", 350, 270),
    p("portal", 610, 350),
    p("portal", 835, 340),
    wire(p("switch", 680, 100), 2),
    wire(p("battery", 780, 100), 4),
  ];
  assert.equal(start(portable(ps), 75).parts[0].x, 835);
  const enabled = new Run(ps);
  enabled.circuit.toggles.add(4);
  assert.equal(advance(enabled, 75).parts[0].x, 610);
  ps[4] = wire(ps[4], 2, 3);
  assert.equal(start(ps, 75).parts[0].x, 350);
});
for (const kind of ["speaker", "airwhistle"]) {
  test(kind + " wakes a nearby cat without scoring a physical hit", () => {
    const signal =
      kind === "speaker"
        ? wire(p("battery", 170, 190), 1)
        : link(p("compressor", 170, 190), "air", 1);
    for (const x of [570, 815]) {
      const ps = portable([p("cat", 430, 530), p(kind, x, 495), signal]);
      const r = start(ps, 25);
      assert.equal(r.living.awakened.has(0), x === 570);
      assert(!r.circuit.hits.has(0));
      assert.equal(
        custom({
          title: "Listen",
          level: -1,
          parts: ps,
          puzzle: { goal: "cat", stock: { crate: 1 }, par: 1, bonus: 3 },
        }).win(r),
        x === 570,
      );
    }
  });
}
for (const kind of ["laser", "flashlight"]) {
  test(
    "Reusable balloon can vent in a " +
      kind +
      " beam, then refill when switched off",
    () => {
      const ps = portable([
        link(p("compressor", 220, 435), "air", 1),
        { ...p("inflatable", 635, 290), heatVent: true },
        p(kind, 180, 290),
        wire(p("switch", 235, 110), 2),
        wire(p("battery", 460, 110), 3),
      ]);
      assert(ps[1].heatVent);
      const r = start(ps, 240);
      assert(r.air.pressure(1) > 0.95);
      r.circuit.toggles.add(3);
      advance(r, 150);
      assert.equal(r.air.pressure(1), 0);
      assert(!r.air.ventedAboveTarget.size && !r.gone.has(1));
      r.circuit.toggles.delete(3);
      advance(r, 260);
      assert(r.air.pressure(1) > 0.95);
      const blocked = start(
        [...ps.slice(0, 3), p("wall", 410, 290, 0, 35, 290)],
        240,
      );
      assert(blocked.air.pressure(1) > 0.95);
      delete ps[1].heatVent;
      const original = start(ps.slice(0, 3), 240);
      assert(original.air.pressure(1) > 0.95);
    },
  );
}
test("A growing balloon can reach a candle and cool down again", () => {
  const ps = portable([
    link(p("compressor", 250, 390), "air", 1),
    { ...p("inflatable", 535, 290), heatVent: true },
    p("candle", 535, 401),
  ]);
  const r = new Run(ps);
  let high = 0,
    low = 1,
    hot = false;
  for (let i = 0; i < 300; i++) {
    r.step();
    high = Math.max(high, r.air.pressure(1));
    if (!r.circuit.active[1]) hot = true;
    if (hot) low = Math.min(low, r.air.pressure(1));
  }
  assert(hot && high > 0.5 && low < high - 0.25);
  assert(!r.air.ventedAboveTarget.size);
  assert(
    !portable([{ ...p("balloon", 500, 200), heatVent: true }])[0].heatVent,
  );
});

test("Portable interaction examples reproduce the same state after seeking", async () => {
  for (const e of interactionMachines) {
    const ps = portable(e.parts);
    assert.deepEqual(ps, e.parts, e.title);
    assert(!unsupportedLink(ps), e.title);
    const rec = new Recording(),
      r = start(ps, 40);
    const control = ps.findIndex((p) =>
      ["switch", "tap", "airvalve"].includes(p.kind),
    );
    for (const delay of [78, 125]) {
      if (control >= 0) {
        rec.input(r, control, true);
        rec.input(r, control, false);
      }
      advance(r, delay);
    }
    const replay = await reconstruct(
      ps,
      1,
      { width: 1000, height: 600 },
      rec.events,
      r.ticks,
    );
    assert(replay);
    const state = (run: Run) => [
      run.circuit.active,
      run.circuit.count,
      run.reservoirs.stores,
      run.living.awakened,
      run.actions.steamBlocks,
      run.parts.map((q, i) => [q.x, q.y, run.air.pressure(i)]),
    ];
    assert.deepEqual(state(replay.r), state(r), e.title);
    assert.deepEqual(ps, e.parts, e.title);
  }
});
