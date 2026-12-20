import { defs } from "./registry.ts";
const aliases: Record<string, string> = {
  ramp: "slope incline hill",
  pulley: "pully",
  lamp: "lightbulb glow",
  lift: "lift a box raise crate",
  raft: "floats floating boat",
  bell: "sound makes noise ring",
  drum: "sound makes noise music",
  speaker: "sound makes noise audio",
  keys: "sound music piano",
  switch: "on off switch",
  belt: "conveyor belt transport",
  windturbine:
    "modern wind power renewable electricity generator windmill blades",
  controller: "robot robotics automation program sequence code computer",
  robot: "robotics automation programmable",
  watercontact: "rain splash water switch wet circuit bridge electricity",
  levelsensor: "float water high low automatic tank pool detector",
  tank: "water storage reservoir fill overflow drain weight tube hose",
  basin: "water storage reservoir tank fill overflow drain tube hose",
  drain: "water grate plumbing sink tube hose",
  tipper: "water tip pour spill weight tube hose",
  bucket: "water fill weight",
  ram: "water hydraulic piston ram push cylinder tube hose pressure",
  hydrolift: "water hydraulic lift jack elevator platform tube hose pressure",
  compressor: "air pneumatic pressure hose compressor",
  airtank: "air pneumatic pressure hose airtank",
  airvalve: "air pneumatic pressure hose airvalve",
  airsplit: "air pneumatic pressure hose airsplit",
  airnozzle: "air pneumatic pressure hose airnozzle",
  airpiston: "air pneumatic pressure hose airpiston",
  airmotor: "air pneumatic pressure hose airmotor",
  inflatable: "air pneumatic pressure hose inflatable",
  airlauncher: "air pneumatic pressure hose airlauncher",
  airwhistle: "air pneumatic pressure hose airwhistle",
  pressureswitch: "air pneumatic pressure hose pressureswitch",
  parcel: "factory sorting parcel delivery conveyor parcel",
  reader: "factory sorting parcel delivery conveyor reader",
  diverter: "factory sorting parcel delivery conveyor diverter",
  dispatch: "factory sorting parcel delivery conveyor dispatch",
  feeder: "factory sorting parcel delivery conveyor feeder",
  stamper: "factory sorting parcel delivery conveyor stamper",
  batch: "factory sorting parcel delivery conveyor batch",
  watermotor:
    "water turbine wheel hydraulic motor drive generator tube pressure",
  gauge: "water pressure meter hydraulic tube dial",
  pump: "water pressure hydraulic tube hose plumbing auto-fill automatic tank",
  nozzle: "water tube hose plumbing jet",
  elbow: "water tube hose plumbing bend",
  junction: "water tube hose plumbing split",
  tap: "water tube hose plumbing valve",
  funnel: "water tube hose plumbing collect",
  popgun: "revolver gun pistol",
  laser: "lazer optics",
  filter: "color optical",
  polarizer: "polariser polarizing optics",
  grating: "rainbow spectrum",
  combiner: "mix light colors colours",
  fibre: "fiber cable",
  flashlight: "torch",
  electro: "electric coil",
  tesla: "coil lightning",
  north: "positive pole",
  south: "negative pole",
  copper: "conductor metal",
  photocell: "light sensitive sensor",
  ammeter: "current meter",
  voltmeter: "voltage meter",
  colorsensor: "color sensor detector",
  planet: "orbit gravity",
  forcefield: "shield barrier",
  splitter: "laser splitter",
  wormhole: "worm hole portal",
  tnt: "plunger dynamite",
  glove: "punch",
  scissors: "cut rope",
  teapot: "steam",
};
export const collections: Record<string, string[]> = {
  "Water Works":
    "pump tank tap nozzle elbow junction funnel basin drain tipper bucket levelsensor watercontact gauge ram hydrolift watermotor waterwheel pool raft duck".split(
      " ",
    ),
  "Air Works":
    "compressor airtank airvalve airsplit airnozzle airpiston airmotor inflatable airlauncher airwhistle pressureswitch fan wind windmill windturbine".split(
      " ",
    ),
  "Factory Works":
    "feeder parcel belt reader diverter dispatch stamper batch plate gate counter".split(
      " ",
    ),
  Circuits:
    "battery switch lamp button plate sensor timer motor bell cell resistor capacitor fuse relay generator transformer voltmeter ammeter copper".split(
      " ",
    ),
  "Light & Colour":
    "laser mirror prism lens receiver splitter colorsensor solar concave convex filter combiner grating fibre photocell glassblock polarizer flashlight lamp".split(
      " ",
    ),
  "Sound & Music":
    "bell speaker keys drum chimes gong snare cymbal airwhistle".split(" "),
  Robotics:
    "controller robot sensor colorsensor plate timer switch relay motor claw lift belt gate".split(
      " ",
    ),
};
export const allParts = Object.keys(defs);
export const themes = Object.keys(collections);
export const types = [...new Set(allParts.map((k) => defs[k].group))];
export const quick = ["All", "Favorites", "Recent"];
export const sections: [string, string[]][] = [
  ["Collections", themes],
  ["Part types", types],
];
export const categories = sections.flatMap(([, names]) => names);
export const groups = [...quick, ...categories];

const members = new Map<string, string[]>([
  ...Object.entries(collections),
  ...types.map(
    (g) =>
      [
        g,
        allParts.filter(
          (k) => defs[k].group === g || (g === "Action" && k === "balloon"),
        ),
      ] as [string, string[]],
  ),
]);
type Personal = { favorites: string[]; recent: string[] };
export function categoryParts(group: string, personal?: Personal) {
  if (group === "All") return allParts;
  if (group === "Favorites") return personal?.favorites ?? [];
  if (group === "Recent") return personal?.recent ?? [];
  return members.get(group) ?? [];
}
const normalize = (q: string) =>
  q
    .toLowerCase()
    .replace(/colour/g, "color")
    .replace(/&|\band\b/g, " ")
    .replace(/[-\s]+/g, " ")
    .trim();
const labels = new Map(categories.map((g) => [normalize(g), g]));
labels.set("circuit", "Circuits");
labels.set("factory", "Factory Works");
export const namedCategory = (q: string) => labels.get(normalize(q));
const related: Record<string, string> = {
  "Water Works": "plumbing",
  "Air Works": "pneumatics",
  "Factory Works": "sorting production",
  Circuits: "electricity circuit",
  "Light & Colour": "optics",
  "Sound & Music": "audio",
  Robotics: "automation",
};
const index = new Map(
  allParts.map((k) => {
    const name = normalize(defs[k].name);
    return [
      k,
      {
        name,
        words: name.split(" "),
        text: normalize(
          [
            name,
            k,
            aliases[k],
            ...categories
              .filter((g) => categoryParts(g).includes(k))
              .map((g) => g + " " + (related[g] ?? "")),
          ].join(" "),
        ),
      },
    ];
  }),
);
export function searchParts(query: string, available = allParts) {
  const q = normalize(query);
  if (!q) return available;
  const group = namedCategory(q);
  if (group) {
    const pool = new Set(available);
    return categoryParts(group).filter((k) => pool.has(k));
  }
  const terms = q.split(/\s+/);
  const rank = (k: string) => {
    const { name, words, text } = index.get(k)!;
    if (name === q) return 0;
    if (name.startsWith(q + " ") || words.includes(q)) return 1;
    if (name.startsWith(q)) return 2;
    if (terms.every((t) => name.includes(t))) return 3;
    if (terms.every((t) => text.includes(t))) return 4;
    return 5;
  };
  return available
    .map((k) => ({ k, n: rank(k) }))
    .filter((r) => r.n < 5)
    .sort((a, b) => a.n - b.n)
    .map((r) => r.k);
}
// Only suggest spellings that lead to something this board offers.
export function suggestion(query: string, available: string[]) {
  const q = normalize(query);
  if (q.length < 3 || q.length > 48) return;
  const close = (label: string) => {
    const word = normalize(label);
    if (Math.abs(q.length - word.length) > 1) return false;
    let i = 0;
    while (i < q.length && q[i] === word[i]) i++;
    if (q.length !== word.length) {
      const [short, long] = q.length < word.length ? [q, word] : [word, q];
      return short.slice(i) === long.slice(i + 1);
    }
    return (
      q !== word &&
      (q.slice(i + 1) === word.slice(i + 1) ||
        (q[i] === word[i + 1] &&
          q[i + 1] === word[i] &&
          q.slice(i + 2) === word.slice(i + 2)))
    );
  };
  const match = available.find((k) => close(defs[k].name) || close(k));
  if (match) return defs[match].name;
  return categories.find(
    (g) => close(g) && categoryParts(g).some((k) => available.includes(k)),
  );
}
const connections = new Map([
  [
    "wire",
    "Place a battery and a light bulb. Select the battery, then choose Connect parts → Power wire.",
  ],
  [
    "signal wire",
    "Select a timer and choose Connect parts → Signal wire to control a bell.",
  ],
  [
    "rope",
    "Place a winch and a crate. Select the winch, choose Connect parts → Rope, then tap the crate.",
  ],
  [
    "spring",
    "Select a plank, choose Connect parts → Spring, then tap a movable crate.",
  ],
  [
    "hinge",
    "Select a motor, choose Connect parts → Hinge, then tap a movable crate.",
  ],
  [
    "drive belt",
    "Select a motor, choose Connect parts → Drive belt, then tap a flywheel.",
  ],
  [
    "water tube",
    "Place a pump and a tank. Select the pump, choose Connect parts → Water tube, then tap the tank.",
  ],
  [
    "air hose",
    "Select a compressor, choose Connect parts → Air hose, then tap an air tank.",
  ],
  [
    "hose",
    "Use Connect parts → Flexible hose for water or Air hose for compressed air.",
  ],
  [
    "overflow tube",
    "Select a water tank, choose Connect parts → Overflow tube, then tap a fillable pool.",
  ],
  [
    "chain",
    "Select a plank, choose Connect parts → Chain, then tap a movable crate.",
  ],
  [
    "rigid rod",
    "Select a motor, choose Connect parts → Rigid rod, then tap a movable block.",
  ],
]);
export function connectionTip(text: string) {
  const q = normalize(text);
  return connections.get(
    q === "power wire"
      ? "wire"
      : q === "water pipe" || q === "tube"
        ? "water tube"
        : q === "flexible hose"
          ? "hose"
          : q,
  );
}
