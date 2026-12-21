import { test } from "node:test";
import assert from "node:assert/strict";
import { part as p, defs, tappable, type Part } from "../src/registry.ts";
import { Run } from "../src/physics.ts";
import { wired } from "../src/levels.ts";
import { Score, challenges } from "../src/challenges.ts";
import { decode, encode, portable } from "../src/share.ts";
import { subset } from "../src/graph.ts";
import { playTip, workshopHelp } from "../src/workshop-help.ts";
import { Recording } from "../src/replay.ts";
test("Play tips name a control on the board and leave guided machines alone", () => {
  for (const kind of tappable) assert(playTip([p(kind, 100, 100)], false), kind);
  const cannon = p("cannon", 100, 100);
  assert.match(playTip([cannon], false)!, /foam ball/);
  assert.equal(playTip([cannon], true), undefined);
  assert.equal(playTip([p("crate", 200, 100)], false), undefined);
  assert.match(playTip([cannon, p("basin", 300, 300)], true)!, /pool/);
});

test("Workshop help starts with a working experiment and respects puzzle limits", () => {
  const creative = workshopHelp(true, false);
  assert.match(creative, /ruby marble above it/);
  assert.match(creative, /Save component/);
  for (const [, line] of creative.matchAll(/<p>(.*?)<\/p>/g)) {
    for (const sentence of line.replace(/<[^>]+>/g, "").split(/[.?!] +/))
      assert(sentence.split(/\s+/).length <= 20, sentence);
  }
  const r = new Run([p("bell", 500, 410), p("marble", 500, 140)]);
  advance(r, 240);
  assert(r.rings.has(0));
  const puzzle = workshopHelp(false, true);
  assert.match(puzzle, /Start over/);
  assert.doesNotMatch(puzzle, /Save component|Try ringing a bell|Select multiple/);
});

function advance(r: Run, n = 120) {
  for (let i = 0; i < n; i++) r.step();
  return r;
}
test("deleting and stamping parts remaps only internal links", () => {
  const ps = [
    p("crate", 500, 80),
    wired(p("battery", 130, 160), 2, 0),
    p("lamp", 360, 160),
  ];
  assert.deepEqual(subset(ps, [2, 1], 5)[1].links, [{ to: 5, type: "wire" }]);
  assert.equal(subset(ps, [1])[0].links?.length, 0);
});
test("file and code round trip UTF-8, links and old optional properties", () => {
  const d = {
    level: -1,
    portrait: false,
    title: "Étoile ⚙",
    parts: [wired(p("battery", 100, 100), 1), p("lamp", 300, 100)],
  };
  assert.deepEqual(decode(encode(d)), d);
  assert.deepEqual(decode(portable(d)), d);
  assert.throws(() => decode(portable(d).replace("battery", "constructor")));
  assert.throws(() => decode(portable(d).replace('"to":1', '"to":9')));
});
test("logic clocks switch inputs and inverts OR", () => {
  const r = new Run([
    wired(p("button", 100, 90), 2),
    wired(p("switch", 100, 240), 2),
    wired(p("or", 350, 160), 3),
    wired(p("not", 510, 160), 4),
    p("lamp", 740, 160),
    wired(p("battery", 240, 380), 0, 1, 4),
  ]);
  advance(r, 5);
  assert(r.circuit.active[4]);
  r.circuit.held.add(0);
  advance(r, 5);
  assert(!r.circuit.active[4]);
  r.circuit.held.clear();
  advance(r, 5);
  assert(r.circuit.active[4]);
  r.circuit.toggles.add(1);
  advance(r, 5);
  assert(!r.circuit.active[4]);
});
test("record and replay button edges on matching ticks", () => {
  const ps = [wired(p("switch", 100, 90), 1), p("lamp", 430, 100), wired(p("battery",100,300),0)];
  const rec = new Recording(),
    r = new Run(ps),
    replay = new Run(ps),
    states = [];
  for (let i = 0; i < 70; i++) {
    if (i === 25 || i === 55) rec.input(r, 0, true);
    r.step();
    states.push(r.circuit.active[1]);
  }
  rec.replay();
  for (const state of states) {
    rec.step(replay);
    replay.step();
    assert.equal(state, replay.circuit.active[1]);
  }
});
test("powered motor drives adjacent gear in reverse and belt drives wheel", () => {
  const r = advance(
    new Run([
      { ...p("motor", 300, 200), links: [{ type: "drive", to: 2 }] },
      p("gear", 389, 200),
      p("wheel", 620, 220),
    ]),
  );
  assert(r.parts[0].a > 80 && r.parts[1].a < -80 && r.parts[2].a > 80);
});
test("rope limits extension while coil yields and rebounds", () => {
  for (const type of ["rope", "coil", "rod"] as const) {
    const r = advance(
      new Run([
        { ...p("brick", 340, 100), fixed: true, links: [{ type, to: 1 }] },
        p("crate", 500, 160),
      ]),
      450,
    );
    const b = r.parts[1];
    assert(Math.hypot(b.x - 340, b.y - 100) < 205);
  }
});
test("pulley balances two unequal loads", () => {
  const r = advance(
    new Run([
      {
        ...p("pulley", 450, 110),
        links: [
          { type: "rope", to: 1 },
          { type: "rope", to: 2 },
        ],
      },
      p("steel", 390, 270),
      p("tennis", 510, 270),
    ]),
  );
  assert(r.parts[1].y > r.parts[2].y + 20);
});
test("light duck floats, heavy steel sinks", () => {
  const r = advance(
    new Run([
      p("pool", 500, 450, 0, 400, 250),
      p("duck", 400, 350),
      p("steel", 600, 350),
    ]),
    350,
  );
  assert(r.parts[1].y < 390 && r.parts[2].y > 540);
});
test("claw pulls a crate up, sticky pad holds the ball", () => {
  const r = advance(
    new Run([
      p("claw", 400, 100),
      p("crate", 400, 240),
      p("sticky", 650, 300, 15),
      p("marble", 650, 100),
    ]),
    300,
  );
  assert(r.parts[1].y < 195 && r.parts[3].y < 310);
});
test("paint only changes the running copy", () => {
  const ps = [p("paint", 400, 340), p("crate", 400, 70)];
  const r = advance(new Run(ps));
  assert.equal(r.parts[1].color, defs.paint.color);
  assert.equal(ps[1].color, undefined);
});
test("Challenge scores use the same units for each run and personal best", () => {
  const score = new Score();
  score.best = 1;
  for (const [id, label] of [
    "unit",
    "part",
    "unit",
    "unit",
    "s",
    "point",
    "turn",
  ].entries()) {
    assert.equal(
      score.text(id, 2),
      `1 ${label} · Best 2 ${label === "s" ? label : label + "s"}`,
    );
    for (const sentence of [
      challenges[id].goal,
      challenges[id].scoring,
      challenges[id].hint,
    ]
      .join(" ")
      .split(/[.?!] +/))
      assert(sentence.split(/\s+/).length <= 20, sentence);
  }
});
const solutions: Part[][] = [
  [p("crate", 500, 560), p("crate", 500, 490)],
  [p("crate", 135, 430)],
  [p("belt", 110, 290)],
  [p("lift", 500, 558)],
  [p("spring", 400, 500)],
  [p("portal", 100, 180), p("portal", 895, 225)],
  [{ ...p("crate", 650, 300), links: [{ to: 0, type: "hinge" }] }],
];
challenges.forEach((ch, id) =>
  test("score · " + ch.title, () => {
    const r = new Run([...ch.setup, ...solutions[id]]),
      score = new Score();
    for (let i = 0; i < 800; i++) {
      r.step();
      score.step(id, r);
    }
    assert(score.best > 0);
  }),
);
test("Sky high reports pinned blocks, settling and the live three-second hold countdown", () => {
  const allPinned = new Run([p("plank", 500, 560), p("beam", 500, 515)]);
  const s1 = new Score();
  allPinned.step();
  s1.step(0, allPinned);
  assert.equal(s1.text(0), "Press Reset and unpin two blocks · Best 0 units");

  const onePinned = new Run([
    p("brick", 500, 520),
    { ...p("stone", 500, 565), fixed: true },
  ]);
  const s2 = new Score();
  onePinned.step();
  s2.step(0, onePinned);
  assert.equal(
    s2.text(0, 120),
    "Press Reset and unpin one more block · Best 120 units",
  );

  const tooFew = new Run([p("brick", 500, 575)]);
  const s3 = new Score();
  tooFew.step();
  s3.step(0, tooFew);
  assert.equal(
    s3.text(0),
    "Press Reset and stack two unpinned bricks · Best 0 units",
  );

  const falling = new Run([p("brick", 500, 200), p("stone", 500, 300)]);
  const s4 = new Score();
  for (let t = 0; t < 20; t++) {
    falling.step();
    s4.step(0, falling);
    assert.equal(
      s4.text(0),
      "Waiting for the blocks to settle… · Best 0 units",
    );
  }

  const stack = new Run([p("stone", 500, 574), p("brick", 500, 529)]);
  const s5 = new Score();
  for (let t = 0; t < 420 && s5.streak < 359; t++) {
    stack.step();
    s5.step(0, stack);
  }
  assert.equal(s5.streak, 359);
  assert.equal(s5.best, 0);
  assert.equal(s5.text(0), "Holding still… 2.9 / 3.0 s · Best 0 units");
  stack.step();
  s5.step(0, stack);
  assert(s5.best > 80);
  assert.equal(s5.text(0, 0, 0), s5.best + " units · New best!");
});
