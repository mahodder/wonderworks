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
  45: "Working together",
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
  "Roll the eight ball into the bell.",
  "Slide a plank under the ball. Lower the right end to start the ball rolling towards the bell.",
  [bell(530), p("poolball", 260, 80)],
  { plank: 2, rail: 1 },
  ring,
);
puzzle(
  "Left field",
  "Send the baseball left to ring the bell.",
  "Place a plank below the baseball. Which end needs to be lower for the ball to roll left?",
  [bell(470), p("baseball", 740, 80)],
  { plank: 2, ice: 1 },
  ring,
);
puzzle(
  "Hole in one",
  "Land the golf ball in the basket.",
  "Tilt a plank towards the basket. If the ball flies past the rim, try a gentler slope.",
  [bin(), p("golf", 250, 90)],
  { plank: 2, foam: 1 },
  catchIt,
);
puzzle(
  "Beach day",
  "Lift the beach ball higher than the top of the wall.",
  "Put an air jet below the ball and aim it straight up. Try widening the jet if the ball slips sideways.",
  [p("beach", 260, 450), p("wall", 550, 300, 0, 28, 300)],
  { fan: 1, bumper: 1 },
  high,
);
puzzle(
  "Pocket pair",
  "Catch both marbles in the same basket.",
  "Put a plank under each marble. Tilt the planks towards each other so both marbles roll inwards.",
  [bin(), p("marble", 250, 80), p("marble", 750, 80)],
  { plank: 3, foam: 1 },
  (r) => r.caught.has(1) && r.caught.has(2),
  2,
);
puzzle(
  "Up on a string",
  "Free the balloon so it rises into the bell.",
  "Move the scissors onto the rope. Look for the green ring. Run a power wire from the battery to the scissors.",
  [bell(500, 80), tether(p("balloon", 500, 420), 2), p("platform", 500, 550)],
  { scissors: 1, battery: 1, timer: 1 },
  ring,
  2,
);
puzzle(
  "Cut and drop",
  "Cut the rope so the weight drops onto the bell.",
  "Place the scissors across the rope. Wire a timer to the scissors. When will the weight drop?",
  [bell(), tether(p("counterweight", 500, 300), 2), p("platform", 500, 95)],
  { scissors: 1, timer: 1 },
  ring,
  2,
);
puzzle(
  "Double snip",
  "Cut both ropes to free the two balls.",
  "Put scissors on each rope. Can you power both pairs of scissors with one battery?",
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
  "Lift the crate higher than the platform on the right.",
  "Put the winch near the top of the board. Start a rope at the winch and attach it to the crate.",
  [p("crate", 460, 510), p("platform", 800, 150)],
  { winch: 1, plank: 1 },
  high,
  1,
  5,
);
puzzle(
  "On the rebound",
  "Use a spring to lift the wooden ball higher than the platform.",
  "Put a steel beam high above the ball. Connect a spring from the beam to the ball. In the beam’s Properties, try a shorter Length.",
  [p("wood", 460, 500), p("platform", 800, 150)],
  { beam: 1 },
  high,
  1,
  5,
);
puzzle(
  "Cheese delivery",
  "Guide the cheese down to Milo.",
  "Place a plank below the cheese. Tilt the plank towards Milo. Will the cheese slide all the way?",
  [p("cat", 510, 565), p("cheese", 220, 75)],
  { plank: 2, ice: 1 },
  (r) => r.circuit.hits.has(0),
);
puzzle(
  "The mouse trail",
  "Lead the mouse onto the pressure plate to light the bulb.",
  "The mouse follows cheese. Try putting the cheese just beyond the plate.",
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
  "Keep the duck afloat for two seconds.",
  "Place water below the duck. Leave space for the duck to bob up and down without hitting the floor.",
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
  "Get the yarn ball past the wall to wake Milo.",
  "Place a portal below the yarn. Where should the second portal go so the yarn falls onto Milo?",
  [p("cat", 815, 565), p("yarn", 150, 80), p("wall", 500, 300, 0, 30, 590)],
  { portal: 2, rail: 1 },
  (r) => r.circuit.hits.has(0),
  2,
);
puzzle(
  "Duck lift",
  "Lift the duck higher than the shelf on the right.",
  "Place a gravity zone around the duck. Stretch it upwards so it keeps pushing the duck as it rises.",
  [p("duck", 380, 440), p("platform", 780, 150)],
  { teapot: 1, gravity: 1 },
  high,
);
puzzle(
  "Boiling point",
  "Use steam to spin the turbine and light the bulb.",
  "Steam rises from the teapot’s spout. Line up the spout with the turbine. Watch where the steam goes.",
  [lamp(), wire(p("turbine", 450, 240), 0)],
  { teapot: 1, plank: 1 },
  lit,
);
puzzle(
  "Dry wick",
  "Put out the candle with falling water.",
  "Aim a pump at the flame from above. If the drops miss, move the pump sideways.",
  [p("candle", 420, 460)],
  { pump: 1, pipe: 1 },
  (r) => r.actions.wet.has(0),
);
puzzle(
  "Through the grate",
  "Fill the bucket through the mesh deck.",
  "Place a pump above the deck. Water can pass through the mesh. Line up the stream with the bucket.",
  [{ ...p("bucket", 500, 515), fixed: true }, p("mesh", 500, 320)],
  { pump: 1, pipe: 1 },
  (r) => r.reservoirs.level(0)===1,
);
puzzle(
  "Wind farm",
  "Spin the windmill to light the bulb.",
  "Place the centre of the windmill inside a wind tunnel. Follow the belt from the windmill to the generator.",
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
  "Use steam to turn the generator and light the bulb.",
  "Put a turbine above the spout. Run a drive belt from the turbine to a generator. Wire the generator to the bulb.",
  [lamp(), p("teapot", 250, 480)],
  { turbine: 1, generator: 1 },
  (r) =>
    lit(r) &&
    r.circuit.spin.has(r.parts.findIndex((q) => q.kind === "generator")),
  2,
);
puzzle(
  "Light path",
  "Shine a laser on the laser eye to light the bulb.",
  "Put the laser to the left of the eye. Aim at its centre. The battery already powers the bulb.",
  [lamp(), wire(p("receiver", 600, 240), 0), wire(p("battery", 900, 425), 0)],
  { laser: 1, plate: 1 },
  lit,
);
puzzle(
  "Patience",
  "Keep the relay on for two seconds to light the bulb.",
  "The battery on the board powers the bulb. Add a battery and wire it to the relay. Watch how long the relay waits.",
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
  "Light the bulb by turning on just one relay.",
  "Wire a new battery to one relay. The XOR gate sends a signal only when exactly one relay is on.",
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
  "Keep the bulb lit after a short signal ends.",
  "Wire a new battery to Pulse. Watch the latch when the pulse ends. Does it remember the signal?",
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
  "Block the laser beam to light the bulb.",
  "Put a wall between the laser and the eye. What does the NOT gate do when the eye stops seeing light?",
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
  "On, off, on again",
  "Switch the flip-flop on, off and on again to light the bulb.",
  "Wire a timer to the flip-flop. Each pulse flips it to the other state. The count goes up each time the flip-flop switches on.",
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
  "Spin the heavy flywheel through a full turn.",
  "Run a drive belt from a motor to the flywheel. Watch a spot on the rim come back to the start.",
  [p("flywheel", 670, 285)],
  { motor: 1, gear: 2 },
  (r) => Math.abs(r.parts[0].a) > 360,
);
puzzle(
  "One way",
  "Turn the ratchet clockwise past 210°.",
  "Connect a drive belt from a motor to the ratchet. Start with the motor turning forwards.",
  [p("ratchet", 660, 285)],
  { motor: 1, gear: 1 },
  (r) => r.parts[0].a > 210,
);
puzzle(
  "Gear train",
  "Turn the gear anticlockwise past 150°.",
  "Turn on Snap. Move the motor until its rim touches the gear. Which way does each one spin?",
  [p("gear", 500, 300)],
  { motor: 1, gear: 2 },
  (r) => r.parts[0].a < -150,
);
puzzle(
  "High wire",
  "Spin the generator to light the bulb.",
  "The generator is already wired to the bulb. Connect a drive belt from a motor to the generator.",
  [lamp(), wire(p("generator", 560, 240), 0)],
  { motor: 1, rotor: 1 },
  lit,
);
puzzle(
  "Hammer time",
  "Hit the bass drum with a ball to ring the bell.",
  "Drop a golf ball onto the drum. Follow the wire to see how the beat reaches the bell.",
  [bell(820, 200), wire(p("drum", 500, 485), 0)],
  { golf: 1, cork: 1, plank: 1 },
  (r) => ring(r) && r.circuit.echoes.has(1),
);
puzzle(
  "Curtain call",
  "Make all three chimes sound at once.",
  "Place a marble above each set of chimes. How can you make all three marbles land at the same time?",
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
  "Light both laser eyes at once to ring the bell.",
  "Aim one laser at each eye. The AND gate waits for both signals.",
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
  "Use water to put out both candles.",
  "Put a pump above each candle. Watch the first drops. Which stream needs to move?",
  [p("candle", 280, 490), p("candle", 720, 490)],
  { pump: 2, pipe: 2 },
  (r) => r.actions.wet.size === 2,
  2,
);
puzzle(
  "Air mail",
  "Get the balloon past the wall to ring the bell.",
  "Place one portal above the balloon. Put the other below the bell so the balloon can rise into it.",
  [bell(800, 80), p("balloon", 150, 510), p("wall", 500, 300, 0, 28, 600)],
  { portal: 2, wind: 1 },
  ring,
  2,
);
puzzle(
  "Power duet",
  "Use steam and wind to light both bulbs at once.",
  "Line up the teapot’s spout with the turbine. Put the windmill in a wind tunnel. Which wheel turns the generator?",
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
  "Light the bulb with two laser eyes and a relay.",
  "Aim a laser at each eye. Add a battery and wire it to the relay. Keep both beams steady while the relay waits.",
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
