import test from "node:test";
import assert from "node:assert/strict";
import M from "matter-js";
import { part as p, defs, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { examples, wired } from "../src/levels.ts";
import { miloExperiment, quackRemix } from "../src/machines-examples.ts";
import { decode, encode } from "../src/share.ts";
import { displaced } from "../src/water.ts";
import { reconstruct } from "../src/timeline.ts";
function advance(r: Run, n: number) {
  while (n-- > 0) r.step();
  return r;
}
const near = (a: number, b: number, t = 0.001) =>
  assert(Math.abs(a - b) < t, a + " vs " + b);

test("Quack & Roll keeps time through impacts and wires, and moving the keys changes the music", async () => {
  const { readFile } = await import("node:fs/promises");
  const project = decode(
    await readFile(
      new URL(
        "../docs/machines/Quack-and-Roll.wonderworks.json",
        import.meta.url,
      ),
      "utf8",
    ),
  );
  const play = (parts: Part[]) => {
    const beats: string[] = [];
    const notes: string[] = [];
    const r = new Run(parts, 1, (sound) => {
      if (sound === "drum" || sound === "gong") beats.push(sound);
      if (sound.startsWith("note")) notes.push(sound);
    });
    advance(r, 720);
    return { beats, notes };
  };
  const saved = encode(project);
  const band = play(project.parts);
  assert(band.beats.filter((k) => k === "gong").length >= 3);
  assert(band.beats.indexOf("drum", band.beats.indexOf("gong")) > 0);
  assert(band.notes.length > 0);
  assert.equal(encode(project), saved);

  const high = decode(saved).parts;
  high.find((p) => p.kind === "keys")!.y = 65;
  const quiet = play(high);
  assert(quiet.beats.includes("gong"));
  assert.equal(quiet.notes.length, 0);

  const unplugged = decode(saved).parts;
  delete unplugged.find((p) => p.kind === "gong")!.links;
  const { beats } = play(unplugged);
  assert(beats.includes("gong"));
  assert(!beats.slice(beats.indexOf("gong")).includes("drum"));
});

test("Quack & Roll Remix plays a different key when the jet moves and rebounds flip the toggle", () => {
  const firstBar = (x: number, on = true) => {
    const { parts } = decode(encode({ ...quackRemix, level: -1 }));
    const jet = parts.findIndex((p) => p.kind === "fan");
    parts[jet].x = x;
    parts.find((p) => p.kind === "switch")!.reverse = on;
    const sounds: string[] = [];
    const r = new Run(parts, 1, (k) => {
      if (k.startsWith("note") || k === "gong") sounds.push(k);
    });
    advance(r, 155);
    assert(sounds.includes("gong"));
    assert.equal(r.circuit.active[jet], on);
    return { first: sounds[0], r, jet };
  };
  const { first, r, jet } = firstBar(330);
  assert.match(first, /^note/);
  assert.equal(firstBar(330, false).first, "gong");
  const moved = firstBar(390);
  assert.match(moved.first, /^note/);
  assert.notEqual(first, moved.first);
  for (let i = 0; i < 120 && r.circuit.active[jet]; i++) r.step();
  assert(!r.circuit.active[jet]);
});

function peaks(ball: string, pad: Part, height: number) {
  const floor = pad.y - pad.h / 2 - defs[ball].h / 2;
  const r = new Run([p(ball, pad.x, floor - height), pad]);
  const result: number[] = [];
  for (let i = 0; i < 3600; i++) {
    const b = r.bodies[0],
      vy = b.velocity.y;
    r.step();
    if (vy < 0 && b.velocity.y >= 0 && floor - b.position.y > 1)
      result.push(floor - b.position.y);
  }
  return { result, r };
}
test("Passive rebounds lose height and settle even after a short drop", () => {
  for (const k of [
    "steel",
    "tennis",
    "basket",
    "crate",
    "marble",
    "wood",
    "rubber",
    "bowl",
  ]) {
    const { result, r } = peaks(k, p("spring", 500, 490, 0, 960), 10);
    assert(
      result.every((h, i) => h < (result[i - 1] ?? 10)),
      k,
    );
    assert(r.bodies[0].speed < 0.01, k);
  }
  const { result, r } = peaks("tennis", p("spring", 500, 500), 240);
  assert(
    result.length >= 3 && result.every((h, i) => h < (result[i - 1] ?? 240)),
  );
  assert(r.bodies[0].speed < 0.001);
  assert(
    !peaks("tennis", { ...p("spring", 500, 500), bounce: 0 }, 100).result
      .length,
  );
});
test("WW1 keeps passive, powered and legacy launchers distinct", () => {
  const pad = p("spring", 500, 500),
    old = { ...pad };
  delete old.powered;
  for (const entry of [pad, old, { ...pad, powered: true }]) {
    const restored = decode(
      encode({ title: "test", level: -1, parts: [entry] }),
    ).parts[0];
    assert.deepEqual(restored, entry);
    const r = advance(new Run([p("tennis", 500, 454), restored]), 40);
    assert.equal(r.parts[0].y < 400, entry.powered !== false);
  }
});
test("Slack rope free-falls before arresting its load and a winch takes up slack", () => {
  for (const k of ["plank", "winch"]) {
    const a = p(k, 500, 100);
    a.links = [{ type: "rope", to: 1, length: 300 }];
    const r = advance(new Run([a, p("tennis", 500, 200)]), 40);
    near(
      r.parts[1].y,
      advance(new Run([p("tennis", 500, 200)]), 40).parts[0].y,
    );
    advance(r, 75);
    assert(r.parts[1].y <= (k === "winch" ? 290 : 401));
  }
});
test("Unpowered gears share momentum either way and incompatible loops stall", () => {
  const a = { ...p("gear", 400, 300), motion: { x: 0, y: 0, spin: 0.1 } },
    b = p("gear", 500, 300);
  for (const ps of [
    [a, b],
    [b, a],
  ]) {
    const r = advance(new Run(ps, 0), 10);
    near(r.bodies[ps.indexOf(a)].angularVelocity, 0.05);
    near(r.bodies[ps.indexOf(b)].angularVelocity, -0.05);
  }
  const jam = advance(new Run([a, b, p("gear", 450, 214)], 0), 10);
  for (const body of jam.bodies) near(body.angularVelocity, 0);
});
test("Blocked spinner stalls at the mounting point", () => {
  const r = new Run([p("plank", 500, 258), p("rotor", 500, 220)]);
  for (let i = 0; i < 360; i++) {
    r.step();
    near(r.parts[1].y, 220);
    assert(r.bodies[1].speed < 0.01);
  }
  assert(r.parts[1].a < 12 && r.parts[1].a > 1);
});
test("A glancing strike and a light tap spare glass", () => {
  const broken = (x: number, y: number, weight = 1) =>
    advance(
      new Run(
        [
          { ...p("tennis", 450, 272), weight, motion: { x, y, spin: 0 } },
          p("glass", 500, 300),
        ],
        0,
      ),
      4,
    ).gone.has(1);
  assert(!broken(8, 0.3));
  assert(!broken(0, 8, 0.1));
  assert(broken(0, 8));
});
test("Grip absorbs rebounds and rolling motion more than ice", () => {
  function distance(k: string) {
    const a = {
      ...p("tennis", 200, 380 - defs[k].h / 2),
      motion: { x: 3, y: 0, spin: 0.15 },
    };
    return advance(new Run([a, p(k, 500, 400, 0, 920)]), 180).parts[0].x;
  }
  assert(distance("ice") > distance("grip") + 40);
  assert(
    peaks("tennis", p("ice", 500, 400), 150).result[0] >
      peaks("tennis", p("grip", 500, 400), 150).result[0] + 15,
  );
});
test("Overlapping gravity cancellations and water do not double", () => {
  for (const k of ["pool", "float"]) {
    const a = p("steel", 500, 300),
      zone = p(k, 500, 300);
    const once = advance(new Run([a, zone]), 40),
      twice = advance(new Run([a, zone, zone]), 40);
    near(once.parts[0].y, twice.parts[0].y);
    if (k === "float") near(twice.parts[0].y, 300);
  }
  const planet = { ...p("planet", 350, 300), assist: false };
  near(
    advance(new Run([planet, p("steel", 500, 300), p("float", 500, 300)]), 20)
      .parts[1].y,
    300,
  );
});
test("Vehicle drive requires support and depends on grip", () => {
  for (const k of ["robot", "train", "car"]) {
    near(advance(new Run([p(k, 300, 100)]), 40).parts[0].x, 300);
    const x = (surface: string) =>
      advance(
        new Run([p(k, 300, 389 - defs[k].h / 2), p(surface, 500, 400, 0, 930)]),
        100,
      ).parts[0].x;
    assert(x("plank") > x("ice") + 15);
  }
});
test("Only touching the upper conveyor face moves cargo", () => {
  for (const k of ["crate", "steel"]) {
    const y = 381 - defs[k].h / 2;
    const x = (offset: number, g: number) =>
      advance(new Run([p(k, 500, y + offset), p("belt", 500, 400)], g), 30)
        .parts[0].x;
    near(x(-5, 0), 500);
    assert(x(0, 1) > 505);
  }
});
test("Magnetic pull fades and conserves pair momentum", () => {
  const force = (x: number) => {
    const r = advance(
      new Run(
        [{ ...p("north", 300, 300), fixed: false }, p("steel", x, 300)],
        0,
      ),
      1,
    );
    near(
      r.bodies.reduce((total, b) => total + b.mass * b.velocity.x, 0),
      0,
    );
    return r.bodies[0].velocity.x;
  };
  assert(force(400) > force(480) && force(480) > force(509));
  near(force(510), 0);
});
test("A tilted raft has off-centre displacement and a swamped bucket retains water", () => {
  const pool = p("pool", 500, 400, 0, 600, 400);
  const hit = displaced(p("raft", 500, 200, 20), pool);
  near(hit.wet, 0.5);
  assert(hit.point.x > 510);
  const r = new Run([p("bucket", 500, 350), pool]);
  const b = r.bodies[0],
    dry = b.mass;
  advance(r, 50);
  assert(b.mass > dry + 3);
  M.Body.setPosition(b, { x: 500, y: 100 });
  M.Body.setAngle(b, Math.PI);
  M.Body.setVelocity(b, { x: 0, y: 0 });
  advance(r, 30);
  near(b.mass, dry);
});
test("A wall shields a fan and confetti. Heavy cargo resists air", () => {
  function wind(weight: number, wall = false) {
    return advance(
      new Run(
        [
          p("fan", 500, 450),
          { ...p("tennis", 500, 300), weight },
          ...(wall ? [p("plank", 500, 375)] : []),
        ],
        0,
      ),
      15,
    ).parts[1].y;
  }
  near(wind(1, true), 300);
  assert(wind(1) < wind(4));
  const r = advance(
    new Run([p("tnt", 300, 300), p("wall", 365, 300), p("wood", 430, 300)], 0),
    5,
  );
  assert(r.gone.has(0));
  near(r.parts[2].x, 430);
});
test("Loads and solid stops constrain actuators and grabs", () => {
  for (const k of ["lift", "piston"]) {
    const r = advance(new Run([p(k, 500, 500), p("plank", 500, 410)]), 200);
    assert(r.parts[0].y >= 421 + defs[k].h / 2 - 0.1);
  }
  const r = advance(
    new Run([p("lift", 500, 500), p("counterweight", 500, 446)]),
    100,
  );
  assert(r.parts[0].y > 495);
  assert(
    !advance(new Run([p("claw", 500, 100), p("counterweight", 500, 240)]), 30)
      .machines.grips.size,
  );
});
test("An overloaded sticky pad releases a bonded load", () => {
  const r = advance(
    new Run([p("sticky", 500, 300), p("marble", 500, 230)]),
    70,
  );
  assert(r.bonds.size === 1);
  M.Body.applyForce(r.bodies[1], r.bodies[1].position, { x: 0, y: -0.05 });
  r.step();
  assert.equal(r.bonds.size, 0);
});
test("Plunger cap carries the load down, holds one signal, releases and replays", async () => {
  for (const k of ["tennis", "crate", "steel"]) {
    const ps = [
      wired(p("plunger", 500, 400), 2, 3),
      p(k, 500, 190),
      p("lamp", 700, 200),
      p("counter", 800, 300),
      wired(p("battery", 920, 100), 2),
    ];
    const r = new Run(ps);
    const raised = r.bodies[0].parts[3].position.y;
    advance(r, 180);
    assert(r.circuit.active[2]);
    assert.equal(r.circuit.count[3], 1);
    near(r.bodies[0].parts[3].position.y - raised, 20.5);
    near(r.parts[1].y, 381 - defs[k].h / 2, 1);
    const replay = await reconstruct(
      ps,
      1,
      { width: 1000, height: 600 },
      [],
      180,
    );
    assert.deepEqual(replay!.r.parts, r.parts);
    M.Body.setPosition(r.bodies[1], { x: 230, y: 150 });
    advance(r, 30);
    assert(!r.circuit.active[2]);
    near(r.bodies[0].parts[3].position.y, raised);
    assert.equal(ps[1].y, 190);
  }
});
test("The plunger ignores its housing, responds to a rotated cap and accepts a wire", () => {
  const hit = (angle: number, y: number) =>
    advance(
      new Run(
        [
          p("plunger", 500, 300, angle),
          { ...p("steel", 620, y), motion: { x: -6, y: 0, spin: 0 } },
        ],
        0,
      ),
      30,
    );
  assert(!hit(0, 320).circuit.active[0]);
  assert(hit(90, 300).circuit.active[0]);
  const wiredRun = advance(
    new Run([wired(p("battery", 300, 100), 1), p("plunger", 500, 300)]),
    60,
  );
  assert.equal(wiredRun.actions.visual.get(1), 1);
});

test("Every stable part key has exactly one interaction family", async () => {
  const { readFile } = await import("node:fs/promises");
  const guide = await readFile(
    new URL("../docs/interactions.md", import.meta.url),
    "utf8",
  );
  const keys = guide
    .split("## Registry coverage")[1]
    .split("## Rules shared")[0]
    .split("\n")
    .filter((line) => line.startsWith("| "))
    .slice(1)
    .flatMap((row) => row.split("|")[2].trim().split(/\s+/));
  assert.deepEqual(keys.sort(), Object.keys(defs).sort());
});

test("The discovery audit covers each part once", async () => {
  const { readFile } = await import("node:fs/promises");
  const audit = await readFile(
    new URL("../docs/interaction-audit.md", import.meta.url),
    "utf8",
  );
  assert.deepEqual(
    [...audit.matchAll(/\(`(\w+)`\) \|/g)].map((m) => m[1]).sort(),
    Object.keys(defs).sort(),
  );
});

test("Milo wakes before the yarn drops into view and only bats after contact", () => {
  const r = new Run(examples[miloExperiment.index].parts);
  advance(r, 60);
  assert(!r.circuit.active[0] && r.circuit.active[6]);
  advance(r, 50);
  assert(r.rings.has(2) && r.circuit.active[0] && r.circuit.active[1]);
  assert(!r.circuit.hits.has(0));
  assert(
    !r.circuit.active[6] && !r.actions.wet.has(6) && r.actions.visual.has(6),
  );
  advance(r, 130);
  assert(r.circuit.hits.has(0) && r.living.poses.get(0)?.lastBat);
  assert(r.parts[5].x > 440 && r.parts[5].y < 540);
  assert(!r.actions.visual.has(6));
});

test("Milo can wake with the candle still lit by redirecting or blocking the air", () => {
  const machine = examples[miloExperiment.index];
  for (const edit of ["move jet", "add wall"]) {
    const parts = structuredClone(machine.parts);
    if (edit === "move jet") parts.find((q) => q.kind === "fan")!.y = 170;
    else parts.push(p("wall", 715, 293));
    const r = advance(new Run(parts), 110);
    assert(r.rings.has(2) && r.circuit.active[0] && r.circuit.active[1], edit);
    assert(r.circuit.active[7], "The air jet still starts");
    advance(r, 130);
    assert(r.living.poses.get(0)?.lastBat, edit);
    assert(r.circuit.active[6] && !r.actions.extinguished.has(6), edit);
  }
});

test("Nearby beats wake a cat temporarily even when silent and held high", () => {
  for (const kind of ["bell", "drum", "chimes", "gong", "cymbal", "snare"]) {
    const r = advance(
      new Run([
        { ...p("cat", 300, 200), fixed: true },
        p(kind, 430, 200),
        wired({ ...p("switch", 650, 200), reverse: true }, 1),
        { ...p("cat", 820, 200), fixed: true },
        wired(p("battery", 650, 340), 2),
      ]),
      5,
    );
    assert(r.circuit.active[0] && !r.circuit.active[3], kind);
    advance(r, 190);
    assert(!r.circuit.active[0] && !r.circuit.hits.has(0), kind);
  }
  const r = advance(
    new Run([
      { ...p("cat", 300, 300), fixed: true },
      p("keys", 450, 300),
      p("marble", 450, 140),
    ]),
    15,
  );
  assert(!r.circuit.active[0]);
  advance(r, 90);
  assert(r.notes.has(1) && r.circuit.active[0]);
});

test("Milo ignores blocked and pinned yarn, and prefers a mouse", () => {
  const chase = (...items: Part[]) =>
    advance(new Run([p("cat", 300, 300), ...items]), 4).bodies[0].velocity.x;
  const yarn = p("yarn", 450, 300);
  assert(chase(yarn) > 0);
  assert.equal(chase({ ...yarn, fixed: true }), 0);
  assert.equal(chase(yarn, p("wall", 380, 300)), 0);
  assert(chase(yarn, p("mouse", 150, 300)) < 0);
});

test("Air must reach a burning wick, and Reset restores the candle", () => {
  const jet = p("fan", 300, 263, 90),
    candle = p("candle", 500, 300);
  const lit = (...parts: Part[]) =>
    advance(new Run([candle, ...parts]), 6).circuit.active[0];
  assert(!lit(jet));
  assert(lit({ ...jet, reverse: true }));
  assert(lit({ ...jet, y: 320 }));
  assert(lit({ ...jet, x: 220 }));
  assert(lit(jet, p("wall", 400, 260)));
  assert(lit(jet, wired(p("switch", 120, 120), 1)));
  assert(lit());
  const water = advance(new Run([candle, p("pool", 500, 260)]), 5);
  assert(water.actions.wet.has(0) && water.actions.visual.has(0));
});

test("Bot responds to poles, reverse and powered electromagnets", () => {
  const move = (m: Part, ...sources: Part[]) =>
    advance(new Run([p("robot", 300, 300), m, ...sources]), 10).bodies[0]
      .velocity.x;
  for (const kind of ["north", "south", "magnet"])
    assert(move(p(kind, 440, 300)) > 0);
  assert(move({ ...p("magnet", 440, 300), reverse: true }) < 0);
  assert.equal(move(p("magnet", 600, 300)), 0);
  const electro = p("electro", 440, 300);
  assert.equal(move(electro), 0);
  assert(move(electro, wired(p("battery", 600, 200), 1)) > 0);
});
