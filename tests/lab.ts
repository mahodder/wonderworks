import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part as p, type Part, defs, labParts } from "../src/registry.ts";
import { wired as w, levels, examples } from "../src/levels.ts";
import { possible } from "../src/graph.ts";
import { decode, encode } from "../src/share.ts";
import { previewLight } from "../src/beam-preview.ts";
import { labAnswers } from "./lab-answers.ts";
function run(ps: Part[], n = 1) {
  const r = new Run(ps);
  for (let t = 0; t < n; t++) r.step();
  return r;
}
test("Lab solutions only use available connectors, registered parts and portable properties", () => {
  for (const [i, answer] of labAnswers.entries()) {
    const l = levels[50 + i],
      ps = [...l.setup, ...answer];
    for (const q of answer)
      for (const link of q.links ?? [])
        assert(possible(q, ps[link.to], link.type), l.title);
  }
  const ps = [...labParts].map((k) => p(k, 500, 300));
  const parts = [
    ...ps,
    { ...p("laser", 100, 300), intensity: 2, beamWidth: 11 },
    { ...p("polarizer", 300, 300), polar: 78 },
    { ...p("splitter", 520, 340), split: 0.76 },
  ];
  const d = decode(encode({ title: "Lab", parts, level: -1 }));
  assert.equal(d.parts.length, 25);
  assert.deepEqual(
    [
      d.parts.at(-3)?.intensity,
      d.parts.at(-3)?.beamWidth,
      d.parts.at(-2)?.polar,
      d.parts.at(-1)?.split,
    ],
    [2, 11, 78, 0.76],
  );
  for (const q of d.parts) assert(defs[q.kind]);
});
test("Filter passes one component and blocks a disjoint colour", () => {
  const input = p("laser", 96, 200),
    ps = [
      input,
      { ...p("filter", 310, 200), band: 2 },
      p("receiver", 780, 200),
    ];
  assert.equal(run(ps).actions.rays[1].band, 2);
  input.band = 0;
  assert(!run(ps).circuit.active[2]);
});
test("Additive colours and a second prism keep only the primaries present", () => {
  for (const [a, b, mix] of [
    [0, 1, 4],
    [1, 2, 5],
    [0, 2, 6],
  ]) {
    const ps = [
      { ...p("laser", 80, 210), band: a },
      { ...p("laser", 80, 285), band: b },
      p("combiner", 350, 250),
      p("prism", 555, 250),
    ];
    assert.deepEqual(
      run(ps).actions.rays.map((q) => q.band),
      [a, b, mix, a, b],
    );
  }
});
test("A splitter divides energy and a threshold rejects the weaker arm", () => {
  const r = run([
    p("laser", 70, 155),
    { ...p("splitter", 300, 155), split: 0.2 },
    p("photocell", 300, 400),
    p("photocell", 720, 155),
  ]);
  assert(!r.circuit.active[2] && r.circuit.active[3]);
  assert(r.actions.rays[1].energy + r.actions.rays[2].energy <= 1);
});
test("Polarisation follows the cosine squared rule, including crossed axes", () => {
  for (const angle of [0, 45, 90]) {
    const r = run([
      p("laser", 90, 200),
      p("polarizer", 320, 200),
      { ...p("polarizer", 550, 200), polar: angle },
      p("solar", 810, 200),
    ]);
    const energy = r.actions.rays.find((q) => q.target === 3)?.energy ?? 0;
    assert(
      Math.abs(energy - 0.5 * Math.cos((angle * Math.PI) / 180) ** 2) < 0.001,
    );
  }
});
test("Glass and water restore direction with different parallel displacements", () => {
  const shifts = ["glassblock", "pool"].map((k) => {
    const rays = run([p("laser", 76, 300), p(k, 500, 300, 30, 120, 200)])
      .actions.rays;
    assert.equal(rays.length, 3);
    const [a, b] = rays[2].points;
    assert(Math.abs(a.y - b.y) < 0.001);
    return Math.abs(b.y - 300);
  });
  assert(shifts[0] > shifts[1] && shifts[1] > 0);
});
test("Curved mirrors turn an offset laser in opposite directions", () => {
  const reflected = ["concave", "convex"].map(
    (k) =>
      run([p("laser", 70, 220), p(k, 600, 250)]).actions.rays[1].points.at(-1)!
        .y,
  );
  assert(reflected[0] > 220 && reflected[1] < 220);
});
test("Preview follows a moved optic without acting on real toys", () => {
  const ps = [
    p("laser", 100, 200),
    p("mirror", 450, 200),
    p("balloon", 450, 410),
  ];
  const saved = structuredClone(ps);
  const preview = previewLight(ps, 1000, 600)!;
  assert(preview.gone.has(2));
  assert.deepEqual(ps, saved);
  ps[1].y += 160;
  assert(!previewLight(ps, 1000, 600)!.gone.has(2));
});
test("Storage discharges after the switch opens and the fuse stays blown until reset", () => {
  const ps = [
    w({ ...p("switch", 130, 320), reverse: true }, 1, 2),
    w(p("cell", 350, 320), 3),
    w({ ...p("fuse", 350, 450), strength: 0.5 }, 5),
    p("lamp", 750, 320),
    w(p("battery", 130, 160), 0),
    p("lamp", 750, 450),
  ];
  const r = run(ps, 90);
  assert(r.power.blown.has(2));
  r.circuit.toggles.add(0);
  for (let i = 0; i < 25; i++) r.step();
  assert(r.circuit.active[3]);
  for (let i = 0; i < 100; i++) r.step();
  assert(!r.circuit.active[3] && r.power.blown.has(2));
  assert(!new Run(ps).power.blown.size);
});
test("Meters report the reduced signal and a coil needs power", () => {
  const r = run(examples[22].parts, 20);
  assert.equal(r.power.volts[2], 20);
  assert.equal(r.power.amps[4], 1);
  const off = run([p("electro", 200, 300), p("steel", 350, 300)], 30);
  assert.equal(off.parts[1].x, 350);
});
test("Like poles repel, opposite poles attract and both pick up steel", () => {
  for (const pole of ["north", "south"]) {
    const drift = (kind: string) => {
      const r = new Run(
        [p(pole, 200, 300), { ...p(kind, 355, 300), fixed: false }],
        0,
      );
      for (let t = 0; t < 10; t++) r.step();
      return r.bodies[1].velocity.x;
    };
    assert(
      drift(pole) > 0 &&
        drift(pole === "north" ? "south" : "north") < 0 &&
        drift("steel") < 0,
    );
  }
});
test("Disconnected metal and mismatched fibre channels cannot conduct", () => {
  const ps = [
    w(p("battery", 90, 130), 1),
    p("copper", 260, 130),
    w(p("beam", 600, 130), 3),
    p("lamp", 825, 130),
  ];
  assert(!run(ps, 10).circuit.active[3]);
  const q = [
    p("laser", 120, 300),
    p("fibre", 325, 300),
    { ...p("fibre", 690, 150), channel: 3 },
    p("solar", 855, 150),
  ];
  assert(!run(q).circuit.active[3]);
  q[1].channel = 3;
  assert(run(q).circuit.active[3]);
});
