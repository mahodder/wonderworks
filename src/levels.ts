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
    hint: "Put an oak plank below the marble. Tilt the right end down. Where does the marble leave the plank?",
    goal: "Roll the ruby marble into the bell.",
    setup: [p("marble", 260, 80), p("bell", 530, 520)],
    stock: { plank: 3, foam: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.rings.has(1),
  },
  {
    title: "Special delivery",
    hint: "Place a conveyor under the crate. Tilt it down towards the basket. Watch where the crate drops off.",
    goal: "Get the crate into the basket.",
    setup: [p("crate", 350, 100), p("bin", 603, 550, 0, 180)],
    stock: { belt: 2, ice: 2, beam: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.caught.has(0),
  },
  {
    title: "Up and away",
    hint: "The trampolines in this puzzle give the ball an extra push. Tilt one towards the bell.",
    goal: "Bounce the tennis ball up to the bell.",
    setup: [p("tennis", 270, 190), p("bell", 500, 110)],
    stock: { spring: 2, plank: 2 },
    par: 1,
    bonus: 1.8,
    win: (r) => r.rings.has(1),
  },
  {
    title: "Smashing through",
    hint: "Put an ice slide below the ball. Tilt it towards the first panel. Can the ball keep going through the second?",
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
    hint: "Put a plank under each ball. Tilt both planks down towards the middle.",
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
    hint: "Select the battery and choose Connect parts → Power wire. Tap the bulb, then press Play.",
    goal: "Use a battery to light the bulb.",
    setup: [p("lamp", 720, 260)],
    stock: { battery: 1, switch: 1, button: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.circuit.active[0],
  },
  {
    title: "Wake up, Milo",
    hint: "Put a plank below the ball. Lower the end nearest Milo so the ball rolls towards him.",
    goal: "Wake Milo with the wooden ball.",
    setup: [p("wood", 220, 75), p("cat", 510, 565)],
    stock: { plank: 2, ice: 1, foam: 1 },
    par: 1,
    bonus: 2.2,
    win: (r) => r.circuit.hits.has(1),
  },
  {
    title: "Under pressure",
    hint: "Place the plate under the crate. Wire the plate and the battery to the same bulb. The plate sends the signal. The battery supplies power.",
    goal: "Light the bulb when the crate lands on a pressure plate.",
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
    hint: "Wire a battery and a timer to the gate. Connect the gate to the bulb. The bulb also needs its own wire from the battery.",
    goal: "Light the bulb when both inputs to the AND gate are on.",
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
    hint: "Wire Timer → Counter → Bell. Watch the count rise each time the timer switches on. Lower Delay on the timer for a faster beat.",
    goal: "Make the counter ring the bell on the third pulse.",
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
    hint: "Place a pump above the bucket. Aim the stream at the middle of the opening.",
    goal: "Fill the bucket to the brim with water.",
    setup: [{ ...p("bucket", 750, 523), fixed: true }],
    stock: { pump: 1, pipe: 2, plank: 2 },
    par: 1,
    bonus: 2.5,
    win: (r) => r.reservoirs.level(0)===1,
  },
  {
    title: "Shortcut",
    hint: "Put one portal in the ball’s path. Place the other on the far side of the wall, above the bell.",
    goal: "Send the steel ball through two portals to ring the bell.",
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
    hint: "The mouse runs towards the cheese. Where could you put it so the mouse meets Milo on the way?",
    goal: "Use cheese to lead the mouse to Milo.",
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
