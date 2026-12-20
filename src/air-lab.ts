import { part as p, type Part } from "./registry.ts";
import type { Puzzle } from "./levels.ts";
import type { Discovery } from "./discoveries.ts";
import type { Run } from "./physics.ts";
const hose = (q: Part, ...ends: number[]): Part => ({
  ...q,
  links: ends.map((to) => ({ type: "air", to })),
});
const source = (to = 1) => hose(p("compressor", 118, 282), to);
const valve = (to: number) => hose(p("airvalve", 334, 282), to);
const lift = () => [p("airpiston", 643, 452), p("crate", 643, 380)];
const up = (r: Run, i: number, original?: Part[]) => {
  const cylinder = r.hydraulics.cylinders.get(i);
  return (
    !!cylinder &&
    cylinder.travel > 120 &&
    !!r.contacts.get(cylinder.cap)?.some(({ other }) => {
      const j = other.plugin.index,
        crate = r.parts[j];
      return (
        crate?.kind === "crate" &&
        !crate.fixed &&
        !r.gone.has(j) &&
        (original ? original[j].y - crate.y > 110 : crate.y < 270)
      );
    })
  );
};
const alarm = (r: Run, to?: number) =>
  r.parts.some(
    (p, i) =>
      p.kind === "pressureswitch" && !p.reverse && r.circuit.rangFrom(i, to),
  );
const spin = (r: Run, i: number) =>
  r.parts[i]?.kind === "airmotor" &&
  Math.abs(r.bodies[i].angularVelocity) > 0.03 &&
  r.air.pressure(i) > 0.1;
const pair = () => [p("airmotor", 681, 173), p("airmotor", 681, 418)];
const power = (): Part[] => [
  source(),
  valve(2),
  { ...p("airmotor", 500, 282), links: [{ type: "drive", to: 3 }] },
  { ...p("generator", 694, 282), links: [{ type: "wire", to: 4 }] },
  p("lamp", 886, 282),
];
const reserve = () => [
  hose({ ...p("airtank", 138, 282), initialAir: 100 }, 1),
  valve(2),
  p("airmotor", 659, 282),
];
const pop = () => [source(), p("airlauncher", 675, 490), p("bell", 675, 215)];
const signal = (): Part[] => [
  source(),
  hose(p("airtank", 353, 282), 2),
  { ...p("pressureswitch", 595, 282), links: [{ type: "wire", to: 3 }] },
  p("bell", 835, 282),
];
const chorus = () => [
  source(),
  hose(p("airsplit", 358, 282), 2, 3),
  p("airwhistle", 731, 165),
  p("inflatable", 731, 418),
];
export const airMachines = [
  { title: "Air cargo", parts: [source(), valve(2), ...lift()] },
  { title: "Last breath", parts: reserve() },
  {
    title: "Twin rotors",
    parts: [source(), hose(p("airsplit", 370, 282), 2, 3), ...pair()],
  },
  { title: "Air to light", parts: power() },
  { title: "Balloon duet", parts: chorus() },
  { title: "Foam chimes", parts: pop() },
  { title: "Ready bell", parts: signal() },
  {
    title: "Automatic air station",
    parts: [
      source(),
      hose(p("airtank", 356, 282), 2),
      {
        ...hose(p("pressureswitch", 612, 282), 3),
        reverse: true,
        links: [
          { type: "air", to: 3 },
          { type: "wire", to: 0 },
        ],
      },
      p("airmotor", 824, 282),
      { ...p("battery", 118, 478), links: [{ type: "wire", to: 0 }] },
    ] as Part[],
  },
];
export const airPuzzles: Puzzle[] = [
  {
    title: "Bottle a breeze",
    goal: "Fill the air tank to 80%.",
    hint: "Add a compressor. Choose Connections → Air hose and tap the tank.",
    setup: [p("airtank", 663, 291)],
    stock: { compressor: 1 },
    win: (r) => r.air.pressure(0) >= 0.8,
    par: 1,
    bonus: 4,
  },
  {
    title: "Air mail",
    goal: "Lift the crate above the shelf.",
    hint: "Connect a compressor to the air piston with an Air hose.",
    setup: [...lift(), p("platform", 855, 303, 0, 150, 20)],
    stock: { compressor: 1 },
    win: (r) => up(r, 0),
    par: 1,
    bonus: 5,
  },
  {
    title: "Double spin",
    goal: "Spin both air motors at once.",
    hint: "Add a splitter. Start one Air hose there for each motor. Feed it with a compressor.",
    setup: pair(),
    stock: { compressor: 1, airsplit: 1 },
    win: (r) => spin(r, 0) && spin(r, 1),
    par: 2,
    bonus: 4,
  },
  {
    title: "Stored spin",
    goal: "Spin the motor with stored air alone.",
    hint: "Set Starting air to 100% in the air tank’s Advanced controls. Connect its hose.",
    setup: [p("airmotor", 694, 300)],
    stock: { airtank: 1 },
    win: (r) => spin(r, 0),
    par: 1,
    bonus: 4,
  },
  {
    title: "A floating marble",
    goal: "Blow the marble above the shelf.",
    hint: "Feed the nozzle with a compressor before the marble lands.",
    setup: [
      p("airnozzle", 645, 482),
      p("marble", 645, 414),
      p("platform", 820, 326, 0, 142, 20),
    ],
    stock: { compressor: 1 },
    win: (r) => r.air.pressure(0) > 0.1 && r.parts[1].y < 300,
    par: 1,
    bonus: 4,
  },
  {
    title: "Balloon bloom",
    goal: "Inflate the balloon to 90%.",
    hint: "Start an Air hose at a compressor and tap the balloon.",
    setup: [p("inflatable", 666, 300)],
    stock: { compressor: 1 },
    win: (r) => r.air.pressure(0) >= 0.9,
    par: 1,
    bonus: 4,
  },
  {
    title: "Closing time",
    goal: "Make the whistle sound using a tank.",
    hint: "Choose an air tank. Set Starting air in Advanced and add an Air hose.",
    setup: [p("airwhistle", 702, 345)],
    stock: { airtank: 1 },
    win: (r) => r.circuit.active[0],
    par: 1,
    bonus: 4,
  },
  {
    title: "Foam festival",
    goal: "Fire three foam balls.",
    hint: "Hose a compressor to the launcher. A lower trigger fires more often.",
    setup: [p("airlauncher", 685, 478)],
    stock: { compressor: 1 },
    win: (r) => (r.air.shots.get(0) ?? 0) >= 3,
    par: 1,
    bonus: 5,
  },
  {
    title: "Pressure alarm",
    goal: "Ring the bell as pressure rises to the trigger.",
    hint: "Hose a compressor to a pressure switch and wire the switch to the bell.",
    setup: [p("bell", 821, 272)],
    stock: { pressureswitch: 1, compressor: 1 },
    win: (r) => alarm(r, 0),
    par: 2,
    bonus: 4,
  },
  {
    title: "One breath band",
    goal: "Whistle and inflate the balloon past 70% together.",
    hint: "Connect a splitter to both parts and supply it with one compressor.",
    setup: chorus().slice(2),
    stock: { airsplit: 1, compressor: 1 },
    win: (r) => r.circuit.active[0] && r.air.pressure(1) > 0.7,
    par: 2,
    bonus: 6,
  },
];
export const airDiscoveries: Discovery[] = [
  {
    id: "airlift",
    kind: "airpiston",
    title: "A spring of air",
    goal: "Lift the crate with compressed air.",
    hint: "Connect the compressor to the piston with an Air hose.",
    why: "Pressure pushes on the plate. The crate rises when the push beats its weight.",
    start: () => [p("compressor", 118, 282), ...lift()],
    solved: (r, ps) =>
      r.parts.some((p, i) => p.kind === "airpiston" && up(r, i, ps)),
  },
  {
    id: "reserve",
    kind: "airtank",
    title: "Save a breath",
    goal: "Spin the motor without a compressor.",
    hint: "In the tank’s Advanced controls raise Starting air to 100%.",
    why: "A tank stores compressed air. The motor slows down as the air escapes.",
    start: () => {
      const ps = reserve();
      ps[0].initialAir = 0;
      return ps;
    },
    solved: (r) =>
      r.parts.some((_, i) => spin(r, i)) &&
      !r.parts.some((q) => q.kind === "compressor"),
  },
  {
    id: "twins",
    kind: "airsplit",
    title: "Share the wind",
    goal: "Spin both rotors at once.",
    hint: "Add another Air hose from the splitter to the lower motor.",
    why: "Air can travel along two paths. Both branches share the supply.",
    start: () => [source(), hose(p("airsplit", 372, 282), 2), ...pair()],
    solved: (r) =>
      r.parts.some(
        (q) =>
          q.kind === "airsplit" &&
          q.links?.filter((l) => l.type === "air" && spin(r, l.to)).length ===
            2,
      ),
  },
  {
    id: "airlight",
    kind: "airvalve",
    title: "A twist of light",
    goal: "Open the valve to light the bulb.",
    hint: "During Play tap the closed valve between the compressor and motor.",
    why: "The air spins an axle. A belt spins the generator to make electricity.",
    start: () => {
      const ps = power();
      ps[1].reverse = true;
      return ps;
    },
    solved: (r) =>
      r.parts.some(
        (q, i) =>
          q.kind === "airvalve" &&
          r.circuit.active[i] &&
          q.links?.some(
            (l) =>
              l.type === "air" &&
              spin(r, l.to) &&
              [...(r.motors.drives.get(l.to)?.keys() ?? [])].some(
                (j) =>
                  r.parts[j].kind === "generator" &&
                  r.parts[j].links?.some(
                    (w) =>
                      w.type === "wire" &&
                      r.parts[w.to].kind === "lamp" &&
                      r.power.carriesCurrent(j, w.to),
                  ),
              ),
          ),
      ),
  },
  {
    id: "exhale",
    kind: "inflatable",
    title: "Breathe out",
    goal: "Let the balloon grow past 40%, then vent it.",
    hint: "Press Play. Wait for 41% or more, then tap the balloon.",
    why: "Air inside stretches the skin. Opening the vent lets air escape and the skin contracts.",
    start: () => [source(), p("inflatable", 641, 322)],
    solved: (r) => r.air.ventedAboveTarget.size > 0,
  },
  {
    id: "quickshot",
    kind: "airlauncher",
    title: "Rapid fire",
    goal: "Fire three foam balls in the first second.",
    hint: "Lower Trigger pressure to 25% under Advanced.",
    why: "A lower trigger lets the launcher fire sooner. Each shot has less push.",
    start: pop,
    solved: (r) =>
      r.ticks <= 120 && [...r.air.shots.values()].some((n) => n >= 3),
  },
  {
    id: "whistle",
    kind: "airwhistle",
    title: "Whistle stop",
    goal: "Send air to the silent whistle.",
    hint: "Start a second Air hose at the splitter and tap the whistle.",
    why: "A stream of air makes the air inside the whistle vibrate. Those vibrations make sound.",
    start: () => [
      source(),
      hose(p("airsplit", 358, 282), 3),
      ...chorus().slice(2),
    ],
    solved: (r) =>
      r.parts.some((p, i) => p.kind === "airwhistle" && r.circuit.active[i]),
  },
  {
    id: "ready",
    kind: "pressureswitch",
    title: "Ready to ring",
    goal: "Use air pressure to signal the bell.",
    hint: "Start a Signal wire at the pressure switch and tap the bell.",
    why: "The switch waits until pressure reaches the trigger before sending a signal.",
    start: () => {
      const ps = signal();
      delete ps[2].links;
      return ps;
    },
    solved: (r) => alarm(r),
  },
];
