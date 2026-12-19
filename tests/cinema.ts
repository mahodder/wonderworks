import test from "node:test";
import { wired } from "../src/levels.ts";
import assert from "node:assert/strict";
import { Director, Screening } from "../src/cinema.ts";
import { Run } from "../src/physics.ts";
import { part as p } from "../src/registry.ts";
import { Recording } from "../src/replay.ts";
const board = { width: 1000, height: 600 };
test("Cinematic replay follows the recorded inputs without changing the paused machine", () => {
  const parts = [
    { ...p("switch", 70, 100), links: [{ type: "wire" as const, to: 1 }] },
    p("lamp", 850, 100),
    p("marble", 178, 133),
    p("plank", 200, 300, 12),
    wired(p("battery", 94, 460), 0),
  ];
  const original = structuredClone(parts),
    live = new Run(parts, 0.5),
    rec = new Recording();
  for (let t = 0; t < 280; t++) {
    if (t === 11 || t === 198) rec.input(live, 0, true);
    live.step();
  }
  const state = structuredClone(live.parts),
    events = structuredClone(rec.events);
  const movies = [
    new Screening(parts, 0.5, board, events, 280),
    new Screening(parts, 0.5, board, events, 280),
  ];
  for (const [i, m] of movies.entries()) {
    for (let n = 0; n < 1000 && !m.finished; n++) m.advance(i ? 17 : 30, !i);
    assert.equal(m.run.ticks, 280);
    assert.deepEqual(m.run.parts, state);
    assert.deepEqual(m.run.circuit.active, live.circuit.active);
  }
  assert.deepEqual(movies[0].director.shot, movies[1].director.shot);
  assert.deepEqual(parts, original);
  assert.deepEqual(live.parts, state);
  assert.deepEqual(events, rec.events);
});
test("Camera finds a moving ball and slows once for a strike, then returns to full speed", () => {
  const r = new Run([p("steel", 160, 52), p("beam", 160, 302)]),
    d = new Director(board);
  let slow = 0;
  for (let t = 0; t < 220; t++) {
    r.step();
    d.update(r);
    if (d.speed(r.ticks) < 1) slow++;
    if (t === 64) {
      assert(d.shot.x < 245);
      assert(d.shot.zoom > 1.2);
    }
  }
  assert(slow > 30 && slow <= 54);
  assert.equal(d.speed(220), 1);
});
test("A still board stays framed and a removed explosive can still become the highlight", () => {
  const r = new Run([p("dynamite", 755, 355)]),
    d = new Director(board);
  for (let i = 0; i < 100; i++) {
    r.step();
    d.update(r);
  }
  assert.deepEqual(d.center, d.shot);
  for (let i = 0; i < 50; i++) {
    r.step();
    d.update(r);
  }
  assert(r.gone.has(0));
  assert(d.shot.x > 600 && d.speed(r.ticks) < 1);
});
