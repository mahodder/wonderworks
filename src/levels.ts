import { part as p, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";
export type Level = {
  title: string;
  goal: string;
  setup: Part[];
  stock: Record<string, number>;
  par: number;
  bonus: number;
  win: (r: Run) => boolean;
};
export const levels: Level[] = [
  {
    title: "First chime",
    goal: "Guide the ruby marble into the bell.",
    setup: [p("marble", 260, 80), p("bell", 530, 520)],
    stock: { plank: 3, foam: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.rings.has(1),
  },
  {
    title: "Special delivery",
    goal: "Carry the crate into the basket.",
    setup: [p("crate", 350, 100), p("bin", 603, 550, 0, 180)],
    stock: { belt: 2, ice: 2, beam: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.caught.has(0),
  },
  {
    title: "Up and away",
    goal: "Ring the high bell with the tennis ball.",
    setup: [p("tennis", 270, 190), p("bell", 500, 110)],
    stock: { spring: 2, plank: 2 },
    par: 1,
    bonus: 1.8,
    win: (r) => r.rings.has(1),
  },
  {
    title: "Smashing through",
    goal: "Break both glass panels with the steel ball.",
    setup: [
      p("steel", 320, 50),
      p("glass", 520, 350, 0, 190),
      p("glass", 620, 510, 0, 200),
    ],
    stock: { ice: 2, magnet: 1, plank: 2 },
    par: 1,
    bonus: 1.6,
    win: (r) => r.gone.has(1) && r.gone.has(2),
  },
  {
    title: "Duet",
    goal: "Ring both bells in one run.",
    setup: [
      p("marble", 200, 70),
      p("wood", 800, 70),
      p("bell", 435, 520),
      p("bell", 565, 520),
    ],
    stock: { plank: 3, beam: 2, foam: 1 },
    par: 2,
    bonus: 1.8,
    win: (r) => r.rings.size === 2,
  },
];
export const examples: { title: string; parts: Part[] }[] = [
  {
    title: "Marble symphony",
    parts: [
      ...[0, 1, 2, 3].map((i) =>
        p(["marble", "wood", "steel", "tennis"][i], 120 + 70 * i, 55),
      ),
      p("plank", 350, 134, 10, 580),
      p("wall", 865, 225, 0, 26, 240),
      p("beam", 610, 315, -14, 525),
      p("wall", 195, 410),
      p("belt", 450, 494, 10, 660),
      p("bell", 840, 567),
    ],
  },
  {
    title: "Domino express",
    parts: [
      p("bowl", 78, 190),
      p("ice", 174, 344, 24, 315),
      p("plank", 524, 493, 0, 890),
      ...Array.from({ length: 17 }, (_, i) =>
        p("domino", 360 + i * 32, 426, 0, 12, 110),
      ),
      p("bell", 922, 449),
      p("crate", 190, 566),
      p("crate", 810, 566),
    ],
  },
  {
    title: "Air circus",
    parts: [
      { ...p("spring", 246, 540, 12, 280), powered: true },
      { ...p("spring", 754, 540, -12, 280), powered: true },
      p("fan", 500, 555, 0, 156),
      p("bell", 500, 130),
      p("pivot", 500, 320),
      p("wheel", 170, 310),
      p("wheel", 830, 310),
      ...["tennis", "basket", "rubber", "marble", "wood", "steel"].map((k, i) =>
        p(k, 240 + 102 * i, 65 + (i % 2) * 45),
      ),
    ],
  },
];

export function wired(p: Part, ...targets: number[]): Part {
  return { ...p, links: targets.map((to) => ({ to, type: "wire" })) };
}
levels.push(
  {
    title: "Bright idea",
    goal: "Add a battery. Select its cable icon and wire it to the bulb.",
    setup: [p("lamp", 720, 260)],
    stock: { battery: 1, switch: 1, button: 1 },
    par: 1,
    bonus: 2,
    win: (r) => r.circuit.active[0],
  },
  {
    title: "Wake up, Milo",
    goal: "Guide the wood ball to the sleeping cat.",
    setup: [p("wood", 220, 75), p("cat", 510, 565)],
    stock: { plank: 2, ice: 1, foam: 1 },
    par: 1,
    bonus: 2.2,
    win: (r) => r.circuit.hits.has(1),
  },
  {
    title: "Under pressure",
    goal: "Wire a pressure plate to the bulb. Catch the crate on the plate.",
    setup: [p("lamp", 735, 180), p("crate", 340, 75)],
    stock: { plate: 1, plank: 2, belt: 1 },
    par: 1,
    bonus: 1.8,
    win: (r) => r.circuit.active[0],
  },
  {
    title: "Two keys",
    goal: "Wire two sources into an AND gate. Wire the gate to the bulb.",
    setup: [p("lamp", 800, 300)],
    stock: { battery: 1, timer: 1, switch: 1, and: 1 },
    par: 3,
    bonus: 2,
    win: (r) =>
      r.circuit.active[0] &&
      r.parts.some(
        (p, i) =>
          p.kind === "and" &&
          r.circuit.active[i] &&
          p.links?.some((l) => l.to === 0),
      ),
  },
  {
    title: "Third time lucky",
    goal: "Connect a timer to a counter, then the counter to the bell. Count three pulses.",
    setup: [p("bell", 800, 240)],
    stock: { counter: 1, timer: 1, button: 1 },
    par: 2,
    bonus: 5.5,
    win: (r) =>
      r.rings.has(0) &&
      r.parts.some(
        (p, i) =>
          p.kind === "counter" &&
          r.circuit.count[i] >= 3 &&
          p.links?.some((l) => l.to === 0),
      ),
  },
);
examples.push(
  {
    title: "Clockwork carnival",
    parts: [
      wired(p("timer", 150, 150), 1, 2, 3, 4, 8, 9),
      p("motor", 370, 210),
      p("lamp", 500, 100),
      p("party", 795, 460),
      p("gate", 700, 260),
      p("gear", 459, 210),
      p("gear", 555, 210),
      p("marble", 700, 135),
      p("lamp", 840, 100),
      p("speaker", 150, 345),
      p("bell", 700, 545),
      p("rotor", 395, 425),
      p("rubber", 355, 315),
    ],
  },
  {
    title: "The wake-up call",
    parts: [
      p("crate", 200, 80),
      wired(p("plate", 200, 445), 2, 3, 4),
      p("gate", 675, 230),
      p("lamp", 465, 145),
      p("party", 450, 470),
      p("steel", 675, 90),
      p("bell", 675, 513),
      p("cat", 835, 555),
      p("plank", 700, 595, 0, 500),
    ],
  },
  {
    title: "Moon pool",
    parts: [
      p("pool", 350, 500, 0, 490, 195),
      p("duck", 225, 185),
      p("duck", 350, 350),
      p("portal", 500, 270),
      p("portal", 785, 175),
      p("steel", 500, 65),
      p("bell", 785, 534),
      { ...p("beam", 305, 74), links: [{ type: "rope", to: 8 }] },
      p("wood", 390, 230),
      p("bubble", 175, 384),
      p("bubble", 310, 290),
    ],
  },
);
levels.push(
  {
    title: "Fill the bucket",
    goal: "Place a water pump to land a drop inside the bucket.",
    setup: [{ ...p("bucket", 750, 523), fixed: true }],
    stock: { pump: 1, pipe: 2, plank: 2 },
    par: 1,
    bonus: 1.6,
    win: (r) => r.machines.buckets.has(0),
  },
  {
    title: "Short cut",
    goal: "Use two portals to send the ball to the far bell.",
    setup: [
      p("steel", 160, 50),
      p("wall", 500, 300, 0, 35, 600),
      p("bell", 820, 520),
    ],
    stock: { portal: 2, ice: 2 },
    par: 2,
    bonus: 1.8,
    win: (r) => r.rings.has(2),
  },
  {
    title: "Cat and mouse",
    goal: "Lure the mouse into the cat with cheese.",
    setup: [p("mouse", 120, 574), p("cat", 805, 567)],
    stock: { cheese: 1, plank: 1 },
    par: 1,
    bonus: 6,
    win: (r) => r.circuit.hits.has(1),
  },
);
examples.push({
  title: "Ferris festival",
  parts: [
    p("motor", 480, 300),
    ...Array.from({ length: 6 }, (_, i) => ({
      ...p(
        ["crate", "robot", "duck", "stone", "cheese", "toy"][i],
        480 + 196 * Math.cos((i * Math.PI) / 3),
        300 + 196 * Math.sin((i * Math.PI) / 3),
      ),
      links: [{ to: 0, type: "hinge" as const }],
    })),
    wired(p("timer", 120, 175), 8, 9, 10),
    p("party", 130, 495),
    p("party", 860, 490),
    p("bell", 860, 174),
  ],
});
examples.push({
  title: "Balloon breakout",
  parts: [
    p("cage", 500, 350),
    { ...p("balloon", 500, 350), links: [{ type: "rope", to: 2 }] },
    p("platform", 500, 535),
    p("scissors", 500, 472),
    wired(p("timer", 235, 400), 3),
    wired({ ...p("timer", 235, 245), delay: 2 }, 0),
    wired(p("bell", 500, 91), 7, 8),
    p("party", 270, 95),
    p("party", 730, 95),
    wired(p("plunger", 785, 464), 10, 11),
    p("tnt", 855, 306),
    p("rocket", 716, 300),
  ],
});
examples.push({
  title: "Steam orchestra",
  parts: [
    p("teapot", 148, 454),
    { ...p("turbine", 189, 286), links: [{ type: "drive", to: 2 }] },
    wired(p("generator", 387, 283), 3, 8),
    wired({ ...p("relay", 551, 286), delay: 0.5 }, 4),
    p("laser", 548, 130),
    wired(p("receiver", 800, 130), 6),
    wired(p("bell", 801, 285), 7),
    p("party", 878, 478),
    wired({ ...p("timer", 388, 465), delay: 0.45 }, 9, 10),
    p("drum", 555, 467),
    p("chimes", 708, 464),
  ],
});
import { campaign } from "./campaign.ts";
import { labs } from "./lab-levels.ts";
levels.push(...campaign, ...labs);
examples.push({
  title: "Millpond music",
  parts: [
    p("pump", 296, 100),
    { ...p("waterwheel", 248, 298), links: [{ type: "drive", to: 2 }] },
    wired(p("generator", 466, 298), 11),
    p("lamp", 470, 112),
    wired({ ...p("timer", 654, 298), delay: 0.42 }, 5, 6),
    p("chimes", 841, 300),
    p("bell", 840, 114),
    p("lamp", 657, 112),
    p("pool", 251, 525, 0, 390, 104),
    {
      ...p("beam", 530, 398, 0, 136),
      links: [{ type: "rope", to: 10, from: 1, length: 175, flex: true }],
    },
    p("wood", 760, 448),
    wired(p("latch", 559, 208), 3, 4, 7),
  ],
});
examples.push({
  title: "Boardwalk rally",
  parts: [
    { ...p("skate", 114, 49, 12, 172, 42), friction: 0 },
    p("plank", 288, 126, 12, 540),
    p("plank", 744, 182, 0, 380),
    p("bell", 928, 137),
    { ...p("car", 119, 237, 9, 120, 60), friction: 0 },
    p("plank", 288, 315, 9, 540),
    p("plank", 744, 357, 0, 380),
    p("drum", 907, 310),
    p("train", 121, 460, 5),
    p("plank", 288, 528, 5, 540),
    p("plank", 744, 555, 0, 380),
    p("chimes", 917, 498),
  ],
});
examples.push({
  title: "Cosmic cleanup",
  parts: [
    p("train", 116, 102),
    p("platform", 246, 156, 0, 434),
    wired(p("bell", 430, 108), 3, 4, 5),
    { ...p("blackhole", 715, 318, 0, 134, 134), strength: 1.7 },
    p("belt", 292, 396, 0, 496),
    p("pump", 855, 89),
    p("wall", 34, 325),
    ...["basket", "wood", "rubber", "poolball", "tennis", "marble", "golf"].map(
      (kind, i) => p(kind, 92 + 64 * i, 329),
    ),
    p("balloon", 827, 506),
    p("balloon", 624, 534),
    p("cannon", 405, 525, -31),
  ],
});
examples.push({
  title: "Light around the bend",
  parts: [
    { ...p("laser", 100, 180), band: 0 },
    { ...p("blackhole", 500, 300), strength: 2 },
    p("wall", 690, 160),
    wired(p("receiver", 850, 396), 4, 5),
    p("bell", 867, 235),
    p("lamp", 705, 480),
    wired({ ...p("switch", 266, 433), reverse: true }, 1),
  ],
});
examples.push(
  {
    title: "Rainbow relay",
    parts: [
      { ...p("laser", 96, 158), band: 3 },
      { ...p("prism", 320, 158), strength: 1.9 },
      ...[0, 1, 2].map((band) =>
        wired({ ...p("colorsensor", 710, [206, 297, 403][band]), band }, 5),
      ),
      wired(p("and", 831, 300), 6, 7),
      p("bell", 867, 157),
      p("lamp", 867, 443),
    ],
  },
  {
    title: "Solar switchyard",
    parts: [
      p("laser", 92, 135),
      p("splitter", 400, 135, 45),
      wired(p("solar", 830, 135), 6),
      p("mirror", 400, 435, 45),
      p("lens", 596, 396),
      wired(p("solar", 830, 389), 6),
      wired(p("and", 830, 260), 7, 8),
      p("bell", 650, 260),
      p("forcefield", 230, 411, -10),
      p("rubber", 186, 214),
    ],
  },
  {
    title: "Through the cosmos",
    parts: [
      p("blackhole", 226, 210),
      p("whitehole", 510, 127),
      p("wormhole", 730, 158),
      p("wormhole", 480, 393),
      p("bell", 712, 528),
      p("marble", 100, 107),
      p("golf", 252, 97),
      p("tennis", 116, 266),
    ],
  },
  {
    title: "Orbital chimes",
    parts: [
      p("planet", 492, 300),
      p("marble", 492, 101),
      p("tennis", 615, 300),
      p("golf", 492, 457),
      wired(p("sensor", 375, 559), 5),
      p("bell", 637, 550),
    ],
  },
);

examples.push({
  title: "Rainbow wormholes",
  parts: [
    { ...p("laser", 79, 125), band: 3 },
    { ...p("prism", 205, 125), strength: 2.6 },
    p("wormhole", 510, 177),
    p("wormhole", 545, 424),
    { ...p("blackhole", 755, 460), channel: 2 },
    { ...p("whitehole", 704, 144), channel: 2 },
    wired(p("colorsensor", 902, 144), 9),
    wired({ ...p("colorsensor", 455, 251), band: 1 }, 9),
    wired({ ...p("colorsensor", 455, 366), band: 2 }, 9),
    wired(p("and", 899, 300), 10),
    p("bell", 899, 470),
  ],
});

examples.push(
  {
    title: "Newton’s single colour",
    parts: [
      { ...p("laser", 82, 112), band: 3 },
      { ...p("prism", 224, 112), strength: 1.9 },
      p("colorsensor", 602, 159),
      { ...p("colorsensor", 602, 247), band: 1 },
      p("prism", 602, 349),
      wired({ ...p("colorsensor", 748, 517), band: 2 }, 6),
      p("bell", 874, 379),
    ],
  },
  {
    title: "Back to white",
    parts: [
      { ...p("laser", 96, 229), band: 3 },
      p("prism", 246, 229, 0, 116, 116),
      { ...p("prism", 548, 284, 0, 116, 116), flip: true },
      wired({ ...p("colorsensor", 790, 284), band: 3 }, 4, 5),
      p("bell", 898, 173),
      p("lamp", 898, 395),
    ],
  },
);

examples.push(
  {
    title: "Colour orchestra",
    parts: [
      ...[0, 1, 2].map((band) => ({
        ...p("laser", 98, 245 + band * 55),
        band,
      })),
      p("combiner", 343, 300),
      p("grating", 528, 300),
      wired({ ...p("colorsensor", 875, 145), band: 0 }, 8),
      wired({ ...p("colorsensor", 875, 455), band: 0 }, 9),
      wired({ ...p("colorsensor", 875, 300), band: 3 }, 10),
      p("lamp", 733, 72),
      p("lamp", 733, 528),
      p("bell", 929, 221),
      ...[0, 1, 2].map((i) =>
        wired({ ...p("switch", 95 + i * 155, 95), reverse: true }, i),
      ),
    ],
  },
  {
    title: "Light in a loop",
    parts: [
      p("laser", 96, 137),
      p("polarizer", 314, 137),
      { ...p("polarizer", 515, 137), polar: 30 },
      p("fibre", 835, 137),
      p("fibre", 833, 443, 180),
      { ...p("filter", 615, 443), band: 2 },
      wired({ ...p("photocell", 314, 443), strength: 0.1 }, 7, 8),
      p("bell", 123, 441),
      p("lamp", 314, 296),
    ],
  },
  {
    title: "The charging bench",
    parts: [
      wired({ ...p("switch", 115, 140), reverse: true }, 1, 6),
      wired(p("transformer", 319, 140), 2),
      wired(p("voltmeter", 514, 140), 3),
      wired(p("resistor", 697, 140), 4),
      wired(p("ammeter", 871, 140), 5),
      wired(p("fuse", 871, 316), 9),
      wired(p("cell", 125, 402), 7),
      wired(p("capacitor", 327, 402), 8),
      p("bell", 520, 402),
      p("lamp", 870, 475),
    ],
  },
  {
    title: "Lightning lift",
    parts: [
      wired({ ...p("switch", 103, 356), reverse: true }, 1),
      p("tesla", 268, 357),
      wired(p("copper", 450, 357), 3, 4),
      p("bell", 508, 146),
      wired(p("cell", 624, 357), 5),
      { ...p("electro", 827, 215), strength: 4 },
      p("steel", 827, 411),
      p("platform", 827, 452),
    ],
  },
);
