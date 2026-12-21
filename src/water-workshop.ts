import { part as p, type Part } from "./registry.ts";
import type { Puzzle } from "./levels.ts";
import type { Run } from "./physics.ts";

const bucket = (x: number) => ({
  ...p("bucket", x, 510, 0, 138, 110),
  fixed: true,
});
const feed = (part: Part, to: number, hose = false): Part => ({
  ...part,
  links: [{ type: hose ? "hose" : "tube", to }],
});
const split = (x: number, y: number, a: number, b: number): Part => ({
  ...p("junction", x, y),
  links: [
    { type: "hose", to: a },
    { type: "hose", to: b },
  ],
});

export const waterMachines = [
  {
    title: "Twin waterfalls",
    parts: [
      feed(p("pump", 500, 66), 1),
      split(500, 186, 2, 3),
      feed(p("tap", 294, 186, 180), 4),
      feed(p("tap", 706, 186), 5),
      p("nozzle", 130, 300),
      p("nozzle", 870, 300),
      bucket(130),
      bucket(870),
      p("pool", 500, 500, 0, 430, 135),
      p("duck", 455, 380),
    ],
  },
  {
    title: "Catch and carry",
    parts: [
      p("pump", 140, 70),
      feed(p("funnel", 140, 245), 2, true),
      feed(p("tap", 480, 290), 3),
      p("nozzle", 810, 365),
      p("candle", 810, 500),
      p("plank", 810, 548),
      p("wall", 330, 440, 0, 38, 320),
    ],
  },
  {
    title: "River of sparks",
    parts: [
      feed(p("pump", 115, 90), 1),
      feed(p("elbow", 115, 220), 2),
      feed(p("tap", 320, 220), 3, true),
      p("nozzle", 552, 260),
      {
        ...p("waterwheel", 504, 430),
        links: [{ type: "drive" as const, to: 5 }],
      },
      {
        ...p("generator", 740, 430),
        links: [{ type: "wire" as const, to: 6 }],
      },
      p("lamp", 740, 210),
      p("pool", 500, 553, 0, 430, 82),
    ],
  },
];

export const twoStreams = (r: Run) =>
  r.parts.some(
    (p) =>
      p.kind === "junction" &&
      p.links?.filter((l) => r.plumbing.delivered.has(l)).length === 2,
  );
export const waterPuzzles: Puzzle[] = [
  {
    title: "Around the bend",
    goal: "Send water through the nozzle to put out the candle.",
    hint: "Place a pump on the left. Select the pump and choose Connect parts → Water tube. Tap the nozzle.",
    setup: [
      p("nozzle", 795, 150),
      p("wall", 515, 360, 0, 38, 480),
      p("candle", 795, 495),
      p("platform", 795, 547),
    ],
    stock: { pump: 1 },
    par: 1,
    bonus: 3,
    win: (r) => r.plumbing.sprayed.has(0) && r.actions.extinguished.has(2),
  },
  {
    title: "Open sesame",
    goal: "Open the tap to send water into the bucket.",
    hint: "Run a water tube from a pump to the tap. Press Play and tap the red handle. Which way does it point when water flows?",
    setup: [
      feed({ ...p("tap", 480, 170), reverse: true }, 1, true),
      p("nozzle", 805, 265),
      bucket(805),
    ],
    stock: { pump: 1 },
    par: 1,
    bonus: 5,
    win: (r) => r.plumbing.sprayed.has(1) && r.machines.buckets.has(2),
  },
  {
    title: "Catch the rain",
    goal: "Catch drops in a funnel and send them through the nozzle into the bucket.",
    hint: "Put the funnel under the pump. Keep it higher than the nozzle. Run a tube from the funnel to the nozzle.",
    setup: [
      p("pump", 175, 72),
      p("nozzle", 805, 360),
      bucket(805),
      p("wall", 500, 465, 0, 42, 270),
    ],
    stock: { funnel: 1, elbow: 1 },
    par: 1,
    bonus: 3,
    win: (r) => r.plumbing.sprayed.has(1) && r.machines.buckets.has(2),
  },
  {
    title: "Two thirsty buckets",
    goal: "Use one pump to send water into both buckets.",
    hint: "Run a tube from the pump to a T-junction. Connect each side of the junction to a different nozzle.",
    setup: [
      p("nozzle", 165, 305),
      p("nozzle", 835, 305),
      bucket(165),
      bucket(835),
    ],
    stock: { pump: 1, junction: 1 },
    par: 2,
    bonus: 3,
    win: (r) =>
      twoStreams(r) && r.machines.buckets.has(2) && r.machines.buckets.has(3),
  },
  {
    title: "Beat the splash clock",
    goal: "Get both countdown toys wet before they pop.",
    hint: "Catch the drops in a funnel. Run a tube down to a T-junction. Connect each side to a different nozzle.",
    setup: [
      p("pump", 500, 55),
      p("nozzle", 180, 344),
      p("nozzle", 820, 344),
      ...[180, 820].map((x) => ({ ...p("dynamite", x, 495), delay: 4 })),
      p("platform", 180, 550),
      p("platform", 820, 550),
    ],
    stock: { funnel: 1, junction: 1, elbow: 2, tap: 1 },
    par: 2,
    bonus: 3,
    win: (r) => twoStreams(r) && r.actions.wet.has(3) && r.actions.wet.has(4),
  },
];
