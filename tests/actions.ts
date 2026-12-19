import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { part as p, defs, type Part } from "../src/registry.ts";
import { Recording } from "../src/replay.ts";
import { reconstruct } from "../src/timeline.ts";
import { examples, wired } from "../src/levels.ts";
import { decode, encode } from "../src/share.ts";
function tick(r: Run, n: number) {
  while (n-- > 0) r.step();
}
function tap(r: Run, id = 0, rec = new Recording()) {
  rec.input(r, id, true);
  rec.input(r, id, false);
}
test("scissors cut only the crossing rope, including at high gravity", () => {
  const design = [
    p("scissors", 300, 325),
    ...[300, 510].map((x, i) => ({
      ...p("balloon", x, 200),
      links: [{ type: "rope" as const, to: 3 + i }],
    })),
    p("platform", 300, 450),
    p("platform", 510, 450),
  ];
  const r = new Run(design, 2);
  tick(r, 120);
  assert(Math.abs(r.parts[1].y - 200) < 1);
  tap(r);
  tick(r, 60);
  assert.equal(r.actions.ropes.size, 1);
  assert(r.parts[1].y < 160);
  assert(Math.abs(r.parts[2].y - 200) < 1);
  assert.equal(r.parts[1].links?.length, 0);
  assert.equal(new Run(design).actions.ropes.size, 2);
});
test("breakout releases in stages and resets both hatch and rope", () => {
  const ps = examples.find((e) => e.title === "Balloon breakout")!.parts,
    r = new Run(ps);
  tick(r, 220);
  assert.equal(r.bodies[0].parts.length, 5);
  assert(r.parts[1].y > 310);
  assert.equal(r.actions.ropes.size, 0);
  tick(r, 150);
  assert.equal(r.bodies[0].parts.length, 4);
  assert(r.rings.has(6));
  const reset = new Run(ps);
  assert.equal(reset.bodies[0].parts.length, 5);
  assert.equal(reset.actions.ropes.size, 1);
});
test("a short plunger press is replayable and launches the waiting rocket", () => {
  const ps = [
    wired(p("plunger", 100, 400), 1, 3),
    p("tnt", 300, 300),
    p("wood", 380, 300),
    p("rocket", 700, 470),
  ];
  const r = new Run(ps, 0),
    rec = new Recording();
  tick(r, 40);
  assert(!r.gone.size);
  assert.equal(r.parts[3].y, 470);
  tap(r, 0, rec);
  tick(r, 25);
  assert(r.gone.has(1));
  assert(r.parts[2].x > 450);
  assert(r.parts[3].y < 440);
  rec.replay();
  const replay = new Run(ps, 0);
  while (replay.ticks < r.ticks) {
    rec.step(replay);
    replay.step();
  }
  assert.deepEqual(replay.parts, r.parts);
  assert.deepEqual(replay.gone, r.gone);
});
test("timed confetti waits for power then remembers a pulse", () => {
  const r = new Run([
    wired(p("button", 100, 100), 1),
    { ...p("dynamite", 300, 300), delay: 0.2 },
    wired(p("battery", 100, 240), 0),
  ]);
  tick(r, 100);
  tap(r);
  tick(r, 25);
  assert(!r.gone.size);
  r.step();
  assert(r.gone.has(1));
});
for (const k of ["cannon", "popgun"]) {
  test(k + " releases one toy per press, rings a bell and cleans up", () => {
    const r = new Run([p(k, 200, 300), p("bell", 490, 290)], 0);
    new Recording().input(r, 0, true);
    tick(r, 45);
    assert.equal(r.actions.balls.length, 1);
    assert(r.rings.has(1));
    tick(r, 600);
    assert(!r.actions.balls.length);
  });
  test(k + " shots only bend in the clear path of a working air jet", () => {
    const jet = p("fan", 340, 450);
    const flight = (...parts: Part[]) => {
      const r = new Run([p(k, 110, 255), ...parts]);
      tap(r);
      tick(r, 60);
      return r.actions.balls[0].body.position;
    };
    const still = flight();
    const lifted = flight(jet);
    assert(lifted.y < still.y - 45);
    assert.equal(lifted.x, still.x);
    assert(flight({ ...jet, strength: 2 }).y < lifted.y - 40);
    assert(flight({ ...jet, reverse: true }).y > still.y + 45);
    assert.deepEqual(flight(jet, wired(p("switch", 80, 80), 1)), still);
    assert.deepEqual(flight(jet, p("platform", 340, 370, 0, 150, 15)), still);
    assert.deepEqual(flight({ ...jet, a: 180 }), still);
    assert.deepEqual(flight({ ...jet, y: 560 }), still);
    const wall = p("wall", 540, 418, 0, 24, 230);
    assert(flight(wall).x < 500);
    assert(flight(wall, jet).x > 600);
    assert(flight(wall, { ...jet, a: 15 }).x > lifted.x);
  });
}
test("switching on a jet after launch steers both shots and replays exactly", async () => {
  const ps = [
    p("cannon", 110, 255),
    p("popgun", 110, 145),
    p("fan", 340, 350),
    wired(p("switch", 65, 510), 2),
    wired(p("battery", 171, 510), 3),
  ];
  const r = new Run(ps);
  const rec = new Recording();
  tap(r, 0, rec);
  tap(r, 1, rec);
  tick(r, 12);
  assert(!r.circuit.active[2]);
  assert.equal(r.actions.balls.length, 2);
  tap(r, 3, rec);
  tick(r, 48);
  const positions = (run: Run) =>
    run.actions.balls.map(({ body }) => body.position);
  const [ball, cork] = positions(r);
  assert(ball.y < 310 && cork.y < 210);
  const replay = await reconstruct(
    ps,
    1,
    { width: 1000, height: 600 },
    rec.events,
    r.ticks,
  );
  assert(replay);
  assert.deepEqual(positions(replay.r), positions(r));
  tick(r, 600);
  assert.equal(r.actions.balls.length, 0);
});
test("glove extends, moves a ball and retracts", () => {
  const r = new Run([p("glove", 200, 300), p("wood", 305, 300)], 0);
  tap(r);
  tick(r, 16);
  assert(r.parts[1].x > 355);
  tick(r, 28);
  assert.equal(r.actions.strokes.size, 0);
});
test("laser respects obstacles, mirrors and open space", () => {
  const ps = [
    { ...p("laser", 800, 300), mirror: true },
    p("balloon", 350, 300),
    p("beam", 525, 300, 90),
  ];
  const blocked = new Run(ps);
  blocked.step();
  assert(!blocked.gone.size);
  const r = new Run(ps.slice(0, 2));
  r.step();
  assert(r.gone.has(1));
});
test("steam lifts, candle pops, and mixer spins about its pin", () => {
  const r = new Run([
    p("teapot", 150, 400),
    p("wood", 190, 300),
    p("candle", 450, 400),
    p("bubble", 450, 332),
    p("mixer", 700, 380),
  ]);
  tick(r, 40);
  assert(r.parts[1].y < 280);
  assert(r.gone.has(3));
  assert(Math.abs(r.parts[4].a) > 30);
  assert(Math.abs(r.parts[4].y - 380) < 1);
});
test("all action parts round-trip as v1 creations", () => {
  const parts = Object.keys(defs)
    .filter((k) => defs[k].group === "Action")
    .map((k) => p(k, 500, 300));
  assert.equal(parts.length, 13);
  assert.deepEqual(
    decode(encode({ title: "Fun", parts, level: -1 })).parts,
    parts,
  );
});
test("flipped hatch releases a load downward and stays open in a portable paused copy", () => {
  const ps = [{ ...p("cage", 500, 250), flip: true }, p("wood", 500, 250)];
  const r = new Run(ps);
  tick(r, 100);
  assert(r.parts[1].y < 325);
  tap(r);
  tick(r, 80);
  assert(r.parts[1].y > 400);
  const copy = decode(encode({ title: "Open", parts: r.parts, level: -1 }));
  assert.equal(new Run(copy.parts).bodies[0].parts.length, 4);
  assert.equal(new Run(ps).bodies[0].parts.length, 5);
});
