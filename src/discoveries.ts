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
import { waterMachines, twoStreams } from "./water-workshop.ts";
import { airDiscoveries } from "./air-lab.ts";
import { factoryDiscoveries } from "./factory-lab.ts";
import { hydraulicDiscoveries } from "./hydraulic-lab.ts";
import { waterLabDiscoveries } from "./water-lab.ts";
import { storageDiscoveries } from "./water-storage.ts";
export const discoveries: Discovery[] = [
  {
    id: "signal",
    kind: "bell",
    title: "Distant chime",
    goal: "Use a wire to ring the bell.",
    hint: "Run a signal wire from the pressure plate to the bell. Press Play. What happens when the crate lands?",
    why: "The wire carries the signal to the bell. Can you ring it with the pressure plate and then with the toggle?",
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
    goal: "Put out the candle with air or water.",
    hint: "Press Play. What blocks the air jet? Where do the drops land? Press Reset and move the wall or the pump.",
    why: "A wall can block the air jet. Water can reach the flame from above. Can you put it out both ways?",
    start: () => copy(candleExperiment.index),
    solved: (r) => r.actions.extinguished.size > 0,
  },
  {
    id: "prism",
    kind: "prism",
    title: "Find the missing colour",
    goal: "Mix three colours back into white light at the sensor.",
    hint: "Press Play and follow the beams. Which of the two barriers blocks a colour? Tap its toggle.",
    why: "The second prism bends the red, green and blue rays back together. The sensor sees white light again.",
    start: () => {
      const ps = copy(rainbowExperiment.index);
      ps[6].reverse = true;
      // One supply starts both the laser and the closed barrier.
      ps[10].links!.push({ type: "wire", to: 0 });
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
    goal: "Break the loose crate with the bowling ball.",
    hint: "Move the bowling ball higher above the crate. How far does it need to fall?",
    why: "Gravity speeds up the ball as it falls. With a longer drop, it hits the crate harder.",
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
    goal: "Land a drop on the countdown toy before it pops.",
    hint: "Press Play. Watch the air jet bend the stream. Can you turn the jet off in time?",
    why: "The air jet pushes the drops sideways. When a drop lands on the toy, it stops the countdown.",
    start: () => copy(30),
    solved: (r) =>
      [...r.actions.wet].some((i) => r.parts[i].kind === "dynamite"),
  },
  {
    id: "lift",
    kind: "winch",
    title: "Double lift",
    goal: "Use both winches to lift each crate at least 80 units.",
    hint: "Select the winch on the right. In Properties, try a smaller Spool diameter. Can it lift the bigger crate now?",
    why: "A smaller spool needs less turning force to lift the same load. It winds in less rope with each turn.",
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
  {
    id: "hose",
    kind: "nozzle",
    title: "Up the hill",
    goal: "Pump water uphill through a hose to the nozzle.",
    hint: "Select the pump and choose Connect parts → Flexible hose. Tap the nozzle above it.",
    why: "The pump pushes water uphill. The nozzle turns the stream into a jet. How high can you move it?",
    start: () => [
      part("pump", 155, 420),
      part("nozzle", 765, 142),
      { ...part("bucket", 765, 500), fixed: true },
    ],
    solved: (r) =>
      r.parts.some(
        (p) =>
          p.kind === "pump" &&
          p.links?.some(
            (l) =>
              l.type === "hose" &&
              r.plumbing.delivered.has(l) &&
              r.parts[l.to].kind === "nozzle" &&
              r.parts[l.to].y < p.y,
          ),
      ),
  },
  {
    id: "catch",
    kind: "funnel",
    title: "Borrow a waterfall",
    goal: "Catch drops in the funnel and send them through the nozzle.",
    hint: "Move the wide end of the funnel under the pump. Keep the nozzle lower than the funnel.",
    why: "Gravity pulls the water down from the funnel. What happens if you raise the nozzle above it?",
    start: () => {
      const ps = structuredClone(waterMachines[1].parts);
      ps[1].x = 300;
      return ps;
    },
    solved: (r) => r.plumbing.gravityJets.size > 0,
  },
  {
    id: "fork",
    kind: "junction",
    title: "Take turns",
    goal: "Send water through both sides of the T-junction.",
    hint: "Follow the hose on the left. Now run a second hose from the junction to the tap on the right.",
    why: "The junction sends one drop left, then one right. How many of the first ten drops go each way?",
    start: () => {
      const ps = structuredClone(waterMachines[0].parts);
      ps[1].links!.pop();
      return ps;
    },
    solved: twoStreams,
  },
  ...storageDiscoveries,
  ...waterLabDiscoveries,
  ...hydraulicDiscoveries, ...airDiscoveries, ...factoryDiscoveries,
];
