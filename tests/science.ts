import test from "node:test";
import assert from "node:assert/strict";
import M from "matter-js";
import { Run } from "../src/physics.ts";
import { part as p, type Part } from "../src/registry.ts";
import { examples, wired } from "../src/levels.ts";
import { decode } from "../src/share.ts";
function simulate(parts: Part[], steps = 4) {
  const r = new Run(parts);
  for (let i = 0; i < steps; i++) r.step();
  return r;
}
test("Prism lights three matching targets, a wrong colour breaks the AND circuit", () => {
  const ps = structuredClone(examples[13].parts);
  const r = simulate(ps);
  assert.deepEqual(
    r.actions.rays.map((q) => q.band),
    [3, 0, 1, 2],
  );
  assert(r.rings.has(6));
  ps[3].band = 2;
  assert(!simulate(ps).rings.size);
});
test("Both splitter arms power solar panels through a mirror and focusing lens", () => {
  const ps = structuredClone(examples[14].parts);
  const r = simulate(ps);
  assert.deepEqual(
    r.actions.rays.map((q) => q.target),
    [1, 2, 3, 4, 5],
  );
  assert(r.circuit.active[8]);
  ps[4].reverse = true;
  const spread = simulate(ps);
  assert(!spread.circuit.active[5]);
  assert(!spread.circuit.active[8]);
  assert(spread.actions.rays[4].points.at(-1)!.y > 435);
});
test("Mirror loops stop within the optical budget", () => {
  const r = simulate([
    p("laser", 500, 300),
    p("mirror", 520, 300, 90),
    p("mirror", 480, 300, 90),
  ]);
  assert.equal(r.actions.rays.length, 48);
});
test("Switchable force field stops light and rebounds a falling ball", () => {
  const ps = [
    p("forcefield", 500, 300),
    p("marble", 460, 130),
    p("laser", 550, 95, 90),
    p("solar", 550, 467),
    wired(p("switch", 120, 100), 0),
    wired(p("battery", 250, 100), 4),
  ];
  const off = simulate(ps, 90);
  assert(off.parts[1].y > 300 && off.circuit.active[3]);
  ps[4].reverse = true;
  const on = simulate(ps, 90);
  assert(on.parts[1].y < 300 && !on.circuit.active[3]);
});
test("White holes respect channels, speed, direction and Reset", () => {
  const ps = [
    p("blackhole", 200, 300),
    p("marble", 200, 300),
    { ...p("whitehole", 720, 300, -90), channel: 2, strength: 2 },
  ];
  assert(simulate(ps).gone.has(1));
  ps[0].channel = 2;
  const r = simulate(ps, 1);
  assert(!r.gone.has(1));
  assert.equal(r.parts[1].x, 720);
  assert(Math.abs(r.bodies[1].velocity.y + 20) < 0.01);
  assert.equal(ps[1].x, 200);
});
test("Wormholes preserve motion and spin and skip other channels", () => {
  const ps = [
    p("marble", 200, 300),
    p("wormhole", 200, 300),
    { ...p("wormhole", 500, 300), channel: 2 },
    p("wormhole", 720, 300),
  ];
  const r = new Run(ps, 0);
  M.Body.setVelocity(r.bodies[0], { x: 9, y: 0 });
  M.Body.setAngularVelocity(r.bodies[0], 0.1);
  r.step();
  assert(
    r.parts[0].x > 720 &&
      r.bodies[0].velocity.x > 8.9 &&
      r.bodies[0].angularVelocity > 0.09,
  );
  r.step();
  assert(r.parts[0].x > 720);
});
test("Loose wormholes and white holes stay weightless", () => {
  const r = simulate(
    ["wormhole", "whitehole"].map((k, i) => ({
      ...p(k, 250 + i * 350, 200),
      fixed: false,
    })),
    300,
  );
  assert(r.parts.every((q) => Math.abs(q.y - 200) < 1));
});
test("Orbit start maintains a satellite for 20 seconds and can be disabled", () => {
  const ps = [p("planet", 500, 300), p("marble", 500, 120)];
  const r = new Run(ps);
  for (let i = 0; i < 2400; i++) {
    r.step();
    assert(
      Math.abs(Math.hypot(r.parts[1].x - 500, r.parts[1].y - 300) - 180) < 8,
    );
  }
  ps[0].assist = false;
  assert.equal(simulate(ps, 50).parts[1].x, 500);
});
test("Science settings round trip and invalid channel and band are ignored", () => {
  const parts = [
    { ...p("planet", 200, 300), assist: false },
    { ...p("laser", 300, 300), band: 3 },
    { ...p("wormhole", 400, 300), channel: 8 },
    { ...p("colorsensor", 500, 300), band: 7 },
    { ...p("blackhole", 600, 300), channel: 9 },
  ];
  const q = decode(JSON.stringify({ version: 1, title: "Space", parts })).parts;
  assert.deepEqual(
    [q[0].assist, q[1].band, q[2].channel, q[3].band, q[4].channel],
    [false, 3, 8, undefined, undefined],
  );
});
test("Split light still curves and is absorbed by a black hole", () => {
  const ps = [
    p("laser", 90, 180),
    p("splitter", 250, 180),
    { ...p("blackhole", 500, 300), strength: 2 },
    p("solar", 250, 450),
  ];
  const r = simulate(ps);
  assert(r.actions.rays[1].points.length > 5);
  assert(r.actions.rays[1].points.at(-1)!.y > 300);
  assert(r.circuit.active[3]);
  ps[2].y = 180;
  const direct = simulate(ps);
  assert(direct.holes.lit.has(2));
  assert.equal(direct.actions.rays[1].target, 2);
});
test("An inactive wormhole is bypassed in a channel loop", () => {
  const r = simulate([
    p("marble", 120, 200),
    p("wormhole", 120, 200),
    p("wormhole", 420, 300),
    p("wormhole", 790, 220),
    wired(p("switch", 200, 500), 2),
  ]);
  assert(Math.abs(r.parts[0].x - 790) < 1);
});

test("Rainbow wormholes lights three targets through two distinct jumps", () => {
  const r = simulate(examples[17].parts);
  assert(r.rings.has(10));
  assert(r.holes.lit.has(4));
  assert.deepEqual(
    r.actions.rays.map((q) => [q.band, q.target]),
    [
      [3, 1],
      [0, 2],
      [1, 7],
      [2, 8],
      [0, 4],
      [0, 6],
    ],
  );
});
for (const band of [0, 1, 2])
  for (const entrance of ["wormhole", "blackhole"]) {
    test("Prism band " + band + " emerges intact through " + entrance, () => {
      const angle = [0.065, 0.18, 0.295][band];
      const worm = entrance === "wormhole";
      const ps = [
        { ...p("laser", 75, 300), band: 3 },
        p("prism", 190, 300),
        p(entrance, 500, 300 + 310 * Math.tan(angle)),
        p(worm ? "wormhole" : "whitehole", 750, worm ? 130 : 300, -90),
        {
          ...p(
            "colorsensor",
            worm ? 923 : 750,
            worm ? 130 + 173 * Math.tan(angle) : 100,
          ),
          band,
        },
      ];
      const r = simulate(ps);
      assert(r.circuit.active[4]);
      const ray = r.actions.rays.find((q) => q.target === 4)!;
      assert.equal(ray.band, band);
      assert.deepEqual(ray.points[0], { x: 750, y: worm ? 130 : 300 });
      ps[4].band = (band + 1) % 3;
      assert(!simulate(ps).circuit.active[4]);
    });
  }
test("A switched wormhole skips inactive gates and ignores blockers across the jump", () => {
  const ps = [
    p("laser", 80, 200),
    p("wormhole", 250, 200),
    p("wormhole", 510, 150),
    p("wormhole", 750, 400),
    p("wall", 500, 300),
    p("receiver", 900, 400),
    wired(p("switch", 150, 500), 2),
  ];
  const r = simulate(ps);
  assert(r.circuit.active[5]);
  assert.deepEqual(
    r.actions.rays.map((q) => q.target),
    [1, 5],
  );
  ps[3].channel = 2;
  ps.push(p("receiver", 390, 200));
  const lone = simulate(ps);
  assert(lone.circuit.active[7] && !lone.circuit.active[5]);
  ps[3].channel = 1;
  ps.push(p("wall", 158, 200));
  assert(!simulate(ps).circuit.active[5]);
});
test("Only matching white holes emit light, respecting rotation and mirroring", () => {
  const ps = [
    p("laser", 75, 200),
    p("blackhole", 350, 200),
    { ...p("whitehole", 730, 240, 90), mirror: true, channel: 4 },
    p("receiver", 730, 68),
  ];
  const absorbed = simulate(ps);
  assert(absorbed.holes.lit.has(1) && !absorbed.circuit.active[3]);
  ps[1].channel = 4;
  assert(simulate(ps).circuit.active[3]);
});
test("Portal loops are bounded and a reflected ray can re-enter the exit", () => {
  const loop = simulate([
    p("laser", 320, 300),
    p("wormhole", 400, 300),
    p("wormhole", 260, 300),
  ]);
  assert(loop.actions.rays.length > 20 && loop.actions.rays.length <= 48);
  const bounced = simulate([
    p("laser", 90, 100),
    p("wormhole", 280, 100),
    p("wormhole", 560, 400),
    p("mirror", 810, 400, 90),
  ]);
  assert.deepEqual(
    bounced.actions.rays.map((q) => q.target),
    [1, 3, 2, undefined],
  );
});
