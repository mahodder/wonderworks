import { motionLayers } from "../src/motion-audio.ts";
import { musicStep, rooms } from "../src/score.ts";
import { environments } from "../src/animation.ts";
import { Recording } from "../src/replay.ts";

import test from "node:test";
import assert from "node:assert/strict";
import { synth, voice, voices, material } from "../src/timbres.ts";
import { defs, part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { examples } from "../src/levels.ts";

test("Offline voices are audible, finite and bounded with quiet endpoints", () => {
  const all = new Set([...voices, ...Object.keys(defs).map(voice)]);
  for (const k of all) {
    const a = synth(k);
    assert(
      a.every((x) => Number.isFinite(x) && Math.abs(x) <= 1),
      k,
    );
    assert(
      a.some((x) => Math.abs(x) > 0.2),
      k,
    );
    assert(Math.abs(a[0]) < 0.01 && Math.abs(a.at(-1)!) < 0.01, k);
  }
  assert.equal(
    new Set(
      ["marble", "beam", "wood", "rubber", "glass", "balloon", "bubble"].map(
        voice,
      ),
    ).size,
    7,
  );
});
test("Boardwalk rally triggers distinct instruments and replays wheel travel", () => {
  const ps = examples.find((e) => e.title === "Boardwalk rally")!.parts;
  const saved = structuredClone(ps);
  const sounds: string[] = [];
  const r = new Run(ps, 1, (k) => sounds.push(k)),
    copy = new Run(ps);
  for (let i = 0; i < 480; i++) {
    r.step();
    copy.step();
  }
  for (const k of ["bell", "chimes", "drum"]) assert(sounds.includes(k));
  for (const i of [0, 4, 8]) assert(r.distance[i] > 400);
  assert.deepEqual(r.distance, copy.distance);
  assert.deepEqual(ps, saved);
});
test("Mirroring the xylophone swaps the struck colour and pitch", () => {
  for (const mirror of [false, true]) {
    const sounds: string[] = [];
    const r = new Run(
      [{ ...part("keys", 400, 300), mirror }, part("marble", 340, 231)],
      1,
      (k) => sounds.push(k),
    );
    for (let i = 0; i < 38; i++) r.step();
    const expected = mirror ? 6 : 0;
    assert.equal(r.notes.get(0)?.note, expected);
    assert(sounds.includes("note" + expected));
  }
});

test("All workshop arrangements have voiced parts, distinct beds and livelier playback", () => {
  assert.equal(rooms.length, environments.length);
  assert.equal(new Set(rooms.map((r) => r[0])).size, 10);
  rooms.forEach((room, scene) => {
    for (const key of [room[0], room[2], room[3], room[4]])
      assert.equal(voice(key), key);
    const times = [false, true].map((running) => {
      let time = 0;
      for (let i = 0; i < 384; i++)
        time += musicStep(i, scene, running, time, (key, v, p, t, x) => {
          assert.equal(voice(key), key);
          assert(v > 0 && p > 0 && Number.isFinite(t) && Math.abs(x) <= 1);
        });
      return time;
    });
    assert(times[0] > times[1] && times[1] > 90);
  });
});
test("Action cues follow the firing position, with no firing on placement or collision", () => {
  for (const k of ["cannon", "glove", "popgun", "rocket", "laser"]) {
    const events: [string, number | undefined][] = [];
    const r = new Run([part(k, 220, 250)], 0, (key, _, x) =>
      events.push([key, x]),
    );
    assert.notEqual(material(k), k);
    assert.equal(events.length, 0);
    if (!["laser", "rocket"].includes(k)) new Recording().input(r, 0, true);
    for (let i = 0; i < 6; i++) r.step();
    assert.deepEqual(
      events.filter((e) => e[0] === k),
      [[k, 220]],
    );
  }
});
test("Dynamite hisses only while armed and explodes once", () => {
  const events: string[] = [];
  const r = new Run([{ ...part("dynamite", 250, 250), delay: 0.2 }], 0, (k) =>
    events.push(k),
  );
  r.step();
  assert(motionLayers(r).has("fuseLoop"));
  for (let i = 0; i < 32; i++) r.step();
  assert(!motionLayers(r).has("fuseLoop"));
  assert.deepEqual(events, ["blast"]);
});
test("Motion layers follow live mechanisms and ignore removed parts", () => {
  for (const k of ["laser", "rocket", "blackhole", "fan", "belt"]) {
    const r = new Run([part(k, 250, 300)]);
    for (let i = 0; i < 16; i++) r.step();
    assert(motionLayers(r).has(k + "Loop"), k);
    r.gone.add(0);
    assert.equal(motionLayers(r).size, 0);
  }
});
test("The rally has three separate moving sources and contact materials have variations", () => {
  const r = new Run(examples.find((e) => e.title === "Boardwalk rally")!.parts);
  const keys = new Set<string>();
  for (let i = 0; i < 360; i++) {
    r.step();
    for (const k of motionLayers(r).keys()) keys.add(k);
  }
  for (const k of ["trainLoop", "skateLoop", "carLoop"]) assert(keys.has(k));
  for (const k of [
    "wood",
    "metal",
    "clink",
    "clack",
    "bounce",
    "stone",
    "thud",
  ])
    assert.notDeepEqual(synth(k, 0), synth(k, 2), k);
});

import { ChainPhrase, Variations, roomAnswers } from "../src/accents.ts";
test("Every sound variant is finite, bounded and quiet at its edges", () => {
  for (const k of voices)
    for (let i = 1; i < 5; i++) {
      const a = synth(k, i);
      assert(
        a.length > 0 && a.every((x) => Number.isFinite(x) && Math.abs(x) <= 1),
        k,
      );
      assert(Math.abs(a[0]) < 0.01 && Math.abs(a.at(-1)!) < 0.01, k);
    }
  const v = new Variations();
  assert.equal(
    new Set(Array.from({ length: 5 }, () => v.next("steel").variant)).size,
    5,
  );
  assert.equal(roomAnswers.length, rooms.length);
  for (const [key] of roomAnswers) assert.equal(voice(key), key);
});
test("A short travelling sequence earns one musical answer, with a rest between phrases", () => {
  const c = new ChainPhrase();
  assert.equal(c.note(0, 10), undefined);
  assert.equal(c.note(0.01, 300), undefined);
  assert.equal(c.note(0.18, 10), undefined);
  assert.equal(c.note(0.34, 100), undefined);
  assert.deepEqual(c.note(0.58, 220), [0, 4, 7, 12]);
  for (const t of [0.68, 0.82, 1, 1.2])
    assert.equal(c.note(t, t * 800), undefined);
});
test("Winding, load and gear sounds follow real shafts and fade when removed", () => {
  const ps = [
    part("motor", 120, 90),
    part("winch", 470, 90),
    part("crate", 470, 380),
    part("gear", 209, 90),
  ];
  ps[0].links = [{ type: "drive", to: 1, belt: "open" }];
  ps[1].links = [{ type: "rope", to: 2 }];
  const r = new Run(ps);
  for (let i = 0; i < 64; i++) r.step();
  const effects = motionLayers(r);
  for (const k of ["gearLoop", "ratchetLoop", "tensionLoop"])
    assert(effects.has(k), k);
  r.gone.add(1);
  r.gone.add(3);
  r.step();
  assert(
    !motionLayers(r).has("gearLoop") && !motionLayers(r).has("ratchetLoop"),
  );
});
test("A wake, a mouse reaching cheese and a bot starting give distinct calls", () => {
  const sounds: string[] = [];
  const r = new Run(
    [
      part("cat", 200, 200),
      part("mouse", 300, 200),
      part("cheese", 381, 200),
      part("robot", 550, 200),
    ],
    0,
    (k) => sounds.push(k),
  );
  for (let i = 0; i < 45; i++) r.step();
  for (const key of ["mrrp", "squeak", "pip"])
    assert.equal(sounds.filter((x) => x === key).length, 1, key);
});
