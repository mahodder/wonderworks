import test from "node:test";
import assert from "node:assert/strict";
import { copySelection, deleteSelection, stampBlock } from "../src/editor.ts";
import { possible, subset } from "../src/graph.ts";
import { machineHint } from "../src/machine-hints.ts";
import {
  examples,
  patrolExperiment,
  signalExperiment,
  wired,
} from "../src/machines-examples.ts";
import { captureMotion } from "../src/motion.ts";
import { Run } from "../src/physics.ts";
import { starter } from "../src/program.ts";
import { part as p } from "../src/registry.ts";
import { Recording } from "../src/replay.ts";
import { decode, encode, portable } from "../src/share.ts";
import { reconstruct } from "../src/timeline.ts";

const size = { width: 1000, height: 600 };
const patrol = examples[patrolExperiment.index];
const band = examples[signalExperiment.index];
function advance(r: Run, ticks: number) {
  while (ticks-- > 0) r.step();
  return r;
}
function reach(r: Run, step: number) {
  for (let i = 0; i < 1200; i++) {
    r.step();
    if (r.circuit.count[0] === step) return r.ticks;
  }
  assert.fail("Never reached step " + step);
}

test("Patrol turns on the sensor, waits and returns. Moving the sensor changes the turn, editing Wait changes only the pause", async () => {
  const initial = structuredClone(patrol.parts);
  const sounds: string[] = [];
  const r = new Run(patrol.parts, 1, (k) => sounds.push(k));
  const right = reach(r, 2);
  assert(r.parts[1].x > 700 && r.circuit.active[5]);
  assert(!r.circuit.active[4] && sounds.includes("chimes"));
  assert.equal(reach(r, 3) - right, 96);
  advance(r, 190);
  assert(r.circuit.backwards.has(1) && r.parts[1].x < 650);
  const copy = (await reconstruct(initial, 1, size, [], r.ticks))!.r;
  assert.deepEqual(copy.circuit.programs, r.circuit.programs);
  assert.equal(copy.parts[1].x, r.parts[1].x);
  const left = reach(r, 4);
  assert(r.parts[1].x < 300 && r.circuit.active[4]);
  assert(!r.circuit.active[5] && sounds.includes("drum"));
  assert.equal(reach(r, 1) - left, 96);
  reach(r, 2);
  assert(r.parts[1].x > 700);
  assert.deepEqual(patrol.parts, initial);
  const edit = decode(encode({ ...patrol, level: -1 })).parts;
  edit[0].program!.steps[1].until = 3;
  const longer = new Run(edit);
  assert.equal(reach(longer, 2), right);
  assert.equal(reach(longer, 3) - right, 360);
  edit[3].x -= 160;
  assert(reach(new Run(edit), 2) < right - 100);
});

test("One-tap band plays exactly twice on a held button, rearms on release and can play three beats", async () => {
  const recording = new Recording();
  let beats = 0;
  const sound = (k: string) => {
    if (k === "drum") beats++;
  };
  const r = advance(new Run(band.parts, 1, sound), 250);
  assert.equal(machineHint(r)?.target, 1);
  assert.equal(beats, 0);
  recording.input(r, 1, true);
  advance(r, 400);
  assert.match(machineHint(r)!.advice, /Let go/);
  assert.equal(beats, 2);
  assert.equal(r.circuit.count[0], 1);
  assert(!r.circuit.active[2]);
  recording.input(r, 1, false);
  advance(r, 2);
  recording.input(r, 1, true);
  recording.input(r, 1, false);
  advance(r, 90);
  assert.equal(beats, 4);
  assert(r.circuit.active[2]);
  const restored = (await reconstruct(
    band.parts,
    1,
    size,
    recording.events,
    r.ticks,
  ))!.r;
  assert.deepEqual(restored.circuit.programs, r.circuit.programs);
  assert.deepEqual(restored.circuit.active, r.circuit.active);
  const ps = structuredClone(band.parts);
  ps[0].program!.steps.push(
    { action: "wait", until: 0.5 },
    { action: "go", until: 0.5 },
  );
  beats = 0;
  const remix = new Run(ps, 1, sound);
  remix.circuit.pulses.add(1);
  advance(remix, 300);
  assert.equal(beats, 3);
});

test("Until signal listens for a fresh edge on each wire, at most once per tick", () => {
  const board = wired(p("controller", 500, 250), 3);
  board.program = {
    loop: false,
    steps: [
      { action: "go", until: "signal" },
      { action: "back", until: "signal" },
      { action: "wait", until: "signal" },
    ],
  };
  const r = new Run([
    board,
    wired(p("button", 100, 100), 0),
    wired(p("button", 100, 400), 0),
    p("robot", 800, 400),
    wired(p("battery", 300, 510), 1, 2),
  ]);
  r.circuit.held.add(1);
  advance(r, 1);
  assert.equal(r.circuit.count[0], 1);
  advance(r, 30);
  assert.equal(r.circuit.count[0], 2);
  assert(r.circuit.backwards.has(3));
  r.circuit.held.add(2);
  advance(r, 2);
  assert.equal(r.circuit.count[0], 3);
  assert(r.circuit.backwards.has(3));
  advance(r, 1);
  assert(!r.circuit.active[3] && !r.circuit.backwards.has(3));
  r.circuit.held.clear();
  advance(r, 2);
  r.circuit.held.add(1);
  r.circuit.held.add(2);
  advance(r, 3);
  assert.equal(r.circuit.count[0], 0);
  const simultaneous = new Run(r.parts);
  simultaneous.circuit.held.add(1);
  simultaneous.circuit.held.add(2);
  advance(simultaneous, 5);
  assert.equal(simultaneous.circuit.count[0], 2);
});

test("Starter runs on Play. Each timed step delivers exact power ticks in either part order and a single run ends off", () => {
  const ps = [
    wired(p("controller", 200, 200), 1),
    p("lamp", 800, 200),
    wired(p("battery", 800, 440), 1),
  ];
  assert.deepEqual(ps[0].program, starter());
  assert(possible(ps[0], ps[1], "wire"));
  assert(possible(p("sensor", 10, 10), ps[0], "wire"));
  ps[0].program!.loop = false;
  for (const order of [
    [0, 1, 2],
    [1, 0, 2],
  ]) {
    const r = new Run(subset(ps, order));
    const [board, lamp] = order;
    for (let t = 0; t <= 700; t++) {
      r.step();
      assert.equal(
        r.circuit.active[lamp],
        (t > 0 && t <= 240) || (t > 336 && t <= 576),
      );
      assert.equal(r.circuit.backwards.has(lamp), t > 336 && t <= 576);
    }
    assert.equal(r.circuit.count[board], 0);
    assert(!r.circuit.active[board]);
  }
});

test("File, code, clipboard, stamps, deletion and paused copies keep the program and remap only internal wires", () => {
  const d = { ...patrol, level: -1 };
  for (const raw of [portable(d), encode(d)]) {
    const { parts } = decode(raw);
    assert.deepEqual(parts[0].program, d.parts[0].program);
    assert.deepEqual(parts[3].links, d.parts[3].links);
  }
  const r = advance(new Run(d.parts), 650);
  r.parts.forEach((part, i) => captureMotion(part, r.bodies[i]));
  const block = copySelection(r.parts, [1, 0, 2]);
  assert(block[0].motion);
  assert.equal(new Run(block).circuit.programs.get(1)?.index, 0);
  const placed = stampBlock(
    [p("crate", 30, 40)],
    block,
    size,
    true,
    undefined,
    1,
  )!.parts;
  assert.deepEqual(placed[3].links, [{ to: 2, type: "wire" }]);
  assert.deepEqual(placed[2].links, [{ to: 1, type: "wire" }]);
  assert.deepEqual(placed[2].program, d.parts[0].program);
  const kept = deleteSelection(placed, new Set([1])).parts;
  assert.deepEqual(kept[1].links, []);
  assert.deepEqual(kept[2].links, [{ to: 1, type: "wire" }]);
  kept[1].program!.steps[0].until = 2;
  assert.equal(block[1].program!.steps[0].until, "signal");
  assert.equal(d.parts[0].program!.steps[0].until, "signal");
});

test("A board without steps gets the starter only if the whole program is absent. Reject invalid rows and limits.", () => {
  const read = (program: unknown) =>
    decode(
      JSON.stringify({
        version: 1,
        parts: [{ ...p("controller", 300, 300), program }],
      }),
    ).parts[0].program;
  const row = { action: "go", until: 0.1 };
  assert.deepEqual(read(undefined), starter());
  assert.deepEqual(read({ steps: [{ ...row, extra: 1 }], loop: true }), {
    steps: [row],
    loop: true,
  });
  for (const bad of [
    null,
    {},
    { loop: "no", steps: [row] },
    ...[
      [],
      Array(9).fill(row),
      [null],
      [{}],
      [{ ...row, action: "jump" }],
      ...[0, 0.05, 1.11, 30.1, null, "1", "anything"].map((until) => [
        { ...row, until },
      ]),
    ].map((steps) => ({ loop: false, steps })),
  ])
    assert.throws(() => read(bad));
  assert.equal(
    read({ steps: Array(8).fill({ ...row, until: 30 }), loop: false })?.steps
      .length,
    8,
  );
});

test("Hints point at missing wiring and idle sensors, and stay quiet on a working patrol", () => {
  const ps = subset(patrol.parts, [0, 1, 8]);
  assert.match(
    machineHint(advance(new Run(ps), 31))!.advice,
    /button or sensor/,
  );
  assert.match(
    machineHint(advance(new Run(subset(ps, [0])), 31))!.advice,
    /wire/,
  );
  assert.equal(machineHint(advance(new Run(patrol.parts), 300)), undefined);
  const missed = structuredClone(patrol.parts);
  missed[3].a = 0;
  const hint = machineHint(advance(new Run(missed), 970))!;
  assert.equal(hint.target, 3);
  assert.match(hint.advice, /closer/);
});
