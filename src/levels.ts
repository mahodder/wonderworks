import { campaign } from "./campaign.ts";
import { labs } from "./lab-levels.ts";
export { examples, wired } from "./machines-examples.ts";
import { part as p, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";
export type Level = {
  title: string;
  goal: string;
  setup: Part[];
  stock: Record<string, number>;
  par: number;
  bonus: number;
  win: (r: Run) => boolean;
};
export type Puzzle = Level & { hint: string };
const initial: Puzzle[] = [
  {
    title: "First chime",
    hint: "Tilt the right end of a plank down so the marble rolls toward the bell.",
    goal: "Guide the ruby marble into the bell.",
    setup: [p("marble", 260, 80), p("bell", 530, 520)],
    stock: { plank: 3, foam: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.rings.has(1),
  },
  {
    title: "Special delivery",
    hint: "Start a moving belt beneath the crate.",
    goal: "Carry the crate into the basket.",
    setup: [p("crate", 350, 100), p("bin", 603, 550, 0, 180)],
    stock: { belt: 2, ice: 2, beam: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.caught.has(0),
  },
  {
    title: "Up and away",
    hint: "This puzzle supplies powered trampolines. Tilt one toward the high bell.",
    goal: "Ring the high bell with the tennis ball.",
    setup: [p("tennis", 270, 190), p("bell", 500, 110)],
    stock: { spring: 2, plank: 2 },
    par: 1,
    bonus: 1.8,
    win: (r) => r.rings.has(1),
  },
  {
    title: "Smashing through",
    hint: "Try a slippery ramp under the steel ball.",
    goal: "Break both glass panels with the steel ball.",
    setup: [
      p("steel", 320, 50),
      p("glass", 520, 350, 0, 190),
      p("glass", 620, 510, 0, 200),
    ],
    stock: { ice: 2, magnet: 1, plank: 2 },
    par: 1,
    bonus: 1.6,
    win: (r) => r.bursts.has(1) && r.bursts.has(2),
  },
  {
    title: "Duet",
    hint: "Mirror a pair of ramps around the center.",
    goal: "Ring both bells in one run.",
    setup: [
      p("marble", 200, 70),
      p("wood", 800, 70),
      p("bell", 435, 520),
      p("bell", 565, 520),
    ],
    stock: { plank: 3, beam: 2, foam: 1 },
    par: 2,
    bonus: 1.8,
    win: (r) => r.rings.size === 2,
  },
];
initial.push(
  {
    title: "Bright idea",
    hint: "Start the wire on the battery.",
    goal: "Add a battery. Select its cable icon and wire it to the bulb.",
    setup: [p("lamp", 720, 260)],
    stock: { battery: 1, switch: 1, button: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.circuit.active[0],
  },
  {
    title: "Wake up, Milo",
    hint: "Place a slope between the ball and the cat.",
    goal: "Guide the wood ball to the sleeping cat.",
    setup: [p("wood", 220, 75), p("cat", 510, 565)],
    stock: { plank: 2, ice: 1, foam: 1 },
    par: 1,
    bonus: 2.2,
    win: (r) => r.circuit.hits.has(1),
  },
  {
    title: "Under pressure",
    hint: "Wire the battery and the plate separately to the bulb. The crate closes the plate.",
    goal: "Use a battery and a pressure plate to light the bulb when the crate lands.",
    setup: [p("lamp", 735, 180), p("crate", 340, 75)],
    stock: { battery: 1, plate: 1, plank: 2, belt: 1 },
    par: 2,
    bonus: 1.8,
    win: (r) =>
      r.circuit.active[0] &&
      r.circuit.sources[0].some(
        (i) => r.parts[i].kind === "plate" && r.circuit.active[i],
      ),
  },
  {
    title: "Two keys",
    hint: "Wire the battery to both the bulb and the AND gate. Wire a timer to the gate.",
    goal: "Power the bulb with a battery. Control it with a two-input AND gate.",
    setup: [p("lamp", 800, 300)],
    stock: { battery: 1, timer: 1, switch: 1, and: 1 },
    par: 3,
    bonus: 2,
    win: (r) =>
      r.circuit.active[0] &&
      r.parts.some(
        (p, i) =>
          p.kind === "and" &&
          r.circuit.active[i] &&
          p.links?.some((l) => l.to === 0),
      ),
  },
  {
    title: "Third time lucky",
    hint: "Use a short timer interval to reach the count sooner.",
    goal: "Connect a timer to a counter, then the counter to the bell. Count three pulses.",
    setup: [p("bell", 800, 240)],
    stock: { counter: 1, timer: 1, button: 1 },
    par: 2,
    bonus: 5.5,
    win: (r) =>
      r.rings.has(0) &&
      r.parts.some(
        (p, i) =>
          p.kind === "counter" &&
          r.circuit.count[i] >= 3 &&
          p.links?.some((l) => l.to === 0),
      ),
  },
);
initial.push(
  {
    title: "Fill the bucket",
    hint: "Aim the pump into the middle. Keep it running until water reaches the rim.",
    goal: "Use a pump to fill the bucket to the top.",
    setup: [{ ...p("bucket", 750, 523), fixed: true }],
    stock: { pump: 1, pipe: 2, plank: 2 },
    par: 1,
    bonus: 2.5,
    win: (r) => r.reservoirs.level(0)===1,
  },
  {
    title: "Short cut",
    hint: "Place one portal on each side.",
    goal: "Use two portals to send the ball to the far bell.",
    setup: [
      p("steel", 160, 50),
      p("wall", 500, 300, 0, 35, 600),
      p("bell", 820, 520),
    ],
    stock: { portal: 2, ice: 2 },
    par: 2,
    bonus: 1.8,
    win: (r) => r.rings.has(2),
  },
  {
    title: "Cat and mouse",
    hint: "The mouse runs toward cheese even from far away.",
    goal: "Lure the mouse into the cat with cheese.",
    setup: [p("mouse", 120, 574), p("cat", 805, 567)],
    stock: { cheese: 1, plank: 1 },
    par: 1,
    bonus: 6,
    win: (r) => r.circuit.hits.has(1),
  },
);

import { airPuzzles } from "./air-lab.ts";
import { factoryPuzzles } from "./factory-lab.ts";
import { hydraulicPuzzles } from "./hydraulic-lab.ts";
import { waterLabPuzzles } from "./water-lab.ts";
import { storagePuzzles } from "./water-storage.ts";
import { waterPuzzles } from "./water-workshop.ts";
export const levels: Puzzle[] = [
  ...initial,
  ...campaign,
  ...labs,
  ...waterPuzzles,
  ...storagePuzzles,
  ...waterLabPuzzles,
  ...hydraulicPuzzles, ...airPuzzles, ...factoryPuzzles,
];
