import { part as p, type Part } from "./registry.ts";
import type { Puzzle } from "./levels.ts";
import type { Discovery } from "./discoveries.ts";
import type { Run } from "./physics.ts";

const feed = (part: Part, to: number): Part => ({
  ...part,
  links: [{ type: "tube", to }],
});
const pump = (x: number, y: number, to: number) => feed(p("pump", x, y), to);
const belt = (part: Part, to: number): Part => ({
  ...part,
  links: [{ type: "drive", to }],
});
const generator = (x: number, y: number, to: number): Part => ({
  ...p("generator", x, y),
  links: [{ type: "wire", to }],
});
const travel = (r: Run, i: number) =>
  r.hydraulics.cylinders.get(i)?.travel ?? 0;
const raised = (r: Run, i: number) =>
  travel(r, i) > 120 && r.parts[i + 1].y < 270 && !r.gone.has(i + 1);
function cargo(x: number, heavy = false): Part[] {
  return [
    p("hydrolift", x, 452),
    heavy ? p("steel", x, 390) : p("crate", x, 381),
  ];
}
function track(): Part[] {
  return [
    p("ram", 395, 412),
    p("crate", 490, 413),
    p("platform", 535, 457, 0, 600, 22),
    p("platform", 758, 286, 0, 22, 320),
  ];
}
function powerhouse(): Part[] {
  return [
    pump(115, 104, 1),
    feed(p("gauge", 301, 206), 2),
    belt(p("watermotor", 491, 312), 3),
    generator(725, 312, 4),
    p("lamp", 892, 312),
    p("drain", 491, 512),
  ];
}
function tower(): Part[] {
  return [
    feed(
      { ...p("tank", 190, 145), initialWater: 100, open: true, drainRate: 9 },
      1,
    ),
    feed(p("gauge", 469, 358), 2),
    ...cargo(762),
  ];
}
function shove(): Part[] {
  return [...track(), pump(100, 98, 5), feed(p("tap", 333, 165), 0)];
}
const pushed = (r: Run) =>
  travel(r, 0) > 100 && r.parts[1].x > 598 && !r.gone.has(1);
function powered(r: Run) {
  return r.parts.some(
    (q, i) =>
      q.kind === "watermotor" &&
      r.hydraulics.pressure.get(i)! > 0 &&
      Math.abs(r.bodies[i].angularVelocity) > 0.01 &&
      q.links?.some(
        (l) =>
          l.type === "drive" &&
          r.parts[l.to].kind === "generator" &&
          r.parts[l.to].links?.some(
            (w) =>
              w.type === "wire" &&
              r.parts[w.to].kind === "lamp" &&
              r.power.carriesCurrent(l.to, w.to),
          ),
      ),
  );
}
export const hydraulicMachines = [
  {
    title: "Freight elevator",
    parts: [
      pump(117, 180, 1),
      feed(p("tap", 318, 261), 2),
      feed(p("gauge", 494, 353), 3),
      ...cargo(743),
      p("platform", 890, 215, 0, 110, 20),
    ],
  },
  { title: "Parcel pusher", parts: shove() },
  { title: "Water power station", parts: powerhouse() },
  { title: "One tank ride", parts: tower() },
];

export const hydraulicPuzzles: Puzzle[] = [
  {
    title: "Move the needle",
    goal: "Make the pressure gauge read at least 2.0.",
    hint: "Connect a pump to the gauge. Move the pump higher. What happens if you also raise Pressure in Properties?",
    setup: [feed(p("gauge", 691, 382), 1), p("drain", 840, 522)],
    stock: { pump: 1 },
    par: 1,
    bonus: 4,
    win: (r) => r.circuit.count[0] >= 20,
  },
  {
    title: "Up to the shelf",
    goal: "Use water to lift the crate higher than the shelf.",
    hint: "Run a hose from a water pump to the hydraulic lift. If the lift stops short, move the pump higher.",
    setup: [...cargo(643), p("platform", 841, 300, 0, 160, 20)],
    stock: { pump: 1, tap: 1 },
    par: 1,
    bonus: 5,
    win: (r) => raised(r, 0),
  },
  {
    title: "Special dispatch",
    goal: "Push the crate past the middle of the track with the hydraulic piston.",
    hint: "Connect a water pump to the piston. Keep the track clear on the right so the crate can slide.",
    setup: track(),
    stock: { pump: 1, gauge: 1 },
    par: 1,
    bonus: 5,
    win: pushed,
  },
  {
    title: "Steel to the sky",
    goal: "Raise the steel ball more than 120 units with the lift.",
    hint: "Connect a pump to the hydraulic lift. If the ball barely moves, set Pressure to 3 in the pump’s Properties.",
    setup: cargo(685, true),
    stock: { pump: 1, gauge: 1 },
    par: 1,
    bonus: 5,
    win: (r) => raised(r, 0),
  },
  {
    title: "From flow to glow",
    goal: "Use a water motor to turn the generator and light the bulb.",
    hint: "Run a tube from a pump to the water motor. Start a drive belt at the motor and tap the generator.",
    setup: [generator(718, 304, 1), p("lamp", 871, 304), p("drain", 443, 501)],
    stock: { pump: 1, watermotor: 1 },
    par: 2,
    bonus: 6,
    win: powered,
  },
];

export const hydraulicDiscoveries: Discovery[] = [
  {
    id: "head",
    kind: "gauge",
    title: "Higher means stronger",
    goal: "Reach at least 1.5 on the pressure gauge as the tank drains.",
    hint: "Move the full tank near the top of the board. Press Play and watch the needle as the water level falls.",
    why: "A taller column of water puts more pressure on the gauge. Watch the pressure drop as the tank empties.",
    start: () => [
      feed({ ...p("tank", 225, 304), initialWater: 100, open: true }, 1),
      feed(p("gauge", 623, 404), 2),
      p("drain", 846, 510),
    ],
    solved: (r) =>
      r.parts.some(
        (q) =>
          q.kind === "tank" &&
          q.links?.some(
            (l) =>
              (l.type === "tube" || l.type === "hose") &&
              r.parts[l.to].kind === "gauge" &&
              r.circuit.count[l.to] >= 15,
          ),
      ),
  },
  {
    id: "wideface",
    kind: "hydrolift",
    title: "Big push, small push",
    goal: "Use a wider piston to lift the steel ball more than 70 units.",
    hint: "Select the lift and open Properties → Advanced. Try setting Piston area to 2.5. How fast does the ball rise?",
    why: "At the same pressure, water pushes harder on a wider piston. It also takes more water to lift it the same distance.",
    start: () => [...cargo(645, true), pump(198, 409, 0)],
    solved: (r, ps) =>
      r.parts.some(
        (q, i) =>
          q.kind === "hydrolift" &&
          (q.area ?? 1) > 1 &&
          travel(r, i) > 75 &&
          r.parts.some(
            (o, j) =>
              o.kind === "steel" &&
              !r.gone.has(j) &&
              ps[j].y - o.y > 70 &&
              r.contacts
                .get(r.hydraulics.cylinders.get(i)!.cap)
                ?.some(({ other }) => other === r.bodies[j]) &&
              Math.abs(o.x - q.x) < q.w / 2,
          ),
      ),
  },
  {
    id: "push",
    kind: "ram",
    title: "A push through a pipe",
    goal: "Open the tap. Push the crate more than 100 units to the right.",
    hint: "Press Play and tap the red handle. Watch the piston. What happens when you close the tap again?",
    why: "Water pushes the piston out. Its plate moves the crate along the track. Stop the flow and the plate slides back.",
    start: () => {
      const ps = shove();
      ps[5].reverse = true;
      return ps;
    },
    solved: (r, ps) =>
      r.parts.some(
        (q, i) =>
          q.kind === "tap" &&
          q.reverse &&
          r.circuit.toggles.has(i) &&
          q.links?.some(
            (l) =>
              (l.type === "tube" || l.type === "hose") &&
              r.parts[l.to].kind === "ram" &&
              travel(r, l.to) > 100,
          ),
      ) && r.parts.some((q, i) => q.kind === "crate" && q.x - ps[i].x > 100),
  },
  {
    id: "hydro",
    kind: "watermotor",
    title: "Make a power station",
    goal: "Use a water motor and a generator to light the bulb.",
    hint: "Select the water motor and choose Connect parts → Drive belt. Tap the generator. Which part spins first?",
    why: "Water spins the motor. The belt turns the generator, which makes electricity for the bulb.",
    start: () => {
      const ps = powerhouse();
      delete ps[2].links;
      return ps;
    },
    solved: powered,
  },
];
