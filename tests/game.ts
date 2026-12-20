import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { levels, examples, wired } from "../src/levels.ts";
import {
  patrolExperiment,
  quackRemix,
  solarRecharge,
  windPower,
  signalExperiment,
} from "../src/machines-examples.ts";
import { part as p, defs, type Part } from "../src/registry.ts";
import { History } from "../src/builder.ts";
const air = (q: Part, ...ends: number[]): Part => ({
  ...q,
  links: ends.map((to) => ({ type: "air", to })),
});
const supply = (to = 0) => air(p("compressor", 137, 232), to);
const splitAir = () => [supply(3), air(p("airsplit", 363, 292), 0, 1)];
const stored = () => air({ ...p("airtank", 165, 246), initialAir: 100 }, 0);
const answers: Part[][] = [
  [p("plank", 300, 210, 35)],
  [p("belt", 390, 300, 20)],
  [{ ...p("spring", 270, 460, 25), powered: true }],
  [p("ice", 375, 170, 35)],
  [p("plank", 245, 210, 45), p("plank", 755, 210, -45)],
  [wired(p("battery", 240, 245), 0)],
  [p("plank", 260, 190, 35)],
  [wired(p("plate", 335, 410), 0), wired(p("battery", 760, 390), 0)],
  [
    wired(p("battery", 170, 100), 3, 0),
    wired(p("timer", 170, 380), 3),
    wired(p("and", 465, 240), 0),
  ],
  [wired(p("timer", 230, 240), 2), wired(p("counter", 450, 240), 0)],
  [p("pump", 750, 120)],
  [p("portal", 160, 190), p("portal", 820, 210)],
  [p("cheese", 920, 568)],
  [p("plank", 270, 210, 35)],
  [p("plank", 700, 210, -35)],
  [p("plank", 290, 210, 35)],
  [p("fan", 260, 540, 0, 150)],
  [p("plank", 290, 210, 35), p("plank", 710, 210, -35)],
  [p("scissors", 500, 485), wired(p("battery", 240, 420), 3)],
  [p("scissors", 500, 195), wired(p("timer", 250, 325), 3)],
  [
    p("scissors", 400, 205),
    p("scissors", 600, 205),
    wired(p("battery", 500, 430), 3, 4),
  ],
  [{ ...p("winch", 460, 65), links: [{ type: "rope", to: 0 }] }],
  [{ ...p("beam", 460, 65), links: [{ type: "coil", to: 0, length: 45 }] }],
  [p("plank", 260, 190, 35)],
  [p("cheese", 920, 568)],
  [p("pool", 500, 435)],
  [p("portal", 150, 240), p("portal", 815, 180)],
  [p("gravity", 380, 310, 0, 180, 400)],
  [p("teapot", 410, 410)],
  [p("pump", 420, 160)],
  [p("pump", 500, 120)],
  [p("wind", 280, 240)],
  [
    { ...p("turbine", 290, 300), links: [{ type: "drive", to: 3 }] },
    wired(p("generator", 500, 240), 0),
  ],
  [p("laser", 200, 240)],
  [wired(p("battery", 210, 240), 1)],
  [wired(p("battery", 180, 150), 2)],
  [wired(p("battery", 150, 240), 2)],
  [p("wall", 300, 240)],
  [wired(p("timer", 180, 240), 2)],
  [{ ...p("motor", 335, 285), links: [{ type: "drive", to: 0 }] }],
  [{ ...p("motor", 335, 285), links: [{ type: "drive", to: 0 }] }],
  [p("motor", 411, 300)],
  [{ ...p("motor", 335, 285), links: [{ type: "drive", to: 1 }] }],
  [p("golf", 500, 100)],
  [320, 500, 680].map((x) => p("marble", x, 120)),
  [p("laser", 200, 155), p("laser", 200, 445)],
  [p("pump", 280, 120), p("pump", 720, 120)],
  [p("portal", 150, 345), p("portal", 800, 380)],
  [p("teapot", 265, 440), p("wind", 695, 280)],
  [
    p("laser", 160, 120),
    p("laser", 160, 360),
    wired(p("battery", 155, 500), 4),
  ],
];
import { labAnswers } from "./lab-answers.ts";
const pipe = (q: Part, ...ids: number[]): Part => ({
  ...q,
  links: ids.map((to) => ({ type: "tube", to })),
});
answers.push(
  ...labAnswers,
  [pipe(p("pump", 150, 110), 0)],
  [pipe(p("pump", 150, 110), 0)],
  [pipe(p("funnel", 175, 210), 1)],
  [pipe(p("pump", 500, 70), 5), pipe(p("junction", 500, 170), 0, 1)],
  [pipe(p("funnel", 500, 155), 8), pipe(p("junction", 500, 255), 1, 2)],
  [p("pump", 410, 83)],
  [pipe(p("pump", 190, 90), 0)],
  [{ ...p("tank", 245, 250), links: [{ type: "overflow", to: 1 }] }],
  [p("pump", 270, 172)],
  [pipe(p("pump", 126, 88), 0)],
  [p("pump", 500, 92), wired(p("battery", 150, 310), 0)],
  [wired(p("levelsensor", 510, 285), 2)],
  [{ ...pipe(p("pump", 193, 105), 0), autoFill: true }],
  [wired(p("watercontact", 514, 365), 3), wired(p("battery", 164, 390), 6)],
  [
    { ...wired(p("levelsensor", 640, 333), 0), reverse: true },
    wired(p("battery", 100, 355), 0),
  ],
  [pipe(p("pump", 172, 91), 0)],
  [pipe(p("pump", 169, 124), 0)],
  [pipe(p("pump", 119, 100), 0)],
  [pipe({ ...p("pump", 160, 411), strength: 3 }, 0)],
  [
    pipe(p("pump", 133, 119), 4),
    { ...p("watermotor", 443, 304), links: [{ type: "drive", to: 0 }] },
  ],
  [supply()],
  [supply()],
  splitAir(),
  [stored()],
  [supply()],
  [supply()],
  [stored()],
  [supply()],
  [supply(2), wired(p("pressureswitch", 426, 278), 0)],
  splitAir(),
  [p("dispatch", 500, 506)],
  [{ ...p("dispatch", 500, 506), route: 1 }],
  [wired(p("reader", 500, 215), 1)],
  [p("diverter", 500, 300)],
  [p("dispatch", 306, 506), { ...p("dispatch", 694, 506), route: 1 }],
  [p("feeder", 500, 82)],
  [{ ...p("stamper", 500, 277), route: 1 }],
  [wired(p("dispatch", 500, 506), 3), wired(p("batch", 758, 318), 1)],
  [{ ...p("feeder", 500, 82), route: 2, batchSize: 6 }],
  [{ ...wired(p("reader", 500, 215), 1), route: 1 }],
);
levels.forEach((l, i) =>
  test(l.title, () => {
    const empty = new Run(l.setup),
      r = new Run([...l.setup, ...answers[i]]);
    for (let t = 0; t < 600; t++) {
      empty.step();
      assert(!l.win(empty));
    }
    for (const [j, q] of answers[i].entries()) {
      assert(
        l.stock[q.kind] >= answers[i].filter((a) => a.kind === q.kind).length,
      );
    }
    if (i === 71 || i === 76) r.circuit.toggles.add(0);
    for (let t = 0; t < l.bonus * 120 && !l.win(r); t++) r.step();
    assert(l.win(r));
    assert(answers[i].length <= l.par);
  }),
);
examples.forEach((e, index) =>
  test(e.title, () => {
    const original = structuredClone(e.parts);
    const beats: string[] = [];
    const r = new Run(e.parts, 1, (kind) => {
      if (kind === "drum" || kind === "chimes") beats.push(kind);
    });
    if (index === signalExperiment.index) r.circuit.pulses.add(1);
    for (let i = 0; i < 1500; i++) r.step();
    if (index === patrolExperiment.index)
      assert.deepEqual(beats, ["chimes", "drum"]);
    else if (index === signalExperiment.index)
      assert.deepEqual(beats, ["drum", "drum"]);
    else if (e === quackRemix) assert(beats.length >= 4);
    else if (e === solarRecharge) {
      assert.equal(r.power.charge[3], 0);
      assert(!r.circuit.active[5]);
      r.circuit.held.add(2);
      for (let t = 0; t < 120; t++) r.step();
      assert(r.power.charge[3] > 0 && r.circuit.active[5]);
    } else if (index === 35) assert(r.machines.buckets.size === 2);
    else if (index === 36) assert(r.actions.extinguished.has(4));
    else if (index === 37)
      assert(
        r.plumbing.sprayed.has(3) &&
          Math.abs(r.bodies[4].angularVelocity) > 0.001,
      );
    else if (index === 38) assert(r.parts[2].y < 300);
    else if (index === 39)
      assert(
        r.reservoirs.stores.get(3)!.tips >= 2 && r.machines.buckets.has(4),
      );
    else if (index === 40) assert(r.parts[3].y < 320);
    else if (index === 41)
      assert(
        r.reservoirs.drains.get(4)! > 0 && r.reservoirs.drains.get(5)! > 0,
      );
    else if (index === 42) assert(r.power.carriesCurrent(1, 2));
    else if (index === 43)
      assert(r.circuit.active[5] && r.circuit.active[6] && r.rings.has(7));
    else if (index === 44)
      assert((r.waterControls.starts.get(0) ?? 0) >= 2 && r.rings.has(5));
    else if (index === 45)
      assert(r.parts[4].y < 340 && r.reservoirs.stores.get(1)!.received > 40);
    else if (index === 46) assert(r.parts[4].y < 220);
    else if (index === 47) assert(r.parts[1].x > 600);
    else if (index === 48)
      assert(r.power.carriesCurrent(3, 4) && r.reservoirs.drains.get(5)! > 0);
    else if (index === 49)
      assert(
        r.reservoirs.level(0) === 0 &&
          r.hydraulics.cylinders.get(2)!.travel === 0 &&
          r.plumbing.delivered.size === 2,
      );
    else if (e.title === "Twin loading bays")
      assert(r.circuit.count[2] === 1 && r.circuit.count[3] === 1);
    else if (e.title === "Left or right") assert.equal(r.circuit.count[2], 1);
    else if (e.title === "Diamond express") assert.equal(r.circuit.count[4], 1);
    else if (e.title === "Six parcel sorter")
      assert.deepEqual(r.circuit.count.slice(3), [3, 3]);
    else if (e.title === "New labels") assert.equal(r.circuit.count[2], 3);
    else if (e.title === "Stop at three")
      assert(r.rings.size && r.circuit.count[0] === 3);
    else if (index === 50) assert(r.parts[3].y < 250);
    else if (index === 51) assert(r.air.pressure(0) < 0.1);
    else if (index === 52) assert(r.circuit.active[2] && r.circuit.active[3]);
    else if (index === 53) assert(r.power.carriesCurrent(3, 4));
    else if (index === 54)
      assert(r.circuit.active[2] && r.air.pressure(3) > 0.8);
    else if (index === 55) assert(r.air.shots.get(1)! > 10 && r.rings.has(2));
    else if (index === 57)
      assert(r.air.pressure(1) > 0.4 && r.air.pressure(1) < 0.8);
    else if (e.title === "Sips and gulps")
      assert(r.reservoirs.level(2) === 1 && r.reservoirs.level(5) === 1);
    else if (e.title === "Steam shield")
      assert(!r.circuit.active[2] && r.circuit.active[6]);
    else if (e.title === "Milo’s whistle")
      assert(r.living.awakened.has(3) && !r.circuit.hits.has(3));
    else if (e.title === "Portal detour")
      assert(r.caught.has(0) && r.parts[0].x > 800);
    else if (e.title === "Beam breather")
      assert(beats.length >= 5 && !r.gone.has(1));
    else if (e.title === "Parcel pickup") {
      assert(r.machines.grips.has(1) && r.bonds.size === 1);
      r.circuit.toggles.add(3);
      for (let i = 0; i < 240; i++) r.step();
      assert.equal(r.circuit.count[5], 1);
    } else if (e.title === "Raft riders")
      assert(
        r.parts[2].y < r.parts[1].y &&
          r.living.poses.get(3)?.wet &&
          r.parts[4].y < 400 &&
          r.parts[5].y > 540,
      );
    else if (e === windPower) {
      assert(r.circuit.active[2] && r.power.charge[4] === 0.15);
      r.circuit.held.add(3);
      for (let i = 0; i < 120; i++) r.step();
      assert(r.power.charge[4] > 0.15);
    } else assert(r.rings.size);
    assert.deepEqual(e.parts, original);
    if (e.title.startsWith("Domino"))
      assert(
        r.parts.filter((p) => p.kind === "domino" && p.a > 15).length >= 15,
      );
  }),
);
test("registry and undo", () => {
  const h = new History(),
    ps = Object.keys(defs).map((k) => p(k, 500, 300));
  assert(ps.length >= 25);
  for (const q of ps) {
    const r = new Run([q]);
    for (let i = 0; i < 160; i++) r.step();
    assert(Number.isFinite(r.parts[0].y));
  }
  h.record("[]", ps);
  assert.deepEqual(h.move(ps, false), []);
  assert.deepEqual(h.move([], true), ps);
});
test("portrait board keeps its floor", () => {
  const r = new Run([p("crate", 300, 710)], 1, undefined, {
    width: 600,
    height: 1000,
  });
  for (let i = 0; i < 360; i++) r.step();
  assert(Math.abs(r.parts[0].y - 968) < 1);
});
test("magnet only attracts steel", () => {
  const r = new Run(
    [p("magnet", 500, 300), p("steel", 340, 300), p("wood", 660, 300)],
    0,
  );
  for (let i = 0; i < 30; i++) r.step();
  assert(r.parts[1].x > 370);
  assert.equal(r.parts[2].x, 660);
});
test("air jet lifts and pivot holds", () => {
  const r = new Run([
    p("fan", 300, 500),
    p("marble", 300, 400),
    p("pivot", 600, 400),
    p("steel", 660, 200),
  ]);
  for (let i = 0; i < 120; i++) r.step();
  assert(r.parts[1].y < 350);
  assert(Math.abs(r.parts[2].y - 400) < 2);
  assert(Math.abs(r.parts[2].a) > 1);
});
test("balloon rises then pops without destroying its design", () => {
  const ps = [p("balloon", 300, 450)];
  const r = new Run(ps);
  for (let i = 0; i < 400; i++) r.step();
  assert(r.gone.has(0));
  assert.equal(ps[0].y, 450);
});
