import assert from "node:assert/strict";
import test from "node:test";
import { machineHint } from "../src/machine-hints.ts";
import {
  examples,
  liftingExperiment,
  miloExperiment,
  wired,
} from "../src/machines-examples.ts";
import { part as p, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { reconstruct } from "../src/timeline.ts";
import { encode, decode } from "../src/share.ts";

function advance(r: Run, ticks: number) {
  while (ticks-- > 0) r.step();
  return r;
}

test("Heavy lifting compares equal motors, points to the loaded winch and solves with the spool alone", () => {
  const machine = examples[liftingExperiment.index];
  const initial = structuredClone(machine.parts);
  assert.equal(machine.title, "Heavy lifting");
  const r = advance(new Run(machine.parts), 29);
  assert.equal(machineHint(r), undefined);
  advance(r, 400);
  assert.deepEqual([...r.rings], [4]);
  assert(r.circuit.active[5] && !r.circuit.active[12]);
  assert.equal(r.drums.get(1)?.status, "Upper limit");
  assert.equal(r.drums.get(8)?.status, "Overload");
  assert(Math.abs(r.parts[9].y - initial[9].y) < 1);
  const hint = machineHint(r)!;
  assert.equal(hint.target, 8);
  assert.match(hint.advice, /smaller spool/);
  const copy = decode(encode({ ...machine, level: -1 })).parts;
  copy[hint.target].spool = 20;
  const solved = advance(new Run(copy), 850);
  assert.deepEqual([...solved.rings], [4, 11]);
  assert(solved.circuit.active[5] && solved.circuit.active[12]);
  assert(Math.abs(solved.parts[9].y - solved.parts[2].y) < 1);
  assert.equal(machineHint(solved), undefined);
  assert.deepEqual(machine.parts, initial);
});

test("A free-build crane suggests a smaller spool only while powered and overloaded", () => {
  const ps = structuredClone(examples[24].parts);
  assert.equal(machineHint(advance(new Run(ps), 450)), undefined);
  ps[5].weight = 4;
  const r = advance(new Run(ps), 60);
  assert.equal(machineHint(r)?.target, 4);
  r.circuit.toggles.add(6);
  assert.equal(machineHint(advance(r, 10)), undefined);
  r.circuit.toggles.clear();
  assert(machineHint(advance(r, 10))?.spool);
  r.actions.ropes.clear();
  assert.equal(machineHint(advance(r, 10)), undefined);
  ps[4].spool = 10;
  ps[2].torque = 0.05;
  assert.match(machineHint(advance(new Run(ps), 60))!.advice, /lighter load/);
});

test("A jam points at the gear and vanishes with power. Opposed motors get a different hint", () => {
  const motor = p("motor", 300, 200);
  motor.links = [{ type: "drive", to: 1, belt: "open" }];
  const r = new Run([
    motor,
    p("gear", 389, 200),
    wired(p("switch", 100, 200), 0),
    wired(p("battery", 100, 320), 2),
  ]);
  r.circuit.toggles.add(2);
  advance(r, 60);
  assert.equal(machineHint(r)?.target, 1);
  assert.match(machineHint(r)!.advice, /gears/);
  r.circuit.toggles.clear();
  assert.equal(machineHint(advance(r, 3)), undefined);
  const opposed = advance(
    new Run([motor, { ...p("motor", 550, 200), reverse: true }]),
    60,
  );
  assert.match(machineHint(opposed)!.advice, /reversing one motor/);
  motor.reverse = true;
  assert.match(
    machineHint(advance(new Run([motor, p("ratchet", 600, 200)]), 60))!.title,
    /ratchet/,
  );
});

test("Pinned parts, locked motors and fixed rope ends need different fixes", () => {
  const motor = p("motor", 150, 110);
  motor.links = [{ type: "drive", to: 1 }];
  const first = (parts: Part[]) =>
    machineHint(advance(new Run([motor, ...parts]), 60))!;
  assert.match(
    first([{ ...p("gear", 370, 110), fixed: true }]).advice,
    /gold pin/,
  );
  const locked = first([
    { ...p("motor", 370, 110), stopMode: "lock" },
    wired(p("switch", 680, 120), 1),
    wired(p("battery", 680, 320), 2),
  ]);
  assert.equal(locked.target, 1);
  assert.match(locked.advice, /coast/);
  const blocked = first([
    { ...p("winch", 400, 110), links: [{ type: "rope", to: 2 }] },
    p("platform", 400, 330),
  ]);
  assert.match(blocked.advice, /crate/);
  assert(!blocked.spool);
});

test("Only a blocked, powered jet aimed at the lit wick suggests moving a windbreak", () => {
  const ps = [...examples[miloExperiment.index].parts, p("wall", 710, 300)];
  const r = advance(new Run(ps), 160);
  assert.equal(machineHint(r)?.target, ps.length - 1);
  const basket = advance(
    new Run([
      p("candle", 805, 330),
      p("fan", 620, 293, 90),
      p("bin", 710, 300),
    ]),
    120,
  );
  assert.equal(
    machineHint(basket)?.target,
    2,
    "Highlight the whole basket when the air hits its side",
  );
  assert.equal(machineHint(r, true), undefined);
  assert.equal(machineHint(advance(new Run(ps.slice(0, -1)), 160)), undefined);
  const moved = structuredClone(ps);
  moved[7].y -= 100;
  assert.equal(machineHint(advance(new Run(moved), 160)), undefined);
  const second = advance(new Run([...ps, p("fan", 940, 293, -90)]), 160);
  assert(second.actions.extinguished.has(6));
  assert.equal(machineHint(second), undefined);
});

test("Near misses need a downward rim crossing and survive replay. Catches and distant falls stay quiet", async () => {
  const drop = (x: number, y = 90) => [p("bin", 300, 410), p("marble", x, y)];
  const run = advance(new Run(drop(390)), 240);
  assert.equal(machineHint(run)?.target, 0);
  const replay = await reconstruct(
    drop(390),
    1,
    { width: 1000, height: 600 },
    [],
    240,
  );
  assert.deepEqual(machineHint(replay!.r), machineHint(run));
  run.caught.add(1);
  assert.equal(machineHint(run), undefined);
  for (const ps of [drop(300), drop(430), drop(390, 390)])
    assert.equal(machineHint(advance(new Run(ps), 240)), undefined);
});

test("Bulb hints distinguish missing wires and off toggles, leaving delayed lighting alone", () => {
  const bulb = p("lamp", 560, 300);
  const blown = new Run([
    wired(p("battery", 120, 300), 1),
    wired({ ...p("fuse", 300, 300), strength: 0.5 }, 2),
    bulb,
  ]);
  assert.match(machineHint(advance(blown, 130))!.advice, /resistor/);
  const r = advance(
    new Run([
      wired(p("switch", 200, 300), 1),
      bulb,
      wired(p("battery", 200, 130), 0),
    ]),
    119,
  );
  assert.equal(machineHint(r), undefined);
  r.step();
  assert.equal(machineHint(r)?.target, 0);
  r.circuit.toggles.add(0);
  assert.equal(machineHint(advance(r, 3)), undefined);
  assert.match(machineHint(advance(new Run([bulb]), 130))!.advice, /battery/);
  for (const kind of ["timer", "sensor", "battery"])
    assert.equal(
      machineHint(
        advance(
          new Run([
            wired({ ...p(kind, 200, 300), delay: 5 }, 1),
            bulb,
            ...(kind === "battery" ? [] : [wired(p("battery", 500, 130), 1)]),
          ]),
          130,
        ),
      ),
      undefined,
    );
});

test("Balloon feedback needs a live, taut rope with cargo too heavy for the lift", () => {
  const ps: Part[] = [p("balloon", 300, 150), p("crate", 300, 370)];
  ps[1].links = [{ type: "rope", to: 0 }];
  const r = advance(new Run(ps), 240);
  assert.equal(
    machineHint(r),
    undefined,
    "The balloon is still rising on a slack rope",
  );
  advance(r, 120);
  assert.equal(machineHint(r)?.target, 1);
  assert.match(machineHint(r)!.title, /balloon/);
  r.actions.ropes.clear();
  assert.equal(machineHint(r), undefined);
  assert.equal(machineHint(advance(new Run(ps, 0), 360)), undefined);
  ps[1].fixed = true;
  assert.equal(machineHint(advance(new Run(ps), 360)), undefined);
  ps[1].fixed = false;
  ps[1].links[0].length = 600;
  assert.equal(machineHint(advance(new Run(ps), 360)), undefined);
});
