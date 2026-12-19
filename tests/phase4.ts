import { test } from "node:test";
import assert from "node:assert/strict";
import { Run } from "../src/physics.ts";
import { wired, examples, levels } from "../src/levels.ts";
import { part as p, defs } from "../src/registry.ts";
import { arrange, pattern, endSnap, ropePath } from "../src/precision.ts";
import { closeTo } from "../src/actions.ts";
import { custom } from "../src/custom.ts";
import { encode, decode } from "../src/share.ts";
import { reconstruct } from "../src/timeline.ts";
import { Recording } from "../src/replay.ts";
const board = { width: 1000, height: 600 };
test("pattern copies links, respects limits and can curve", () => {
  const parts = [wired(p("battery", 100, 150), 1), p("lamp", 100, 260)];
  const copies = pattern(parts, [0, 1], board, 20, 150, 0, 0);
  assert.equal(copies.length, 10);
  assert.equal(copies[2].links![0].to, 5);
  assert.notEqual(copies[2].group, copies[0].group);
  const arc = pattern(parts, [0], board, 5, 120, 0, 20);
  assert(arc[2].y > arc[1].y);
  assert(arrange(arc, "liney", board));
  assert(arc.every((q) => q.y === arc[0].y));
  assert(arrange(arc, "spreadx", board));
  assert(Math.abs(arc[2].x - arc[1].x - (arc[1].x - arc[0].x)) < 1e-5);
});
test("angled rail endpoints join and loose ropes cut at the displayed bend", () => {
  const q = p("rail", 100, 100, 30, 100);
  const snapped = endSnap(
    p("rail", 0, 0, -30, 100),
    189,
    99,
    [q],
    new Set(),
    12,
  )!;
  assert(Math.abs(snapped.x - 186.6025) < 0.01);
  const a = p("wood", 200, 200),
    b = p("wood", 500, 200),
    mid = ropePath(a, b, 440)[8];
  const tool = p("scissors", mid.x, mid.y);
  assert(!closeTo(tool, a, b));
  assert(closeTo(tool, a, b, 440));
  const link = { type: "rope" as const, to: 1, length: 440, tension: 0.35 };
  const ps = decode(
    encode({
      level: -1,
      title: "rope",
      parts: [{ ...a, links: [link] }, b, tool],
    }),
  ).parts;
  assert.deepEqual(ps[0].links![0], link);
  const r = new Run(ps);
  r.circuit.held.add(2);
  r.step();
  assert.equal(r.actions.ropes.size, 0);
});
test("timeline reproduces live input, collisions and remaining links", async () => {
  const ps = examples[7].parts,
    r = new Run(ps),
    rec = new Recording();
  for (let j = 0; j < 325; j++) {
    if (j === 5 || j === 15) rec.input(r, 9, j === 5);
    r.step();
  }
  const frame = await reconstruct(ps, 1, board, rec.events, 325);
  assert.deepEqual(frame!.r.parts, r.parts);
  assert.deepEqual(frame!.r.gone, r.gone);
  const earlier = await reconstruct(ps, 1, board, rec.events, 65);
  assert.equal(earlier!.r.actions.ropes.size, 1);
});
test("impact switch and timed musical pulse light lamps", () => {
  for (const k of ["switch", "drum", "button"]) {
    const r = new Run([
      wired(p(k, 500, 430), 1),
      p("lamp", 200, 100),
      p("marble", 500, 150),
      ...(k === "drum" ? [] : [wired(p("battery", 810, 430), 0)]),
    ]);
    let lit = false;
    for (let i = 0; i < 200; i++) {
      r.step();
      lit ||= r.circuit.active[1];
    }
    assert(lit, k);
  }
});
test("magnet polarity, zero gravity and mesh droplet filter", () => {
  for (const reverse of [true, false]) {
    const r = new Run(
      [
        p("magnet", 230, 250),
        { ...p("magnet", 390, 250), fixed: false, reverse },
      ],
      0,
    );
    r.step();
    assert.equal(r.parts[1].x < 390, reverse);
  }
  const r = new Run([
    p("float", 400, 300),
    p("wood", 400, 300),
    p("mesh", 200, 400),
    p("pump", 200, 100),
  ]);
  for (let i = 0; i < 90; i++) r.step();
  assert(Math.abs(r.parts[1].y - 300) < 1);
  assert(r.machines.drops.some((d) => d.position.y > 415));
});
test("custom puzzles have typed goals, bounded stock and portable v1 data", () => {
  const d = {
    level: -1,
    parts: [p("lamp", 600, 280)],
    title: "Puzzle",
    puzzle: { stock: { battery: 1 }, goal: "lamp" as const, bonus: 4, par: 1 },
  };
  const restored = decode(encode(d)),
    l = custom(restored);
  const r = new Run([...restored.parts, wired(p("battery", 300, 300), 0)]);
  assert(!l.win(r));
  r.step();
  r.step();
  assert(l.win(r));
  assert.throws(() =>
    decode(encode({ ...d, puzzle: { ...d.puzzle, stock: { missing: 1 } } })),
  );
  assert.equal(levels.length, 70);
  assert.equal(Object.keys(defs).length, 160);
});
test("physical chain bends and transmits weight without changing the saved link", () => {
  const d = {
    level: -1,
    title: "Chain",
    parts: [
      { ...p("beam", 250, 120), links: [{ type: "chain" as const, to: 1 }] },
      p("wood", 550, 120),
    ],
  };
  const r = new Run(decode(encode(d)).parts);
  for (let i = 0; i < 240; i++) r.step();
  const links = [...r.chains.links.values()][0];
  assert(links.length > 5);
  assert(links[5].position.y > 125);
  assert(Math.hypot(r.parts[1].x - 250, r.parts[1].y - 120) < 350);
  assert.equal(d.parts[1].y, 120);
});
