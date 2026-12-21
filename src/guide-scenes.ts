import { part as p, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";

export const stage = { width: 440, height: 228 };
export type Lesson = {
  keys: string[];
  question: string;
  start: string;
  change: [string, string];
  parts: (changed: boolean) => Part[];
  result: (r: Run) => string;
  steps: string[];
};
export const lessons: Lesson[] = [
  {
    keys: ["crate", "plate", "lamp", "battery"],
    question: "Can the plate light a bulb by itself?",
    start: "Drop crate",
    change: ["Remove battery", "Add battery"],
    parts: (removed) => [
      p("crate", 90, 47),
      { ...p("plate", 90, 196), links: [{ type: "wire", to: 2 }] },
      p("lamp", 360, 144),
      ...(removed
        ? []
        : [
            {
              ...p("battery", 240, 55),
              links: [{ type: "wire" as const, to: 2 }],
            },
          ]),
    ],
    result: (r) =>
      r.circuit.active[2]
        ? "The bulb lights up! The plate tells it when to glow. The battery gives it power."
        : r.circuit.active[1]
          ? "The plate is down, but the bulb is dark. Add the battery to give it power."
          : "Watch the plate as the crate lands.",
    steps: [
      "Put a loose crate above a pressure plate. Place a bulb to the right.",
      "Select the plate and choose Connect parts. Tap the bulb and choose the blue signal wire.",
      "Connect a battery to the same bulb with a gold power wire. Press Play.",
    ],
  },
  {
    keys: ["pump", "tank"],
    question: "Can the tank fill with the drain open?",
    start: "Start pump",
    change: ["Open drain", "Close drain"],
    parts: (open) => [
      { ...p("pump", 78, 66), links: [{ type: "tube", to: 1 }] },
      { ...p("tank", 306, 108), open, drainRate: 20 },
    ],
    result: (r) =>
      `The tank is ${Math.round((r.reservoirs.level(1) ?? 0) * 100)}% full. ${r.parts[1].open ? "Water can escape through the bottom." : "The drain is closed, so the water stays inside."}`,
    steps: [
      "Place a pump and a tank. The pump runs on its own without wires.",
      "Select the pump and choose Connect parts → Water tube. Tap the inlet at the top of the tank.",
      "Press Play. Tap the tank to open its drain and compare the level.",
    ],
  },
  {
    keys: ["laser", "prism"],
    question: "Does every colour split into three rays?",
    start: "Shine laser",
    change: ["Try blue", "Try white"],
    parts: (blue) => [
      { ...p("laser", 62, 98), band: blue ? 2 : 3 },
      p("prism", 200, 98),
    ],
    result: (r) =>
      !r.ticks
        ? "Follow the beam out of the prism."
        : r.actions.rays.length === 4
          ? "White splits into red, green and blue."
          : "One blue ray bends and stays blue.",
    steps: [
      "Aim the laser to the right. It shines without wires.",
      "Put the prism in the beam’s path with the tip pointing up.",
      "Press Play. Choose Reset, change the laser colour in Properties and try again.",
    ],
  },
];
export const lessonFor = (k: string) => lessons.find((l) => l.keys.includes(k));
