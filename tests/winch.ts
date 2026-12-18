import test from "node:test";
import assert from "node:assert/strict";
import { part as p } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { examples, wired } from "../src/levels.ts";
import { possible, subset } from "../src/graph.ts";
import { rotationPreview } from "../src/drives.ts";
import { decode, encode, portable } from "../src/share.ts";
import { motionLayers } from "../src/motion-audio.ts";

function rig() {
  const motor = p("motor", 180, 100),
    drum = p("winch", 520, 100);
  motor.links = [{ type: "drive", to: 1, belt: "open" }];
  drum.links = [{ type: "rope", to: 2 }];
  drum.minRope = 100;
  drum.maxRope = 400;
  return [motor, drum, p("crate", 520, 400)];
}
function advance(r: Run, n: number) {
  for (let i = 0; i < n; i++) r.step();
  return r;
}
const length = (r: Run) => r.parts[1].links![0].length!;
test("Belt drives the drum of a fixed winch and respects both reversals", () => {
  const ps = rig(),
    [motor, winch] = ps;
  assert(possible(motor, winch, "drive"));
  assert(!possible(motor, p("wall", 300, 300), "drive"));
  assert(!rotationPreview(ps, 1)!.blocked);
  for (const reverse of [true, false])
    for (const belt of ["open", "crossed"] as const) {
      motor.reverse = reverse;
      motor.links![0].belt = belt;
      const r = advance(new Run(ps), 90);
      const up = reverse === (belt === "crossed");
      assert.equal(length(r) < 300, up);
      assert.equal(r.parts[2].y < 400, up);
      assert.equal(r.animation.get(1)!.travel > 0, up);
      assert.equal(r.parts[1].a, 0);
      assert.equal(winch.links![0].length, undefined);
    }
});
test("Spool size trades lift speed for capacity and gear reduction restores lift", () => {
  const ps = rig(),
    [motor, winch] = ps;
  winch.spool = 20;
  const small = advance(new Run(ps), 80);
  winch.spool = 60;
  const large = advance(new Run(ps), 80);
  assert(Math.abs((300 - length(large)) / (300 - length(small)) - 3) < 0.001);
  motor.torque = 0.2;
  const over = advance(new Run(ps), 40);
  assert.equal(length(over), 300);
  assert.equal(over.motors.states.get(0)?.label, "Overload");
  assert.equal(over.bodies[0].angularVelocity, 0);
  assert(motionLayers(over).has("motorLoop"));
  winch.spool = 20;
  assert(length(advance(new Run(ps), 40)) < 300);
  winch.spool = 60;
  winch.w = winch.h = 180;
  assert(length(advance(new Run(ps), 40)) < 300);
});
test("Slack pays no load cost, cut lines release an overload", () => {
  const ps = rig();
  ps[0].torque = 0.05;
  ps[1].links![0].length = 330;
  const r = advance(new Run(ps), 8);
  assert(length(r) < 330);
  assert(!r.motors.states.get(0)?.warning);
  advance(r, 110);
  assert.equal(r.drums.get(1)?.status, "Overload");
  r.actions.ropes.clear();
  advance(r, 8);
  assert(!r.motors.states.get(0)?.warning);
  assert(r.bodies[0].angularVelocity > 0);
});
test("Brake and lock hold a suspended load while coast allows gravity to unwind", () => {
  for (const stopMode of ["lock", "brake", "coast"] as const) {
    const ps = rig();
    ps[0].stopMode = stopMode;
    ps.push(wired(p("switch", 100, 300), 0));
    const r = new Run(ps);
    r.circuit.toggles.add(3);
    advance(r, 100);
    const before = length(r);
    r.circuit.toggles.clear();
    advance(r, 25);
    const stopped = length(r);
    if (stopMode === "lock") assert(Math.abs(before - stopped) < 1);
    advance(r, 130);
    if (stopMode === "coast") assert(length(r) > before + 20);
    else {
      assert.equal(length(r), stopped);
      assert(Math.abs(r.parts[2].y - 100 - stopped) < 1);
    }
  }
});
test("Crane automatically lifts, holds midair, rings, reverses and stops at both limits", () => {
  const ps = examples.find((e) => e.title === "Construction crane")!.parts;
  assert.equal(rotationPreview(ps, 2)?.direction, 1);
  assert.equal(rotationPreview(ps, 3)?.direction, -1);
  const r = advance(new Run(ps), 140);
  r.circuit.toggles.add(6);
  advance(r, 2);
  const rope = r.parts[4].links![0].length;
  advance(r, 28);
  assert.equal(r.parts[4].links![0].length, rope);
  const held = r.parts[5].y;
  advance(r, 80);
  assert(Math.abs(r.parts[5].y - held) < 1 && held > 300 && held < 490);
  r.circuit.toggles.delete(6);
  advance(r, 420);
  assert(r.rings.has(8));
  assert.equal(r.drums.get(4)?.status, "Upper limit");
  assert(!r.motors.states.get(2)?.warning);
  assert(Math.abs(r.parts[5].y - 259) < 1);
  r.circuit.toggles.add(0);
  advance(r, 500);
  assert.equal(r.drums.get(4)?.status, "Lower limit");
  assert(Math.abs(r.parts[5].y - 509) < 1);
});
test("Winch settings survive WW1, copies and reversed IDs, import bounds remain safe", () => {
  const ps = rig();
  ps[1].spool = 36;
  const design = {
    level: -1,
    portrait: false,
    title: "Lift",
    parts: subset(ps, [2, 1, 0]),
  };
  const imported = decode(encode(design));
  assert.deepEqual(imported, design);
  assert(advance(new Run(imported.parts), 60).parts[0].y < 400);
  Object.assign(design.parts[1], { spool: 999, minRope: 4000, maxRope: -1 });
  const { spool, minRope, maxRope } = decode(portable(design)).parts[1];
  assert.deepEqual([spool, minRope, maxRope], [60, 1, 3200]);
});
