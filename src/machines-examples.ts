import { interactionMachines } from "./interaction-examples.ts";
import { part as p, type Part } from "./registry.ts";
export function wired(p: Part, ...targets: number[]): Part {
  return { ...p, links: targets.map((to) => ({ to, type: "wire" })) };
}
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
      wired(p("battery", 295, 80), 1, 2, 8, 9),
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
      wired(p("battery", 340, 252), 3),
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
    wired(p("battery", 367, 110), 4),
  ],
});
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
    wired(p("battery", 564, 75), 3, 7),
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
    wired(p("battery", 590, 83), 4, 5),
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
    wired(p("battery", 100, 433), 6, 5),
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
      wired(p("battery", 901, 536), 7),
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
      wired(p("solar", 830, 389), 6, 8),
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
      wired(p("battery", 780, 442), 5),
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
      wired(p("battery", 547, 95), 11, 12, 13, 8, 9),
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
      wired(p("battery", 168, 285), 8),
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
      wired(p("battery", 115, 270), 0),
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
      wired(p("battery", 103, 178), 0),
    ],
  },
  {
    title: "Construction crane",
    parts: [
      wired(p("switch", 105, 340), 1, 3),
      wired(p("not", 250, 340), 2),
      {
        ...p("motor", 255, 110),
        stopMode: "coast",
        links: [{ type: "drive", to: 4, belt: "open" }],
      },
      {
        ...p("motor", 255, 224),
        reverse: true,
        stopMode: "coast",
        links: [{ type: "drive", to: 4, belt: "open" }],
      },
      {
        ...p("winch", 745, 129),
        spool: 50,
        minRope: 130,
        maxRope: 380,
        links: [{ type: "rope", to: 5 }],
      },
      p("crate", 745, 509),
      wired({ ...p("switch", 105, 450), reverse: true }, 4),
      wired({ ...p("sensor", 899, 260, -90), strength: 0.9 }, 8, 9),
      p("bell", 897, 137),
      p("lamp", 898, 391),
      p("beam", 468, 558, 0, 290, 42),
      p("beam", 426, 300, 90, 474, 32),
      p("beam", 510, 300, 90, 474, 32),
      ...[0, 1, 2, 3, 4].map((i) =>
        p("beam", 468, 139 + i * 88, i % 2 ? 53 : -53, 108, 16),
      ),
      p("beam", 495, 50, 0, 605, 26),
      wired({ ...p("battery", 249, 458), delay: 30 }, 0, 6, 2, 9),
      p("beam", 602, 194, -55, 335, 22),
      p("platform", 745, 556, 0, 181, 28),
    ],
  },
);

// Keep the invitation separate from the editable design and its saved copies.
export const miloExperiment = {
  index: examples.length,
  question: "Can you wake Milo and keep the candle lit?",
  hint: "Follow the air from the jet to the flame. Where could you put a wall to block the air?",
  instructions:
    "Press Play. The bulb lights up when Milo wakes. What happens to the flame? Press Reset and change one thing. Try again at 0.25× speed.",
  matches: (parts: Part[]) =>
    parts.some((p) => p.kind === "cat") &&
    parts.some((p) => p.kind === "candle"),
};
examples.push({
  title: "Milo’s wake-up call",
  parts: [
    wired(p("cat", 265, 540), 1),
    p("lamp", 70, 490),
    wired(p("bell", 140, 410), 4, 7),
    p("marble", 140, 130),
    p("gate", 430, 245),
    p("yarn", 430, 211),
    p("candle", 805, 330),
    p("fan", 620, 293, 90),
    p("plank", 805, 378, 0, 120),
    p("plank", 500, 580, 0, 950),
    wired(p("battery", 283, 310), 1, 7),
  ],
});

export const liftingExperiment = {
  index: examples.length,
  question: "Can you lift the big crate with the same motor?",
  hint: "Select the winch above the big crate. In Properties, try a smaller setting for Spool diameter. How much rope does it pull in with each turn?",
  instructions:
    "Press Play with gravity at 1×. Both motors are equally strong. Which crate reaches its sensor first? Can you get both bulbs to light up?",
  matches: (parts: Part[]) =>
    parts.some((p) => p.kind === "winch") &&
    parts.some((p) => p.kind === "crate"),
};

// The same motor and gearing on both sides. Doubling the side of the
// square crate gives it four times the mass in our two-dimensional world.
const hoists: Part[] = [];
for (const x of [0, 500]) {
  const i = hoists.length,
    size = x ? 128 : 64;
  hoists.push(
    {
      ...p("motor", x + 108, 155),
      links: [{ type: "drive", to: i + 1, belt: "open" }],
    },
    {
      ...p("winch", x + 258, 155),
      spool: 50,
      minRope: 150,
      maxRope: 340,
      links: [{ type: "rope", to: i + 2 }],
    },
    p("crate", x + 258, 495, 0, size, size),
    wired({ ...p("sensor", x + 423, 305, -90), strength: 0.9 }, i + 4, i + 5),
    p("bell", x + 423, 155),
    p("lamp", x + 423, 432),
    p("platform", x + 258, 574, 0, 224, 26),
  );
}
hoists.push(wired(p("battery", 501, 469), 5, 12));
examples.push({ title: "Heavy lifting", parts: hoists });

export const candleExperiment = {
  index: examples.length,
  question: "Can the falling crate put out the flame without touching the candle?",
  hint: "Follow the wires from the red plunger. What blocks the air jet? Where does the water land?",
  instructions:
    "Press Play and watch the crate hit the plunger. Press Reset and move one part to put out the flame. Can you find a second way?",
  matches: (parts: Part[]) =>
    parts.some((p) => p.kind === "candle") &&
    parts.some((p) => p.kind === "plunger"),
};
examples.push({
  title: "Candle rescue",
  parts: [
    p("crate", 138, 145, 0, 88, 88),
    wired(p("plunger", 138, 475), 2, 3, 4),
    p("bell", 324, 478),
    p("fan", 424, 319, 90),
    p("pump", 859, 149),
    p("wall", 526, 323, 0, 26, 154),
    p("candle", 640, 356),
    p("plank", 640, 404, 0, 136),
    { ...p("bucket", 859, 466), fixed: true },
    p("platform", 138, 530, 0, 177, 28),
    wired(p("battery", 411, 118), 3, 4),
  ],
});

export const rainbowExperiment = {
  index: examples.length,
  question: "Can you turn three colours back into white light?",
  hint: "The second prism needs all three colours. If a force field blocks one colour, tap its toggle to let the light through.",
  instructions:
    "Press Play. Watch the first prism split the white beam. Tap a toggle to block one colour. What happens to the bulb? Can you light it again?",
  matches: (parts: Part[]) =>
    parts.some((p) => p.kind === "laser") &&
    parts.some((p) => p.kind === "prism"),
};
examples.push({
  title: "Rainbow mystery",
  parts: [
    { ...p("laser", 84, 218), beamWidth: 8 },
    p("prism", 224, 218, 0, 136, 136),
    { ...p("prism", 634, 293, 0, 156, 156), flip: true },
    wired({ ...p("colorsensor", 781, 293), band: 3 }, 4, 5),
    p("bell", 910, 164),
    p("lamp", 910, 420),
    wired(p("switch", 427, 122), 7),
    p("forcefield", 470, 234, 90, 32, 18),
    wired(p("switch", 436, 477), 9),
    p("forcefield", 475, 294, 90, 32, 18),
    wired(p("battery", 223, 462), 6, 8, 5),
  ],
});
// The first Remote TNT fires from the plunger. The others wait for a nearby
// burst or the player's shortcut switch. All spacing is in workshop units.
examples.push(
  {
    title: "Crate cascade",
    parts: [
      p("bowl", 150, 80),
      p("crate", 150, 306, 0, 110, 86),
      p("platform", 74, 360, 0, 80, 22),
      p("platform", 226, 360, 0, 80, 22),
      wired(p("plunger", 150, 505), 5),
      p("tnt", 366, 436),
      p("tnt", 485, 367),
      p("tnt", 604, 298),
      p("tnt", 723, 229),
      wired(p("bell", 842, 160), 10),
      p("lamp", 927, 280),
      wired(p("switch", 716, 497), 6, 7, 8),
      wired(p("battery", 900, 497), 11, 10),
    ],
  },
  {
    title: "Splash or pop?",
    parts: [
      p("pump", 475, 108),
      p("fan", 306, 240, 90),
      { ...p("dynamite", 475, 400), delay: 2.5 },
      wired(p("bell", 364, 328), 4),
      p("lamp", 156, 396),
      wired({ ...p("switch", 149, 240), reverse: true }, 1),
      p("platform", 475, 453, 0, 126, 28),
      { ...p("bucket", 636, 509, 0, 160, 115), fixed: true },
      p("platform", 345, 423, 0, 144, 18),
      wired(p("battery", 100, 96), 5, 4),
    ],
  },
);

export const patrolExperiment = {
  index: examples.length,
  question: "Can you make the bot wait longer at the bulb on the right?",
  hint: "During Play, tap the step display. Set the wait in step 2 to 3 seconds. Choose Apply & restart. Which stop lasts longer now?",
  instructions:
    "Press Play and watch the bot walk to the right. When the sensor spots the bot, the bulb lights up. The Program board moves to the next step. What tells the bot to turn back?",
  matches: (parts: Part[]) =>
    parts.some((p) => p.kind === "controller") &&
    parts.some((p) => p.kind === "robot"),
};
examples.push({
  title: "Robot patrol",
  parts: [
    wired(
      {
        ...p("controller", 500, 134, 0, 180, 116),
        program: {
          loop: true,
          steps: [
            { action: "go", until: "signal" },
            { action: "wait", until: 0.8 },
            { action: "back", until: "signal" },
            { action: "wait", until: 0.8 },
          ],
        },
      },
      1,
    ),
    { ...p("robot", 365, 430, 0, 78, 98), strength: 1.65 },
    wired(p("sensor", 190, 272, 180), 0, 4, 6),
    wired(p("sensor", 810, 272, 180), 0, 5, 7),
    p("lamp", 190, 132, 0, 72, 94),
    p("lamp", 810, 132, 0, 72, 94),
    p("drum", 77, 269),
    p("chimes", 929, 269),
    p("platform", 500, 510, 0, 900, 46),
    wired(p("battery", 500, 283), 4, 5),
  ],
});
export const signalExperiment = {
  index: examples.length,
  question: "Can one tap play three beats instead of two?",
  hint: "During Play, tap the step display. Choose Add step twice to add a Wait and a Go. Choose Apply & restart and tap the red button again.",
  instructions:
    "Press Play and tap the red button once. Count the flashes as the drum plays. Each Go starts a beat. Each Wait leaves a gap. Try a longer gap between beats.",
  matches: (ps: Part[]) =>
    ps.some((p) => p.kind === "controller") &&
    ps.some((p) => p.kind === "button"),
};
examples.push({
  title: "One-tap band",
  parts: [
    wired(
      {
        ...p("controller", 485, 300, 0, 200, 130),
        program: {
          loop: true,
          steps: [
            { action: "wait", until: "signal" },
            { action: "go", until: 0.3 },
            { action: "wait", until: 0.4 },
            { action: "go", until: 0.3 },
          ],
        },
      },
      2,
      3,
    ),
    wired(p("button", 180, 300, 0, 118, 82), 0),
    p("lamp", 780, 155, 0, 90, 117),
    p("drum", 780, 425, 0, 168, 120),
    wired(p("battery", 180, 133), 1, 2),
  ],
});
export const quackRemix = {
  title: "Quack & Roll Remix",
  parts: [
    p("duck", 135, 90, 0, 85, 74),
    wired(p("drum", 135, 222, 0, 135, 92), 2),
    p("cannon", 135, 476, -14, 145, 104),
    wired(p("gong", 865, 476, 0, 133, 133), 4),
    { ...p("cannon", 865, 222, 16, 145, 104), mirror: true },
    p("keys", 500, 310, 0, 420, 61),
    p("fan", 330, 536, 0, 120, 56),
    { ...wired(p("switch", 520, 536, 0, 102, 60), 6), reverse: true },
    wired(p("battery", 710, 79), 7),
  ],
};
examples.push(quackRemix);
export const solarRecharge = {
  title: "Solar recharge",
  parts: [
    p("laser", 155, 160, 0, 125, 68),
    wired(p("solar", 460, 160, 0, 160, 106), 2),
    wired(p("button", 790, 160, 0, 115, 80), 3),
    wired({ ...p("battery", 790, 410, 0, 88, 127), delay: 5 }, 4),
    wired({ ...p("switch", 460, 410, 0, 140, 82), reverse: true }, 5),
    p("lamp", 155, 410, 0, 106, 137),
  ],
};
import { waterMachines } from "./water-workshop.ts";
import { factoryMachines } from "./factory-lab.ts";
import { airMachines } from "./air-lab.ts";
import { hydraulicMachines } from "./hydraulic-lab.ts";
import { waterLabMachines } from "./water-lab.ts";
import { storageMachines } from "./water-storage.ts";
examples.push(solarRecharge, ...waterMachines, ...storageMachines, ...waterLabMachines, ...hydraulicMachines, ...airMachines);

export const windPower = {
  title: "Catch the breeze",
  parts: [
    p("wind",260,244,0,422,242),
    wired(p("windturbine",262,310,0,274,380),2,3),
    p("lamp",765,154,0,115,150),
    wired(p("button",565,415,0,130,90),4),
    {...p("battery",802,415,0,99,143),initialCharge:15, delay:8},
  ],
};
examples.push(windPower, ...factoryMachines, ...interactionMachines);

export const experiments = [
  patrolExperiment,
  signalExperiment,
  miloExperiment,
  liftingExperiment,
  candleExperiment,
  rainbowExperiment,
];
