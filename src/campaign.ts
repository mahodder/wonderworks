import type { Level, Puzzle } from "./levels.ts";
import { part as p, type Part } from "./registry.ts";
export const chapters: Record<number, string> = {
  0: "The apprentice",
  5: "Workshop essentials",
  13: "Rolling along",
  18: "Strings attached",
  23: "Animal antics",
  28: "Full steam ahead",
  33: "Electric dreams",
  39: "Clockwork tower",
  45: "Grand finale",
  50: "Light laboratory",
  55: "Optical engineering",
  60: "Power workshop",
  67: "Gravity and motion",
  70: "Water Works",
  75: "Fill and spill",
  80: "Water and wires",
  85: "Hydraulic workshop",
  90: "Air Works",
  95: "Air inventions",
  100: "Factory Works",
  105: "Batch orders",
};
export const campaign: Puzzle[] = [];
function puzzle(
  title: string,
  goal: string,
  hint: string,
  setup: Part[],
  stock: Level["stock"],
  win: Level["win"],
  par = 1,
  bonus = 4,
) {
  campaign.push({ title, goal, hint, setup, stock, win, par, bonus });
}
const bell = (x = 500, y = 520) => p("bell", x, y),
  lamp = () => p("lamp", 800, 240);
const wire = (q: Part, ...dest: number[]) => ({
  ...q,
  links: dest.map((to) => ({ type: "wire" as const, to })),
});
const tether = (q: Part, to: number) => ({
  ...q,
  links: [{ type: "rope" as const, to }],
});
const lit: Level["win"] = (r) => r.circuit.active[0];
const ring: Level["win"] = (r) => r.rings.has(0);
const high: Level["win"] = (r) => r.parts[0].y < 150;
const catchIt: Level["win"] = (r) => r.caught.has(1);
const bin = () => p("bin", 500, 530, 0, 170);
puzzle(
  "Eight in the corner",
  "Roll the eight ball to the bell.",
  "Lower the right edge of a plank.",
  [bell(530), p("poolball", 260, 80)],
  { plank: 2, rail: 1 },
  ring,
);
puzzle(
  "Left field",
  "Send the baseball to the left bell.",
  "Lower the left edge of a plank.",
  [bell(470), p("baseball", 740, 80)],
  { plank: 2, ice: 1 },
  ring,
);
puzzle(
  "Hole in one",
  "Catch the golf ball in the basket.",
  "Use the basket opening as your target.",
  [bin(), p("golf", 250, 90)],
  { plank: 2, foam: 1 },
  catchIt,
);
puzzle(
  "Beach day",
  "Lift the beach ball above the top of the wall.",
  "Aim an air jet straight up.",
  [p("beach", 260, 450), p("wall", 550, 300, 0, 28, 300)],
  { fan: 1, bumper: 1 },
  high,
);
puzzle(
  "Pocket pair",
  "Catch both balls in the basket.",
  "Try mirror-image slopes.",
  [bin(), p("marble", 250, 80), p("marble", 750, 80)],
  { plank: 3, foam: 1 },
  (r) => r.caught.has(1) && r.caught.has(2),
  2,
);
puzzle(
  "Up on a string",
  "Free the balloon and sound the bell.",
  "Power scissors when their ring turns green.",
  [bell(500, 80), tether(p("balloon", 500, 420), 2), p("platform", 500, 550)],
  { scissors: 1, battery: 1, timer: 1 },
  ring,
  2,
);
puzzle(
  "Pendulum drop",
  "Cut the weight loose to strike the bell.",
  "Cross the rope with scissors and wire a timer to them.",
  [bell(), tether(p("counterweight", 500, 300), 2), p("platform", 500, 95)],
  { scissors: 1, timer: 1 },
  ring,
  2,
);
puzzle(
  "Double snip",
  "Free both loads from their ropes.",
  "Use one battery with two output wires.",
  [
    p("platform", 500, 60, 0, 480),
    tether(p("wood", 300, 350), 0),
    tether(p("steel", 700, 350), 0),
  ],
  { scissors: 2, battery: 1 },
  (r) => !r.actions.ropes.size,
  3,
);
puzzle(
  "Hoist away",
  "Start a rope on a winch. Raise the crate above the marker.",
  "Place the winch high and connect its rope to the crate.",
  [p("crate", 460, 510), p("platform", 800, 150)],
  { winch: 1, plank: 1 },
  high,
  1,
  5,
);
puzzle(
  "On the rebound",
  "Stretch a spring to lift the weight above the marker.",
  "Put a beam overhead. Start a spring there and shorten its length in Properties.",
  [p("wood", 460, 500), p("platform", 800, 150)],
  { beam: 1 },
  high,
  1,
  5,
);
puzzle(
  "Cheese delivery",
  "Drop the cheese on the cat.",
  "Cheese can roll or slide down a ramp.",
  [p("cat", 510, 565), p("cheese", 220, 75)],
  { plank: 2, ice: 1 },
  (r) => r.circuit.hits.has(0),
);
puzzle(
  "The mouse trail",
  "Bring the mouse to the pressure plate.",
  "Lure the mouse past the plate.",
  [
    lamp(),
    wire(p("plate", 700, 585), 0),
    p("mouse", 120, 570),
    wire(p("battery", 900, 425), 0),
  ],
  { cheese: 1, rail: 1 },
  lit,
  1,
  6,
);
puzzle(
  "Duck pond",
  "Keep the duck afloat in water for two seconds.",
  "Place the surface of a pool below the duck.",
  [p("duck", 500, 250)],
  { pool: 1, raft: 1 },
  (r) =>
    r.ticks >= 240 &&
    r.parts[0].y < 450 &&
    r.parts.some(
      (q) =>
        q.kind === "pool" &&
        Math.abs(q.y - r.parts[0].y) < q.h / 2 + 20 &&
        Math.abs(q.x - r.parts[0].x) < q.w / 2,
    ),
);
puzzle(
  "A ball of yarn",
  "Deliver the yarn to the sleeping cat across the wall.",
  "Use a matching pair of portals.",
  [p("cat", 815, 565), p("yarn", 150, 80), p("wall", 500, 300, 0, 30, 590)],
  { portal: 2, rail: 1 },
  (r) => r.circuit.hits.has(0),
  2,
);
puzzle(
  "Duck lift",
  "Send the duck above the high shelf.",
  "A tall gravity zone can reverse the fall.",
  [p("duck", 380, 440), p("platform", 780, 150)],
  { teapot: 1, gravity: 1 },
  high,
);
puzzle(
  "Boiling point",
  "Turn the turbine to light the bulb.",
  "Steam rises from the spout, right of center.",
  [lamp(), wire(p("turbine", 450, 240), 0)],
  { teapot: 1, plank: 1 },
  lit,
);
puzzle(
  "Dry wick",
  "Extinguish the candle with falling water.",
  "Place a pump directly over the candle.",
  [p("candle", 420, 460)],
  { pump: 1, pipe: 1 },
  (r) => r.actions.wet.has(0),
);
puzzle(
  "Through the grate",
  "Fill the bucket below the mesh.",
  "Aim a pump through the mesh. Keep it running until water reaches the rim.",
  [{ ...p("bucket", 500, 515), fixed: true }, p("mesh", 500, 320)],
  { pump: 1, pipe: 1 },
  (r) => r.reservoirs.level(0)===1,
);
puzzle(
  "Wind farm",
  "Spin the windmill to drive the generator.",
  "Put wind across the vanes.",
  [
    lamp(),
    { ...p("windmill", 280, 240), links: [{ type: "drive", to: 2 }] },
    wire(p("generator", 520, 240), 0),
  ],
  { wind: 1, fan: 1 },
  lit,
);
puzzle(
  "Steam bridge",
  "Link a turbine to a generator. Power the lamp.",
  "Start a drive belt on the turbine, then wire the generator to the lamp.",
  [lamp(), p("teapot", 250, 480)],
  { turbine: 1, generator: 1 },
  (r) =>
    lit(r) &&
    r.circuit.spin.has(r.parts.findIndex((q) => q.kind === "generator")),
  2,
);
puzzle(
  "Light path",
  "Shine a laser on the eye to open the circuit.",
  "Match the height of the eye.",
  [lamp(), wire(p("receiver", 600, 240), 0), wire(p("battery", 900, 425), 0)],
  { laser: 1, plate: 1 },
  lit,
);
puzzle(
  "Patience",
  "Keep the relay powered for two seconds.",
  "A charged battery supplies steady power while it lasts.",
  [
    lamp(),
    wire({ ...p("relay", 460, 240), delay: 2 }, 0),
    wire(p("battery", 900, 425), 0),
  ],
  { battery: 1, timer: 1 },
  lit,
  1,
  3,
);
puzzle(
  "One or the other",
  "Power exactly one of the two relays.",
  "Wire a single relay to a battery.",
  [
    lamp(),
    wire(p("xor", 615, 240), 0),
    wire(p("relay", 390, 150), 1),
    wire(p("relay", 390, 350), 1),
    wire(p("battery", 900, 425), 0),
  ],
  { battery: 2 },
  (r) => lit(r) && r.circuit.active[1],
);
puzzle(
  "Sticky signal",
  "Latch a short pulse to keep the lamp on.",
  "Feed the pulse unit from a battery.",
  [
    lamp(),
    wire(p("latch", 590, 240), 0),
    wire({ ...p("pulse", 390, 240), delay: 0.2 }, 1),
    wire(p("battery", 900, 425), 0),
  ],
  { battery: 1, button: 1 },
  (r) => r.ticks > 90 && lit(r) && r.circuit.active[1] && !r.circuit.active[2],
);
puzzle(
  "After dark",
  "Block the beam to light the lamp.",
  "A solid wall can interrupt the light.",
  [
    lamp(),
    wire(p("not", 650, 240), 0),
    wire(p("receiver", 480, 240), 1),
    p("laser", 110, 240),
    wire(p("battery", 900, 425), 0),
  ],
  { wall: 1, crate: 1 },
  (r) => r.ticks > 90 && lit(r) && !r.circuit.active[2],
);
puzzle(
  "Alternating current",
  "Switch the flip-flop on, off and on again. Count two rising edges.",
  "Make the clock alternate fast enough for three rising edges.",
  [
    lamp(),
    wire({ ...p("counter", 600, 240), delay: 2 }, 0),
    wire(p("toggle", 390, 240), 1),
    wire(p("battery", 900, 425), 0),
  ],
  { timer: 1, button: 1 },
  (r) => lit(r) && r.circuit.count[1] >= 2,
  1,
  6,
);
puzzle(
  "Clock hands",
  "Turn the flywheel with a drive belt.",
  "Connect a belt from the motor to the wheel.",
  [p("flywheel", 670, 285)],
  { motor: 1, gear: 2 },
  (r) => Math.abs(r.parts[0].a) > 360,
);
puzzle(
  "One way",
  "Turn the ratchet clockwise.",
  "Use a drive belt with forward motor power.",
  [p("ratchet", 660, 285)],
  { motor: 1, gear: 1 },
  (r) => r.parts[0].a > 210,
);
puzzle(
  "Gear train",
  "Mesh a motor with the gear to spin it backwards.",
  "Meshed rims reverse rotation.",
  [p("gear", 500, 300)],
  { motor: 1, gear: 2 },
  (r) => r.parts[0].a < -150,
);
puzzle(
  "High wire",
  "Power the bulb using a spinning generator.",
  "The generator needs a turning input.",
  [lamp(), wire(p("generator", 560, 240), 0)],
  { motor: 1, rotor: 1 },
  lit,
);
puzzle(
  "Hammer time",
  "Drop a ball on the bass drum to ring the bell.",
  "Drop a golf ball on the drum.",
  [bell(820, 200), wire(p("drum", 500, 485), 0)],
  { golf: 1, cork: 1, plank: 1 },
  (r) => ring(r) && r.circuit.echoes.has(1),
);
puzzle(
  "Curtain call",
  "Strike the three chimes together.",
  "Drop three matching balls from equal heights.",
  [
    wire(p("chimes", 320, 440), 3),
    wire(p("chimes", 500, 440), 3),
    wire(p("chimes", 680, 440), 3),
    p("and", 810, 120),
  ],
  { marble: 3, wood: 1 },
  (r) => r.circuit.active[3] && r.circuit.echoes.size === 3,
  3,
);
puzzle(
  "Twin beams",
  "Illuminate both eyes to ring the bell.",
  "Match one beam to each eye.",
  [
    bell(850, 300),
    wire(p("and", 710, 300), 0),
    wire(p("receiver", 525, 155), 1),
    wire(p("receiver", 525, 445), 1),
  ],
  { laser: 2, battery: 1 },
  (r) => ring(r) && r.circuit.active[2] && r.circuit.active[3],
  2,
);
puzzle(
  "The big splash",
  "Put out both candles with water pumps.",
  "Center each pump above a wick.",
  [p("candle", 280, 490), p("candle", 720, 490)],
  { pump: 2, pipe: 2 },
  (r) => r.actions.wet.size === 2,
  2,
);
puzzle(
  "Air mail",
  "Send a balloon through the wall to ring the bell.",
  "Put a portal on the rising path and its partner below the bell.",
  [bell(800, 80), p("balloon", 150, 510), p("wall", 500, 300, 0, 28, 600)],
  { portal: 2, wind: 1 },
  ring,
  2,
);
puzzle(
  "Power duet",
  "Spin the turbine and windmill to power both lights.",
  "Steam turns one wheel and wind turns the other.",
  [
    p("lamp", 305, 90),
    p("lamp", 695, 90),
    wire(p("turbine", 305, 280), 0),
    { ...p("windmill", 695, 280), links: [{ type: "drive", to: 4 }] },
    wire(p("generator", 865, 280), 1),
  ],
  { teapot: 1, wind: 1, fan: 1 },
  (r) => lit(r) && r.circuit.active[1],
  2,
);
puzzle(
  "Festival lights",
  "Power the relay and light both eyes at once.",
  "Power the relay continuously while both eyes see light.",
  [
    lamp(),
    wire(p("and", 665, 240), 0),
    wire(p("receiver", 450, 120), 1),
    wire(p("receiver", 450, 360), 1),
    wire(p("relay", 460, 500), 1),
    wire(p("battery", 900, 425), 0),
  ],
  { laser: 2, battery: 1, timer: 1 },
  (r) => lit(r) && r.circuit.active[1],
  3,
);
