import {
  examples,
  candleExperiment,
  liftingExperiment,
  rainbowExperiment,
  wired,
} from "./machines-examples.ts";
import { part, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";

export type Discovery = {
  id: string;
  kind: string;
  title: string;
  goal: string;
  hint: string;
  why: string;
  start: () => Part[];
  solved: (r: Run, original: Part[]) => boolean;
};

// Keep these stable keys in the local profile. A player's board stays an
// ordinary project, and each visit starts with a fresh, fully editable copy.
const copy = (index: number) => structuredClone(examples[index].parts);
export const discoveries: Discovery[] = [
  {
    id: "signal",
    kind: "bell",
    title: "Distant chime",
    goal: "Ring the bell with a wire.",
    hint: "Select the toggle, choose Connect parts, pick Wire and tap the bell. Or wire the pressure plate and let the crate do it.",
    why: "A wire carries a signal from one part to another. The toggle passes battery power. A falling weight can also trigger a plate.",
    start: () => [
      part("switch", 180, 230),
      part("bell", 794, 285),
      part("plate", 420, 479),
      part("crate", 420, 146),
      wired(part("battery", 180, 406), 0),
    ],
    solved: (r) => r.circuit.wiredBells.size > 0,
  },
  {
    id: "flame",
    kind: "candle",
    title: "Lights out",
    goal: "Put out the flame with air or water.",
    hint: candleExperiment.hint,
    why: "A wall can block moving air. A drop can reach the wick from above.",
    start: () => copy(candleExperiment.index),
    solved: (r) => r.actions.extinguished.size > 0,
  },
  {
    id: "prism",
    kind: "prism",
    title: "Find the missing colour",
    goal: "Bring three colours back together at the white sensor.",
    hint: "Press Play. Trace each colour to the second prism. Try the toggles that control the little barriers.",
    why: "The second prism bends the three colours back together when they all reach it.",
    start: () => {
      const ps = copy(rainbowExperiment.index);
      ps[6].reverse = true;
      // Power the laser and the barrier on the same circuit tick.
      ps[10].links!.push({ type: "wire", to: ps.length });
      ps.push(wired(part("voltmeter", 84, 408), 0));
      return ps;
    },
    solved: (r) =>
      r.actions.rays.some(
        (ray) =>
          ray.recombined &&
          ray.band === 3 &&
          r.parts[ray.target]?.kind === "colorsensor" &&
          r.parts[ray.target].band === 3 &&
          r.circuit.active[ray.target],
      ),
  },
  {
    id: "wood",
    kind: "bowl",
    title: "Crack the crate",
    goal: "Break a loose crate with a heavy ball.",
    hint: "Reset and move the bowling ball higher. What changes when it falls farther?",
    why: "A longer fall gives the ball more time to speed up. A heavy ball hits harder at the same speed.",
    start: () => {
      const ps = copy(29);
      ps[0].y = 221;
      return ps;
    },
    solved: (r) => r.materials.shards.some((piece) => piece.wood),
  },
  {
    id: "water",
    kind: "pump",
    title: "Beat the pop",
    goal: "Get water onto the countdown toy before it pops.",
    hint: "Watch the stream bend. Try switching off the air or moving the pump.",
    why: "The jet pushes the drops sideways. A drop on the countdown toy stops the timer.",
    start: () => copy(30),
    solved: (r) =>
      [...r.actions.wet].some((i) => r.parts[i].kind === "dynamite"),
  },
  {
    id: "lift",
    kind: "winch",
    title: "Double lift",
    goal: "Lift two different crates with two winches.",
    hint: "Check the winch over the bigger crate. What changes when you shrink its spool?",
    why: "A smaller spool needs less turning force for the same load. It takes more turns to wind the rope.",
    start: () => copy(liftingExperiment.index),
    solved: (r, ps) => {
      const raised = new Set<number>();
      for (const [i, drum] of r.drums) {
        if (drum.wound < 80 || r.gone.has(i)) continue;
        for (const { joint, link } of drum.lines) {
          const j = link.to;
          if (
            !r.actions.ropes.has(joint) ||
            r.gone.has(j) ||
            ps[j].kind !== "crate" ||
            ps[j].y - r.parts[j].y < 80
          )
            continue;
          if (raised.size && !raised.has(j)) return true;
          raised.add(j);
          break;
        }
      }
      return false;
    },
  },
];
