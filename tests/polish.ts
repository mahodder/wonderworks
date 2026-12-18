import { test } from "node:test";
import assert from "node:assert/strict";
import M from "matter-js";
import { Run, dt } from "../src/physics.ts";
import { part as p } from "../src/registry.ts";
import { align, fitGroup } from "../src/placement.ts";
import { captureMotion } from "../src/motion.ts";
import { decode, encode } from "../src/share.ts";
import { dimensions } from "../src/board.ts";
import { wired } from "../src/levels.ts";
test("fast marble rebounds from thin rail within one logic tick", () => {
  const r = new Run([
    p("marble", 300, 150, 0, 12, 12),
    p("rail", 300, 180, 0, 200, 12),
    wired(p("timer", 125, 240), 3),
    p("lamp", 110, 445),
  ]);
  M.Body.setVelocity(r.bodies[0], { x: 0, y: 120 });
  r.step();
  assert(r.bodies[0].velocity.y < 0 && r.parts[0].y < 174);
  assert.equal(r.circuit.elapsed[2], 1);
  assert(Math.abs(r.engine.timing.timestamp - dt) < 1e-6);
});
test("adaptive solve preserves sideways drive and gravity", () => {
  const r = new Run([p("marble", 260, 300), p("crate", 450, 100)]);
  M.Body.setVelocity(r.bodies[0], { x: -99, y: 0 });
  M.Body.applyForce(r.bodies[1], r.bodies[1].position, {
    x: r.bodies[1].mass * 0.001,
    y: 0,
  });
  r.step();
  assert(Math.abs(r.bodies[1].velocity.x - r.bodies[1].velocity.y) < 0.001);
});
test("duck settles partially submerged without waterline chatter", () => {
  const r = new Run([p("duck", 300, 240), p("pool", 300, 400, 0, 300, 260)]);
  for (let i = 0; i < 960; i++) r.step();
  assert(Math.abs(r.parts[0].y - 260.82) < 0.3);
  assert(r.bodies[0].speed < 0.015);
});
test("zero gravity gives neither buoyancy nor pulley acceleration", () => {
  const r = new Run(
    [
      p("duck", 300, 400),
      p("pool", 300, 400),
      {
        ...p("pulley", 650, 130),
        links: [
          { type: "rope", to: 3 },
          { type: "rope", to: 4 },
        ],
      },
      p("steel", 600, 300),
      p("tennis", 700, 300),
    ],
    0,
  );
  for (let i = 0; i < 120; i++) r.step();
  assert.equal(r.parts[0].y, 400);
  assert.equal(r.parts[3].y, 300);
});
test("trampoline boosts only from its painted face", () => {
  const r = new Run([p("steel", 300, 300), p("spring", 300, 230)], 0);
  M.Body.setVelocity(r.bodies[0], { x: 0, y: -8 });
  for (let i = 0; i < 16; i++) r.step();
  assert(r.bodies[0].velocity.y > 0 && r.bodies[0].velocity.y < 9);
});
test("motion survives paused copy, share and replay without changing original", () => {
  const ps = [p("marble", 500, 100)];
  const r = new Run(ps);
  M.Body.setAngularVelocity(r.bodies[0], 0.04);
  for (let i = 0; i < 60; i++) r.step();
  captureMotion(r.parts[0], r.bodies[0]);
  const copy = decode(encode({ parts: r.parts, level: -1, title: "Rolling" }));
  const next = new Run(copy.parts);
  r.step();
  next.step();
  assert(Math.abs(next.parts[0].y - r.parts[0].y) < 1e-6);
  assert(Math.abs(next.parts[0].a - r.parts[0].a) < 1e-6);
  assert(!ps[0].motion);
});
test("magnetic edge joins override grid offsets and ignore own group", () => {
  const ps = [p("crate", 311, 387), p("crate", 310, 321)];
  const aligned = align(ps[1], 309, 321, ps, [1], 20, 1, dimensions());
  assert.equal(aligned.part.x, 311);
  assert.equal(aligned.part.y, 323);
  assert.equal(aligned.guideY, 355);
  assert.equal(
    align(ps[1], 309, 321, ps, [0, 1], 20, 1, dimensions()).part.y,
    320,
  );
  assert.equal(align(ps[1], 309, 321, ps, [], 0, 1, dimensions()).part.y, 321);
});
test("a wide component is centered and scaled to a portrait board", () => {
  const ps = [p("crate", 40, 100), p("crate", 960, 100)];
  fitGroup(ps, dimensions(true));
  assert(Math.abs(ps[0].x - ps[0].w / 2) < 1e-6);
  assert.equal(ps[1].y, 500);
  assert(Math.abs(ps[1].x + ps[1].w / 2 - 600) < 1e-6);
});
