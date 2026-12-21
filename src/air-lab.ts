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
    goal: "Fill the air tank to at least 80%.",
    hint: "Select the compressor and choose Connect parts → Air hose. Tap the tank. Watch the pressure rise.",
    setup: [p("airtank", 663, 291)],
    stock: { compressor: 1 },
    win: (r) => r.air.pressure(0) >= 0.8,
    par: 1,
    bonus: 4,
  },
  {
    title: "Lift on air",
    goal: "Use the air piston to lift the crate above the shelf.",
    hint: "Run an air hose from the compressor to the piston. Watch the plate under the crate as the pressure builds.",
    setup: [...lift(), p("platform", 855, 303, 0, 150, 20)],
    stock: { compressor: 1 },
    win: (r) => up(r, 0),
    par: 1,
    bonus: 5,
  },
  {
    title: "Double spin",
    goal: "Spin both air motors at the same time.",
    hint: "Run an air hose from the compressor to a splitter. Connect each outlet to a different motor.",
    setup: pair(),
    stock: { compressor: 1, airsplit: 1 },
    win: (r) => spin(r, 0) && spin(r, 1),
    par: 2,
    bonus: 4,
  },
  {
    title: "Stored spin",
    goal: "Spin the motor using only air stored in a tank.",
    hint: "Select the air tank and open Properties → Advanced. Set Starting air to 100%. Connect the tank to the motor with an air hose.",
    setup: [p("airmotor", 694, 300)],
    stock: { airtank: 1 },
    win: (r) => spin(r, 0),
    par: 1,
    bonus: 4,
  },
  {
    title: "A floating marble",
    goal: "Blow the marble higher than the shelf.",
    hint: "Connect a compressor to the air nozzle before you press Play. Watch what happens when the marble reaches the jet.",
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
    goal: "Fill the balloon to at least 90%.",
    hint: "Run an air hose from a compressor to the balloon. Watch the number rise as the balloon grows.",
    setup: [p("inflatable", 666, 300)],
    stock: { compressor: 1 },
    win: (r) => r.air.pressure(0) >= 0.9,
    par: 1,
    bonus: 4,
  },
  {
    title: "One tank, one tune",
    goal: "Play a note on the whistle using air from a tank.",
    hint: "Select the tank and open Properties → Advanced. Set Starting air to 100%. Run an air hose from the tank to the whistle.",
    setup: [p("airwhistle", 702, 345)],
    stock: { airtank: 1 },
    win: (r) => r.circuit.active[0],
    par: 1,
    bonus: 4,
  },
  {
    title: "Foam festival",
    goal: "Launch three foam balls.",
    hint: "Run an air hose from a compressor to the launcher. For faster shots, lower Trigger pressure in Properties → Advanced.",
    setup: [p("airlauncher", 685, 478)],
    stock: { compressor: 1 },
    win: (r) => (r.air.shots.get(0) ?? 0) >= 3,
    par: 1,
    bonus: 5,
  },
  {
    title: "Pressure alarm",
    goal: "Use a pressure switch to ring the bell as the air pressure rises.",
    hint: "Run an air hose from the compressor to the pressure switch. Run a signal wire from the switch to the bell.",
    setup: [p("bell", 821, 272)],
    stock: { pressureswitch: 1, compressor: 1 },
    win: (r) => alarm(r, 0),
    par: 2,
    bonus: 4,
  },
  {
    title: "One breath band",
    goal: "Keep the whistle sounding as the balloon fills past 70%.",
    hint: "Connect the compressor to an air splitter. Run one air hose to the whistle and another to the balloon.",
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
    goal: "Use the air piston to lift the crate more than 110 units.",
    hint: "Connect an Air hose from the compressor to the piston. Press Play and watch the plate under the crate.",
    why: "The compressor squeezes air into a small space. The air pushes up on the plate hard enough to lift the crate.",
    start: () => [p("compressor", 118, 282), ...lift()],
    solved: (r, ps) =>
      r.parts.some((p, i) => p.kind === "airpiston" && up(r, i, ps)),
  },
  {
    id: "reserve",
    kind: "airtank",
    title: "Save a breath",
    goal: "Spin the air motor without a compressor.",
    hint: "Select the air tank and open Properties → Advanced. Set Starting air to 100%. How long can the motor spin?",
    why: "The tank stores compressed air. As the air flows out, the pressure drops and the motor slows down.",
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
    goal: "Use one splitter to spin both air motors at once.",
    hint: "The top motor already has a hose. Run another Air hose from the splitter to the lower motor.",
    why: "The splitter gives air two paths to follow. Both motors share the air from one compressor.",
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
    goal: "Open the air valve to light the bulb.",
    hint: "Press Play. Tap the valve between the compressor and the motor. Which part does the belt turn?",
    why: "Air spins the motor. The belt turns the generator, which powers the bulb. What happens if you close the valve?",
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
    goal: "Fill the balloon past 40%, then let the air out.",
    hint: "Press Play. Wait until the balloon shows at least 41%. Tap it to open the vent.",
    why: "Air stretches the balloon as it fills. The vent lets air escape, so the balloon shrinks.",
    start: () => [source(), p("inflatable", 641, 322)],
    solved: (r) => r.air.ventedAboveTarget.size > 0,
  },
  {
    id: "quickshot",
    kind: "airlauncher",
    title: "Rapid fire",
    goal: "Launch three foam balls in the first second.",
    hint: "Select the launcher and open Properties → Advanced. Try setting Trigger pressure to 25%. How high do the balls go?",
    why: "The launcher needs less pressure before it fires. Each ball gets a smaller push, but the next one launches sooner.",
    start: pop,
    solved: (r) =>
      r.ticks <= 120 && [...r.air.shots.values()].some((n) => n >= 3),
  },
  {
    id: "whistle",
    kind: "airwhistle",
    title: "Whistle stop",
    goal: "Send air through the whistle to play a note.",
    hint: "Start a second Air hose at the splitter. Tap the whistle. Can you keep the balloon connected too?",
    why: "Air flowing through the whistle makes the air inside it vibrate. Those tiny movements make the sound.",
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
    goal: "Use the pressure switch to ring the bell.",
    hint: "Run a signal wire from the pressure switch to the bell. Press Play and watch the tank fill.",
    why: "The switch sends a signal when the air pressure reaches the level you set. What would make the bell ring sooner?",
    start: () => {
      const ps = signal();
      delete ps[2].links;
      return ps;
    },
    solved: (r) => alarm(r),
  },
];
