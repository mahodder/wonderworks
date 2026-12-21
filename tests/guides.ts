import test from "node:test";
import assert from "node:assert/strict";
import { defs } from "../src/registry.ts";
import { interactions } from "../src/examples.ts";
import { tips, moreTips } from "../src/guidance.ts";
test("Every registered part has instructions and two different illustrated interactions", () => {
  const keys = Object.keys(defs).sort();
  assert.deepEqual(Object.keys(interactions).sort(), keys);
  assert.deepEqual(Object.keys(tips).sort(), keys);
  for (const k of keys) {
    assert(tips[k].length > 20, k);
    assert.equal(interactions[k].length, 2);
    const partners = new Set([k]);
    for (const [other, example] of interactions[k]) {
      assert(Object.hasOwn(defs, other), other);
      assert(!partners.has(other), k);
      partners.add(other);
      assert(example.length > 25, example);
    }
  }
});

import { lessons, stage } from "../src/guide-scenes.ts";
import { Run } from "../src/physics.ts";
test("Guide experiments demonstrate both outcomes without changing their starting parts", () => {
  for (const l of lessons)
    for (const changed of [false, true]) {
      const parts = l.parts(changed);
      const run = new Run(parts, 1, undefined, stage);
      for (let i = 0; i < 360; i++) run.step();
      assert.deepEqual(parts, l.parts(changed));
      switch (l.keys[0]) {
        case "crate":
          assert(run.circuit.active[1]);
          assert.equal(run.circuit.active[2], !changed);
          break;
        case "pump":
          assert(
            changed
              ? (run.reservoirs.level(1) ?? 1) < 0.1
              : run.reservoirs.level(1) === 1,
          );
          break;
        case "laser":
          assert.deepEqual(
            run.actions.rays.map((ray) => ray.band),
            changed ? [2, 2] : [3, 0, 1, 2],
          );
          break;
        default:
          assert.fail(l.question);
      }
    }
});

import { onBoard, propose } from "../src/guide-board.ts";
import { part } from "../src/registry.ts";
test("Guide examples leave existing parts intact and carry working links onto both board shapes", () => {
  for (const board of [
    { width: 1000, height: 600 },
    { width: 600, height: 1000 },
  ])
    for (const l of lessons) {
      const existing = [part("marble", board.width / 2, board.height / 2)];
      const block = l.parts(false),
        ps = propose(existing, block, board)!;
      assert.deepEqual(existing, [ps[0]]);
      assert.equal(ps.length, 1 + block.length);
      assert(ps[1].group && ps.slice(1).every((p) => p.group === ps[1].group));
      for (const [i, p] of block.entries())
        for (const [j, link] of (p.links ?? []).entries())
          assert.equal(ps[i + 1].links![j].to, link.to + 1);
      assert.equal(
        propose(
          [
            part(
              "plank",
              board.width / 2,
              board.height / 2,
              0,
              board.width,
              board.height,
            ),
          ],
          block,
          board,
        ),
        undefined,
      );
    }
});
test("Board advice follows actual wires and suggests missing supplies", () => {
  const unpowered = onBoard(lessons[0].parts(true), 2);
  assert.equal(unpowered.next, "battery");
  assert.match(unpowered.description.join(" "), /Signal wire.*gold power/);
  assert.equal(
    onBoard(
      lessons[1]
        .parts(false)
        .slice(0, 1)
        .map(({ links, ...p }) => p),
      0,
    ).next,
    "tank",
  );
  assert.notEqual(onBoard(lessons[1].parts(false), 0).next, "tank");
});

import { possible } from "../src/graph.ts";
import { partners } from "../src/part-selection.ts";

test("Wiring examples use part names children can find and connections they can make", () => {
  const entries = Object.entries(defs);
  for (const k of Object.keys(defs)) {
    for (const [other, tip] of partners(k)) {
      if (other === "button" || other === "switch")
        assert.match(tip, /battery/i, k);
    }
    for (const text of [tips[k], ...partners(k).map(([, t]) => t)]) {
      for (const match of text.matchAll(/wire ([^.?!]+→[^.?!]+)/gi)) {
        const chain = match[1].split(" → ").map((name) => {
          const key = entries.find(([, d]) => d.name === name)?.[0];
          assert(key, name + " in " + text);
          return part(key, 0, 0);
        });
        for (let j = 1; j < chain.length; j++)
          assert(possible(chain[j - 1], chain[j], "wire"), text);
      }
    }
  }
});

test("Guide copy keeps short sentences and shared spelling across tips and experiments", () => {
  const copy = [
    ...Object.values(tips),
    ...Object.values(moreTips),
    ...Object.keys(defs).flatMap((k) => partners(k).map(([, text]) => text)),
    ...lessons.flatMap((l) => [l.question, ...l.steps]),
  ];
  for (const line of copy) {
    assert.doesNotMatch(line, /\b(?:centers?|colors?|colored|click)\b/i);
    for (const sentence of line.split(/[.?!] +/))
      assert(sentence.split(/\s+/).length <= 20, sentence);
  }
});
