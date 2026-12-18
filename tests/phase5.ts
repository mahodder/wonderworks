import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { History } from "../src/builder.ts";
import { anchor, transform, snapSocket } from "../src/sockets.ts";
import { dimensions } from "../src/board.ts";
import { decode, encode } from "../src/share.ts";
import { examples } from "../src/levels.ts";
function advance(r: Run, t = 120) {
  while (t-- > 0) r.step();
  return r;
}
test("large boards round trip with anchors and compound undo", () => {
  const q = p("beam", 1700, 900, 90, 200);
  assert.equal(anchor(q, 1).y, 1000);
  assert.equal(snapSocket(q, "rope", 1699, 949), 0.5);
  const ps = [
    {
      ...q,
      links: [
        { type: "coil" as const, to: 1, from: 0.5, damping: 0.1, length: 120 },
      ],
    },
    p("steel", 1500, 920),
  ];
  const d = decode(encode({ level: -1, title: "Large", scale: 2, parts: ps }));
  assert.deepEqual(d.parts, ps);
  const h = new History();
  h.resize(2);
  h.record("[]", ps);
  h.move(ps, false);
  h.move([], false);
  assert.equal(h.size, 1);
  h.move([], true);
  assert.equal(h.size, 2);
  assert(transform(ps, [0, 1], 0.75, 30, dimensions(false, 2)));
  assert.equal(ps[0].links![0].length, 90);
  const copy = structuredClone(ps);
  assert(!transform(ps, [0, 1], 4, 0, dimensions()));
  assert.deepEqual(ps, copy);
});
test("an end-mounted load hangs from the socket", () => {
  const r = advance(
    new Run([
      {
        ...p("beam", 430, 110, 0, 240),
        links: [{ type: "rope", to: 1, from: 1 }],
      },
      p("wood", 550, 305),
    ]),
    360,
  );
  assert(Math.abs(r.parts[1].x - 550) < 1);
  assert(Math.abs(r.parts[1].y - 305) < 1);
});
test("two pulley wheels transfer motion", () => {
  const r = advance(
    new Run([
      {
        ...p("pulley", 250, 80),
        links: [
          { type: "rope", to: 1 },
          { type: "rope", to: 2 },
        ],
      },
      { ...p("pulley", 750, 80), links: [{ type: "rope", to: 3 }] },
      p("steel", 250, 310),
      p("wood", 750, 310),
    ]),
  );
  assert(r.parts[2].y > r.parts[3].y + 30);
});
test("flexible rope hits scenery and scissors remove every segment", () => {
  const r = new Run([
    {
      ...p("beam", 200, 180),
      links: [{ type: "rope", to: 1, length: 635, flex: true }],
    },
    p("beam", 800, 180),
    p("platform", 500, 330),
    p("scissors", 200, 180),
  ]);
  advance(r, 180);
  const link = r.parts[0].links![0];
  const path = r.chains.points(link, r.parts);
  assert(path.length > 20);
  assert(path[Math.floor(path.length / 2)].y < 330);
  r.circuit.held.add(3);
  r.step();
  assert(!r.chains.links.size);
  assert(!r.chains.joints.size);
});
test("motor torque limits acceleration against flywheel inertia", () => {
  const speed = (torque: number) =>
    advance(
      new Run([
        { ...p("motor", 200, 200), torque, links: [{ type: "drive", to: 1 }] },
        p("flywheel", 500, 200),
      ]),
      10,
    ).bodies[1].angularVelocity;
  assert(speed(3) > speed(0.1) * 2);
});
test("glass fragments clear and water turns a generator", () => {
  const r = advance(new Run([p("glass", 500, 360), p("steel", 500, 80)]));
  assert(r.materials.shards.length > 0);
  advance(r, 600);
  assert.equal(r.materials.shards.length, 0);
  const mill = advance(
    new Run(examples.find((e) => e.title === "Millpond music")!.parts),
    300,
  );
  assert(mill.materials.wheelHits.has(1));
  assert(mill.rings.size > 0);
});
