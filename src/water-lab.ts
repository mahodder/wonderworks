import { part as p, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";
import type { Puzzle } from "./levels.ts";
import type { Discovery } from "./discoveries.ts";

const wire = (part: Part, ...targets: number[]): Part => ({
  ...part,
  links: targets.map((to) => ({ type: "wire", to })),
});
const feed = (x: number, y: number, to: number, autoFill = false): Part => ({
  ...p("pump", x, y),
  ...(autoFill ? { autoFill: true } : {}),
  links: [{ type: "hose", to }],
});
const marker = (x: number, y: number, to: number) =>
  wire(p("levelsensor", x, y), to);
const lamp = (x: number, y: number) => p("lamp", x, y);
const bell = (x: number, y: number) => p("bell", x, y);
function rain(): Part[] {
  return [
    wire(p("battery", 175, 296), 1),
    wire(p("watercontact", 495, 296), 2),
    lamp(820, 296),
    p("pump", 495, 90),
    p("drain", 495, 500),
  ];
}
function refill(): Part[] {
  return [
    feed(315, 117, 1, true),
    { ...p("tank", 655, 309), open: true, drainRate: 4 },
    p("drain", 655, 513),
    wire(p("battery", 145, 310), 0),
    marker(658, 311, 5),
    bell(855, 183),
  ];
}
function low(): Part[] {
  return [
    feed(300, 140, 1),
    { ...p("basin", 647, 322, 0, 280, 174), open: true, drainRate: 4 },
    { ...marker(585, 300, 0), reverse: true },
    wire(p("battery", 120, 326), 0),
    p("duck", 700, 360),
    p("drain", 647, 514),
  ];
}
function chimes(): Part[] {
  return [
    feed(141, 122, 1),
    p("tank", 446, 320, 0, 208, 236),
    ...[395, 309, 226].map((y, i) => marker(450, y, i + 5)),
    p("drum", 791, 430),
    p("chimes", 791, 292),
    bell(791, 148),
  ];
}
export const waterLabMachines = [
  { title: "Rain light", parts: rain() },
  { title: "Rising notes", parts: chimes() },
  { title: "Refill station", parts: refill() },
  { title: "Duck on duty", parts: low() },
];

function connected(r: Run, i: number, to: number) {
  return r.circuit.sources[to].includes(i);
}
function lit(r: Run) {
  return r.parts.some(
    (p, i) =>
      p.kind === "watercontact" &&
      r.waterControls.splashed(i, r.ticks) &&
      p.links?.some(
        (l) =>
          l.type === "wire" &&
          r.parts[l.to].kind === "lamp" &&
          r.power.carriesCurrent(i, l.to),
      ),
  );
}
function rang(r: Run) {
  return r.waterControls.alarms.size > 0;
}
function filled(r: Run) {
  return r.parts.some(
    (p, i) =>
      p.kind === "pump" &&
      p.autoFill &&
      r.waterControls.stopped.has(i) &&
      r.waterControls.starts.has(i) &&
      p.links?.some(
        (l) =>
          (l.type === "tube" || l.type === "hose") &&
          !r.plumbing.streams.has(l) &&
          (r.reservoirs.level(l.to) ?? 0) >= 0.65 &&
          (r.reservoirs.level(l.to) ?? 0) <= 0.85,
      ),
  );
}

export const waterLabPuzzles: Puzzle[] = [
  {
    title: "Rain switch",
    goal: "Light the bulb with a splash on the copper pads.",
    hint: "Aim the pump at the blue drop. Wire a battery to the Water contact. The pads already lead to the bulb.",
    setup: [
      wire(p("watercontact", 500, 310), 1),
      lamp(815, 310),
      p("drain", 500, 500),
    ],
    stock: { battery: 1, pump: 1 },
    par: 2,
    bonus: 4,
    win: lit,
  },
  {
    title: "High tide",
    goal: "Ring the bell when the tank is at least half full.",
    hint: "Place a Water level sensor just above the middle of the tank. Run a Signal wire to the bell.",
    setup: [feed(130, 107, 1), p("tank", 510, 315), bell(837, 205)],
    stock: { levelsensor: 1 },
    par: 1,
    bonus: 5,
    win: (r) =>
      rang(r) &&
      (r.reservoirs.level(1) ?? 0) >= 0.5 &&
      r.parts[3].y <= r.parts[1].y - 6,
  },
  {
    title: "Leave some room",
    goal: "Make an automatic pump stop with the tank 65–85% full.",
    hint: "Connect a pump straight to the tank with a hose. Switch on Auto-fill in the pump’s Properties.",
    setup: [p("tank", 675, 335)],
    stock: { pump: 1 },
    par: 1,
    bonus: 6,
    win: filled,
  },
  {
    title: "Splash relay",
    goal: "Use the first tank’s overflow to start the second pump and fill half the lower tank.",
    hint: "Place a Water contact below the nozzle. Wire a battery to its pads and the pads to the second pump.",
    setup: [
      feed(104, 83, 1),
      {
        ...p("tank", 291, 186),
        initialWater: 85,
        links: [{ type: "overflow", to: 2 }],
      },
      p("nozzle", 514, 240),
      feed(775, 180, 4),
      p("tank", 775, 412),
      p("drain", 514, 507),
    ],
    stock: { watercontact: 1, battery: 1 },
    par: 2,
    bonus: 7,
    win: (r) =>
      (r.reservoirs.level(4) ?? 0) >= 0.5 &&
      r.parts.some(
        (p, i) =>
          p.kind === "watercontact" &&
          r.waterControls.splashed(i, r.ticks) &&
          r.power.carriesCurrent(i, 3),
      ),
  },
  {
    title: "Keep it topped up",
    goal: "Use a low-water signal to start the pump, then stop it as the pool fills.",
    hint: "Place the sensor in the pool and choose Signal when water is below the marker. Wire it to the pump. Add a battery wire to the pump too.",
    setup: [feed(259, 140, 1), p("basin", 655, 342), p("drain", 655, 510)],
    stock: { levelsensor: 1, battery: 1 },
    par: 2,
    bonus: 7,
    win: (r) => lowStop(r, 0, 1),
  },
];
function lowStop(r: Run, pump: number, tank: number) {
  return (
    r.waterControls.lowStarts.has(pump) &&
    !r.circuit.active[pump] &&
    (r.reservoirs.level(tank) ?? 0) > 0.25 &&
    (r.reservoirs.stores.get(tank)?.received ?? 0) > 0 &&
    r.parts.some(
      (p, i) =>
        p.kind === "levelsensor" &&
        p.reverse &&
        r.waterControls.wet.has(i) &&
        connected(r, i, pump),
    )
  );
}

export const waterLabDiscoveries: Discovery[] = [
  {
    id: "rainlight",
    kind: "watercontact",
    title: "A drop of light",
    goal: "Use falling water to light the bulb through the Water contact.",
    hint: "Move the pump above the copper pads. Watch the blue drop.",
    why: "Water joins the two pads in this toy switch. The battery supplies the energy. Only try this in the game.",
    start: () => {
      const ps = rain();
      ps[3].x = 310;
      return ps;
    },
    solved: lit,
  },
  {
    id: "watermark",
    kind: "levelsensor",
    title: "Mark the tide",
    goal: "Ring a bell with a Water level sensor.",
    hint: "Drag the sensor inside the tank. Try it again higher up.",
    why: "The marker sends a signal when the rising water touches it. A higher mark takes longer to reach.",
    start: () => [
      feed(159, 105, 1),
      p("tank", 493, 327),
      marker(755, 328, 3),
      bell(833, 129),
    ],
    solved: rang,
  },
  {
    id: "autofill",
    kind: "pump",
    title: "Stop at three quarters",
    goal: "Make Auto-fill stop between 65% and 85%.",
    hint: "Open the pump’s Properties and turn on Auto-fill. Leave the drain closed.",
    why: "The pump counts drops travelling in the hose too. They finish filling the tank after the motor stops.",
    start: () => [feed(255, 142, 1), p("tank", 678, 340)],
    solved: filled,
  },
  {
    id: "lowwater",
    kind: "levelsensor",
    title: "Thirsty duck",
    goal: "Use a low-water signal to fill the duck’s pool and stop the pump.",
    hint: "Open the sensor’s Properties. Choose Signal when water is below the marker.",
    why: "When the water reaches the marker, the signal turns off. Open the drain to see the pump start again.",
    start: () => {
      const ps = low();
      ps[1].open = false;
      ps[2].reverse = false;
      return ps;
    },
    solved: (r) =>
      r.parts.some(
        (p, i) =>
          p.kind === "pump" &&
          p.links?.some(
            (l) =>
              (l.type === "tube" || l.type === "hose") &&
              r.parts[l.to].kind === "basin" &&
              lowStop(r, i, l.to),
          ),
      ),
  },
];
