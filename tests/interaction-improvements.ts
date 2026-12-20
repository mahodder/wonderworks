import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, type Part, type LinkType } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { decode, encode } from "../src/share.ts";
import { subset } from "../src/graph.ts";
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
