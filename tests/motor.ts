import test from "node:test";
import { wired } from "../src/levels.ts";
import assert from "node:assert/strict";
import { part as p, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { motionLayers } from "../src/motion-audio.ts";
import { encode, decode } from "../src/share.ts";
import { subset } from "../src/graph.ts";

function advance(r: Run, n: number) {
  for (let i = 0; i < n; i++) r.step();
  return r;
}
function switched(stopMode: Part["stopMode"]) {
  const motor = p("motor", 250, 200);
  motor.stopMode = stopMode;
  motor.links = [{ type: "drive", belt: "crossed", to: 1 }];
  const toggle = p("switch", 100, 200);
  toggle.links = [{ type: "wire", to: 0 }];
  const r = new Run([
    motor,
    p("flywheel", 560, 200),
    toggle,
    wired(p("battery", 98, 425), 2),
  ]);
  r.circuit.toggles.add(2);
  advance(r, 240);
  assert(r.bodies[1].angularVelocity < -0.02);
  r.circuit.toggles.clear();
  return r;
}
test("Coast removes motor torque without a brake pulse on the falling edge", () => {
  const r = switched("coast");
  const speed = r.bodies[0].angularVelocity;
  advance(r, 2);
  assert.equal(r.motors.states.get(0)?.label, "Coasting");
  assert(r.bodies[0].angularVelocity > speed * 0.999);
  advance(r, 120);
  assert(r.bodies[0].angularVelocity > speed * 0.9);
  assert(r.bodies[1].angularVelocity < 0);
  r.circuit.toggles.add(2);
  advance(r, 3);
  assert.equal(r.motors.states.get(0)?.label, "");
});
test("Brake and old motors decelerate under load, without reversing", () => {
  for (const mode of [undefined, "brake"] as const) {
    const r = switched(mode);
    advance(r, 6);
    assert.equal(r.motors.states.get(0)?.label, "Braking");
    assert(
      r.bodies[0].angularVelocity > 0 && r.bodies[0].angularVelocity < 0.044,
    );
    advance(r, 40);
    assert.equal(r.motors.states.get(0)?.label, "Braked");
    assert.equal(r.bodies[1].angularVelocity, 0);
    advance(r, 60);
    assert.equal(r.motors.states.get(0)?.label, "");
  }
});
test("Lock stops both shafts, resists external torque and releases on power", () => {
  const r = switched("lock");
  advance(r, 2);
  assert.equal(r.motors.states.get(0)?.label, "Locked");
  const angles = r.bodies.map((b) => b.angle);
  for (let i = 0; i < 30; i++) {
    r.bodies[1].torque = 0.01;
    r.step();
    assert.deepEqual(
      r.bodies.map((b) => b.angle),
      angles,
    );
    assert.equal(r.bodies[0].angularVelocity, 0);
  }
  assert(!motionLayers(r).has("motorLoop"));
  r.circuit.toggles.add(2);
  advance(r, 20);
  assert(r.bodies[0].angularVelocity > 0);
  assert.equal(r.motors.states.get(0)?.label, "");
});
test("A passive motor can freewheel or lock a powered partner", () => {
  for (const mode of ["lock", "coast"] as const) {
    const a = p("motor", 250, 200),
      b = p("motor", 550, 200),
      toggle = p("switch", 120, 100);
    a.links = [{ type: "drive", to: 1 }];
    b.stopMode = mode;
    toggle.links = [{ type: "wire", to: 1 }];
    const r = advance(
      new Run([a, b, toggle, wired(p("battery", 98, 425), 2)]),
      80,
    );
    assert.equal(r.motors.states.get(0)?.warning, mode === "lock");
    assert.equal(r.bodies[0].angularVelocity > 0, mode === "coast");
    assert.equal(r.motors.states.get(1)?.warning, false);
  }
});
test("A jam and a reverse ratchet warn immediately, with a low hum only while powered", () => {
  for (const kind of ["gear", "ratchet"]) {
    const m = p("motor", 300, 200),
      toggle = p("switch", 100, 200);
    toggle.links = [{ type: "wire", to: 0 }];
    m.links = [{ type: "drive", to: 1, belt: "open" }];
    m.reverse = true;
    const r = new Run([
      m,
      p(kind, kind === "gear" ? 389 : 600, 200),
      toggle,
      wired(p("battery", 98, 425), 2),
    ]);
    r.circuit.toggles.add(2);
    advance(r, 3);
    assert.equal(
      r.motors.states.get(0)?.label,
      kind === "gear" ? "Jammed" : "Ratchet",
    );
    assert.equal(r.bodies[0].angularVelocity, 0);
    assert.equal(motionLayers(r).get("motorLoop")?.pitch, 0.48);
    r.circuit.toggles.clear();
    advance(r, 2);
    assert(!r.motors.states.get(0)?.warning);
    assert(!motionLayers(r).has("motorLoop"));
  }
});
test("Opposed motors stall after a grace period, slow starts remain quiet", () => {
  const a = p("motor", 250, 200),
    b = p("motor", 550, 200);
  a.links = [{ type: "drive", to: 1 }];
  b.reverse = true;
  const r = advance(new Run([a, b]), 29);
  assert.equal(r.motors.states.get(0)?.warning, false);
  r.step();
  assert.equal(r.motors.states.get(0)?.label, "Stalled");
  a.torque = 0.05;
  const slow = advance(new Run([a, p("flywheel", 550, 200, 0, 200, 200)]), 50);
  assert(slow.bodies[0].angularVelocity > 0);
  assert.equal(slow.motors.states.get(0)?.warning, false);
});
test("Portable designs and copied motors retain only the chosen stop mode", () => {
  const motor = p("motor", 300, 200);
  motor.stopMode = "lock";
  const design = {
    level: -1,
    portrait: false,
    title: "Stop",
    parts: subset([motor], [0]),
  };
  advance(new Run(design.parts), 40);
  assert.deepEqual(decode(encode(design)).parts, [motor]);
  assert.equal(
    decode(
      JSON.stringify({
        ...design,
        version: 1,
        parts: [{ ...motor, stopMode: "unknown" }],
      }),
    ).parts[0].stopMode,
    undefined,
  );
});
