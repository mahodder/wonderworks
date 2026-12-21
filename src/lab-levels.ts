import { part as p, type Part } from "./registry.ts";
import type { Level, Puzzle } from "./levels.ts";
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
const labs: Puzzle[] = [];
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
  labs.push({ title, goal, hint, setup, stock, win, par, bonus });
}
lab(
  "Seeing red",
  "Send only red light to the colour sensor.",
  "Put a red filter in the white beam. Which colour comes out on the other side?",
  [light(100, 300), eye(870, 300, 0)],
  { filter: 1, mirror: 2 },
  powered(1),
);
lab(
  "Newton’s test",
  "Bend the blue ray a second time to reach the blue sensor.",
  "Follow the blue ray below the green sensor. Put a second prism in its path with the tip pointing up.",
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
  "Mix all three laser beams to send white light to the sensor.",
  "Place the RGB combiner across all three beams. Point its arrow towards the sensor.",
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
  "Guide the beam around the wall to the laser eye.",
  "Use one mirror to turn the beam down before the wall. Where should a second mirror turn it right?",
  [light(100, 130), p("wall", 520, 166, 0, 40, 330), p("receiver", 850, 456)],
  { mirror: 3, splitter: 1 },
  powered(2),
  2,
);
lab(
  "Twin spectra",
  "Send red light to both outer sensors and white light to the middle one.",
  "Put a diffraction grating in the beam. Look for a rainbow on each side. Which colour bends the most?",
  [light(90, 300), eye(810, 105, 0), eye(810, 300, 3), eye(810, 495, 0)],
  { grating: 1, prism: 2 },
  powered(1, 2, 3),
);
lab(
  "Through the wall",
  "Get blue light past the wall to the blue sensor.",
  "Put one end of the optical fibre in the beam. Place the other just left of the sensor. Check which way its arrow points.",
  [light(100, 150, 2), p("wall", 500, 300, 0, 38, 600), eye(880, 414, 2)],
  { fibre: 2, lens: 1 },
  powered(2),
  2,
);
lab(
  "Dimmer dial",
  "Send 20% to 30% of the laser’s light to the light switch.",
  "Add a second polarising filter in the beam. In Properties, set its Polarisation to 45°. How much light gets through?",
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
  "Bounce the beam back to the laser eye below it.",
  "Place a concave mirror on the right. Move it down a little so the beam hits the top half.",
  [light(145, 190), p("receiver", 365, 360)],
  { concave: 1, convex: 1 },
  powered(1),
);
lab(
  "Glass elevator",
  "Use glass to shift the beam up to the laser eye.",
  "Place a glass block in the beam. Turn it 45° anticlockwise. Watch where the beam leaves the glass.",
  [light(80, 330), p("receiver", 859, 282)],
  { glassblock: 2 },
  powered(1),
  2,
);
lab(
  "Floodlights",
  "Light all three switches with one flashlight.",
  "Place the flashlight on the left and aim it at the middle switch. Try changing Cone width in Properties.",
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
  "Use wind power to spin the motor through a full turn.",
  "Aim an air jet up at a windmill. Run a drive belt from the windmill to the generator. The generator is already wired to the motor.",
  [wire(p("generator", 535, 255), 1), p("motor", 800, 255)],
  { windmill: 1, wind: 1, fan: 1 },
  (r) => r.circuit.spin.has(0) && Math.abs(r.parts[1].a) > 360,
  2,
  8,
);
lab(
  "Stored spark",
  "Charge a capacitor to ring the bell.",
  "Wire Battery → Capacitor → Bell. Watch the bars fill up. Why is there a delay before the bell rings?",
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
  "Use an electromagnet to lift the steel ball above the high platform.",
  "Wire a battery to the electromagnet. Put it just above the ball. If the pull is too weak, move it closer.",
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
  "Run a wire from a battery to a resistor. Wire the resistor to the fuse. The resistor reduces the current.",
  [wire({ ...p("fuse", 572, 260), strength: 0.6 }, 1), p("lamp", 800, 260)],
  { battery: 1, resistor: 1, ammeter: 1 },
  (r) => r.circuit.active[1] && !r.power.blown.has(0) && r.power.volts[0] > 0,
  2,
);
lab(
  "Double voltage",
  "Make the voltmeter read 20 volts.",
  "Wire Battery → Transformer → Voltmeter. A battery gives 10 volts. What setting for Turns ratio will double that?",
  [p("voltmeter", 807, 290)],
  { battery: 1, transformer: 1, resistor: 1 },
  (r) => Math.abs(r.power.volts[0] - 20) < 0.1,
  2,
);
lab(
  "Jump the gap",
  "Make a spark jump to the copper strip and ring the bell.",
  "Wire a battery to the lightning generator. Move the generator close enough for a spark to reach the strip.",
  [wire(p("copper", 625, 315), 1), p("bell", 838, 315)],
  { battery: 1, tesla: 1 },
  (r) => r.rings.has(1) && r.power.arcs.size > 0,
  2,
);
lab(
  "Copper bridge",
  "Join the two copper strips to light the bulb.",
  "Lay another strip across the gap. Make sure it touches both ends. Can you light the bulb without adding a wire?",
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
  "Keep a marble in orbit around the planet for six seconds.",
  "Place the marble above the planet, about two planet widths from its centre. Try moving it closer or further away.",
  [p("planet", 500, 300)],
  { marble: 1 },
  (r) => r.ticks >= 720 && (r.science.orbitTicks.get(1) ?? 0) >= 720,
  1,
  8,
);
lab(
  "Escape velocity",
  "Guide the marble past the black hole to the bottom right of the board.",
  "Put a wormhole below the marble. Place its partner near the right edge, below the middle of the board.",
  [p("blackhole", 390, 316), p("marble", 390, 128)],
  { wormhole: 2, fan: 2, wind: 1 },
  (r) => !r.gone.has(1) && r.parts[1].x > 860 && r.parts[1].y > 300,
  2,
);
lab(
  "Endless encore",
  "Send one marble past the sensor eight times to ring the bell.",
  "The sensor looks to the right. Put a wormhole in the marble’s path below the sensor. Where should its partner go to start the next pass?",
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
