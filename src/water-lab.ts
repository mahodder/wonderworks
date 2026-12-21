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
    hint: "Only try this in the game. Wire a battery to the water contact. Aim the pump at the blue drop between the pads.",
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
    hint: "Place a water level sensor inside the tank. Put its mark just above the middle. Run a signal wire from the sensor to the bell.",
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
    goal: "Use Auto-fill to leave the tank 65% to 85% full.",
    hint: "Run a hose straight from the pump to the tank. Turn on Auto-fill in the pump’s Properties. Watch the last few drops.",
    setup: [p("tank", 675, 335)],
    stock: { pump: 1 },
    par: 1,
    bonus: 6,
    win: filled,
  },
  {
    title: "Splash relay",
    goal: "Use the overflow to start the second pump. Fill the lower tank at least halfway.",
    hint: "Place a water contact below the nozzle. Wire Battery → Water contact → Water pump. Choose the pump that feeds the lower tank. Only try this in the game.",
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
    goal: "Use the sensor to start the pump when the water is low. Stop it as the pool fills.",
    hint: "Put the sensor in the pool. In Properties, choose Signal when water is below the marker. Wire both the sensor and a battery to the pump.",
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
    goal: "Use a drop on the water contact to light the bulb.",
    hint: "Only try this in the game. Move the pump above the copper pads. Where does the first drop land?",
    why: "A drop joins the two pads. Now power can flow from the battery to the bulb. Only try this in the game.",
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
    goal: "Use the water level sensor to ring the bell.",
    hint: "Drag the sensor’s centre mark inside the tank. Press Play. How high is the water when the bell rings?",
    why: "The sensor sends a signal when the water reaches the mark. Move the mark higher. Does the bell ring later?",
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
    goal: "Use Auto-fill to leave the tank 65% to 85% full.",
    hint: "Turn on Auto-fill in the pump’s Properties. Keep the drain closed. Watch the drops after the pump stops.",
    why: "The pump counts drops still in the hose. That’s why the water level keeps rising for a moment after the pump stops.",
    start: () => [feed(255, 142, 1), p("tank", 678, 340)],
    solved: filled,
  },
  {
    id: "lowwater",
    kind: "levelsensor",
    title: "Thirsty duck",
    goal: "Use the sensor to start and stop the pump as the duck’s pool fills.",
    hint: "Open the sensor’s Properties. Choose Signal when water is below the marker. Watch the duck as the water rises.",
    why: "The pump runs while the water is below the mark. When the water reaches it, the signal stops. Try opening the drain.",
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
