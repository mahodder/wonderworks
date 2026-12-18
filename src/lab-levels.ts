import { part as p, type Part } from "./registry.ts";
import type { Level } from "./levels.ts";
const wire = (a: Part, ...ids: number[]) => ({
  ...a,
  links: ids.map((to) => ({ type: "wire" as const, to })),
});
const eye = (x: number, y: number, band: number) => ({
  ...p("colorsensor", x, y),
  band,
});
const light = (x: number, y: number, band = 3) => ({
  ...p("laser", x, y),
  band,
});
const powered =
  (...ids: number[]): Level["win"] =>
  (r) =>
    ids.every((i) => r.circuit.active[i]);
const labs: Level[] = [];
export const labHints: string[] = [];
function lab(
  title: string,
  goal: string,
  hint: string,
  setup: Part[],
  stock: Level["stock"],
  win: Level["win"],
  par = 1,
  bonus = 5,
) {
  labs.push({ title, goal, setup, stock, win, par, bonus });
  labHints.push(hint);
}
lab(
  "Seeing red",
  "Show only red to the sensor.",
  "Put the red filter between the white source and the target.",
  [light(100, 300), eye(870, 300, 0)],
  { filter: 1, mirror: 2 },
  powered(1),
);
lab(
  "Newton’s test",
  "Bend the isolated blue ray again to light the blue sensor.",
  "Place a second upright prism where the blue ray passes below the green target.",
  [
    light(82, 112),
    { ...p("prism", 224, 112), strength: 1.9 },
    eye(602, 159, 0),
    eye(602, 247, 1),
    eye(748, 517, 2),
  ],
  { prism: 1, filter: 1 },
  (r) =>
    r.circuit.active[4] &&
    r.actions.rays.filter((a) => r.parts[a.target]?.kind === "prism").length >=
      2,
);
lab(
  "Three into one",
  "Mix all three lasers into one white beam.",
  "Centre the tall RGB combiner across all three parallel rays, arrow pointing right.",
  [
    light(100, 245, 0),
    light(100, 300, 1),
    light(100, 355, 2),
    eye(840, 300, 3),
  ],
  { combiner: 1, mirror: 1 },
  powered(3),
);
lab(
  "Mirror maze",
  "Route light around the wall to the eye.",
  "Turn down before the wall. Turn right at the height of the eye.",
  [light(100, 130), p("wall", 520, 166, 0, 40, 330), p("receiver", 850, 456)],
  { mirror: 3, splitter: 1 },
  powered(2),
  2,
);
lab(
  "Twin spectra",
  "Catch red above and below a white centre.",
  "The grating makes a central beam and a rainbow on either side. Red bends the farthest.",
  [light(90, 300), eye(810, 105, 0), eye(810, 300, 3), eye(810, 495, 0)],
  { grating: 1, prism: 2 },
  powered(1, 2, 3),
);
lab(
  "Through the wall",
  "Carry blue light through the barrier to the blue target.",
  "Put one fibre end across the beam. Place its partner just left of the eye.",
  [light(100, 150, 2), p("wall", 500, 300, 0, 38, 600), eye(880, 414, 2)],
  { fibre: 2, lens: 1 },
  powered(2),
  2,
);
lab(
  "Dimmer dial",
  "Feed the switch between 20% and 30% light.",
  "Insert a second polariser. Set its polarisation to 45° relative to the first.",
  [
    light(100, 300),
    p("polarizer", 300, 300),
    { ...p("photocell", 835, 300), strength: 0.2 },
  ],
  { polarizer: 1, splitter: 1 },
  (r) =>
    r.circuit.active[2] &&
    r.actions.rays.some((a) => a.target === 2 && a.energy <= 0.3),
);
lab(
  "Return to sender",
  "Bounce light back into the lower sensor.",
  "Move the concave mirror slightly below the laser so the ray hits the top half.",
  [light(145, 190), p("receiver", 365, 360)],
  { concave: 1, convex: 1 },
  powered(1),
);
lab(
  "Glass elevator",
  "Shift the beam up through glass to the eye.",
  "Rotate a glass block counterclockwise by 45° and centre it on the beam.",
  [light(80, 330), p("receiver", 859, 282)],
  { glassblock: 2 },
  powered(1),
  2,
);
lab(
  "Floodlights",
  "Light all three targets with a single torch.",
  "Centre your flashlight at the left, facing right. Adjust cone width in Properties.",
  [
    p("photocell", 805, 154),
    p("photocell", 805, 300),
    p("photocell", 805, 446),
  ],
  { flashlight: 1, splitter: 1 },
  powered(0, 1, 2),
);
lab(
  "Harvest the wind",
  "Use the generator to turn the motor one full turn.",
  "Link the windmill to the generator with a drive belt. Put an air jet beneath the blades.",
  [wire(p("generator", 535, 255), 1), p("motor", 800, 255)],
  { windmill: 1, wind: 1, fan: 1 },
  (r) => r.circuit.spin.has(0) && Math.abs(r.parts[1].a) > 360,
  2,
  8,
);
lab(
  "Stored spark",
  "Charge the capacitor and ring the bell after a delay.",
  "Wire the battery to the capacitor, then wire the capacitor to the bell.",
  [p("bell", 750, 275)],
  { battery: 1, capacitor: 1, resistor: 1 },
  (r) =>
    r.rings.has(0) &&
    r.parts.some(
      (q, i) =>
        q.kind === "capacitor" &&
        r.power.charge[i] >= 5 &&
        q.links?.some((l) => l.type === "wire" && l.to === 0),
    ),
  2,
);
lab(
  "Magnetic crane",
  "Lift the steel ball above the striped platform.",
  "Put an electromagnet directly above the ball, close enough to lift it. Wire power to the coil.",
  [p("steel", 500, 424), p("platform", 500, 462), p("platform", 270, 295)],
  { electro: 1, battery: 1, cell: 1 },
  (r) =>
    r.parts[0].y < 280 &&
    r.parts.some((q, i) => q.kind === "electro" && r.circuit.active[i]),
  2,
);
lab(
  "Save the fuse",
  "Light the bulb without blowing the 0.6 A fuse.",
  "A battery supplies 10 V. Use a resistor before the fuse to halve the current.",
  [wire({ ...p("fuse", 572, 260), strength: 0.6 }, 1), p("lamp", 800, 260)],
  { battery: 1, resistor: 1, ammeter: 1 },
  (r) => r.circuit.active[1] && !r.power.blown.has(0) && r.power.volts[0] > 0,
  2,
);
lab(
  "Double voltage",
  "Make the voltmeter read 20 V.",
  "Feed a transformer from a battery and connect its output to the meter.",
  [p("voltmeter", 807, 290)],
  { battery: 1, transformer: 1, resistor: 1 },
  (r) => Math.abs(r.power.volts[0] - 20) < 0.1,
  2,
);
lab(
  "Jump the gap",
  "Send a lightning pulse into the copper strip to ring the bell.",
  "Place the lightning generator near the strip and wire a battery to the generator.",
  [wire(p("copper", 625, 315), 1), p("bell", 838, 315)],
  { battery: 1, tesla: 1 },
  (r) => r.rings.has(1) && r.power.arcs.size > 0,
  2,
);
lab(
  "Copper bridge",
  "Light the bulb by joining the two copper contacts.",
  "Bridge the gap with a horizontal strip that touches both ends. No extra wire needed.",
  [
    wire(p("battery", 112, 293), 1),
    p("copper", 330, 293),
    wire(p("copper", 574, 293), 3),
    p("lamp", 830, 293),
  ],
  { copper: 1, beam: 1 },
  powered(3),
);
lab(
  "Orbital holiday",
  "Keep a marble in orbit for six seconds.",
  "Put the marble about two planet widths from the centre. Keep Start in orbit enabled.",
  [p("planet", 500, 300)],
  { marble: 1 },
  (r) => r.ticks >= 720 && (r.science.orbitTicks.get(1) ?? 0) >= 720,
  1,
  8,
);
lab(
  "Escape velocity",
  "Save the marble from the black hole and reach the far right.",
  "Place a wormhole under the marble and its partner near the right edge.",
  [p("blackhole", 390, 316), p("marble", 390, 128)],
  { wormhole: 2, fan: 2, wind: 1 },
  (r) => !r.gone.has(1) && r.parts[1].x > 860 && r.parts[1].y > 300,
  2,
);
lab(
  "Endless encore",
  "Pass the sensor eight times with one marble.",
  "Loop the falling marble with wormholes above and below the sensor. The sensor looks to the right.",
  [
    p("marble", 500, 155),
    wire(p("sensor", 385, 315, 90), 2),
    wire({ ...p("counter", 761, 335), delay: 8 }, 3),
    p("bell", 890, 249),
  ],
  { wormhole: 2, plank: 2, portal: 2 },
  (r) => r.rings.has(3) && r.circuit.count[2] >= 8,
  2,
  12,
);
export { labs };
