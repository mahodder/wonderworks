import { part as p, type Part } from "./registry.ts";
import type { Puzzle } from "./levels.ts";
import type { Discovery } from "./discoveries.ts";
import type { Run } from "./physics.ts";
const wire = (q: Part, ...to: number[]): Part => ({
  ...q,
  links: to.map((to) => ({ type: "wire", to })),
});
const box = (x = 500, route = 0, y = 98) => ({ ...p("parcel", x, y), route });
const bin = (x = 500, route = 0) => ({ ...p("dispatch", x, 506), route });
const feed = (x = 500, route = 0, batchSize = 3) => ({
  ...p("feeder", x, 82),
  route,
  batchSize,
});
const fork = () => p("diverter", 500, 300);
const scan = (route = 0) => ({ ...p("reader", 500, 215), route });
const press = () => ({ ...p("stamper", 500, 277), route: 1 });
const counter = () => p("batch", 758, 318);
const bell = () => p("bell", 813, 151);
const delivered = (r: Run, i: number, n = 1) =>
  r.parts[i]?.kind === "dispatch" && r.circuit.count[i] >= n;
const sorted = (r: Run, n = 1) =>
  [0, 1].every((route) =>
    r.parts.some((p, i) => (p.route ?? 0) === route && delivered(r, i, n)),
  );
const order = (r: Run, n: number) =>
  r.parts.some(
    (p, i) =>
      p.kind === "batch" &&
      (p.batchSize ?? 3) === n &&
      r.circuit.count[i] === n &&
      r.circuit.active[i] &&
      p.links?.some((l) => l.type === "wire" && r.circuit.wiredBells.has(l.to)),
  );
const line = () => [
  feed(500, 2, 6),
  wire(scan(1), 2),
  fork(),
  bin(324),
  bin(676, 1),
];
const shipping = () => [feed(), wire(bin(), 2), wire(counter(), 3), bell()];
const check = () => [
  box(198),
  wire(p("reader", 395, 149), 2),
  p("bell", 686, 160),
  bin(696),
  p("belt", 320, 213, 0, 360),
];
const twins = () => [box(306), box(694, 1), bin(306), bin(694, 1)];
const stop = () => [
  { ...feed(500, 0, 10), reverse: true },
  wire(bin(), 2),
  wire(counter(), 3, 0),
  bell(),
];
const label = () => [feed(), press(), bin(500, 1)];
export const factoryMachines = [
  { title: "Twin loading bays", parts: twins() },
  { title: "Scanner chime", parts: check() },
  { title: "Left or right", parts: [box(), fork(), bin(324), bin(676)] },
  {
    title: "Diamond express",
    parts: [box(500, 1), wire(scan(1), 2), fork(), bin(324), bin(676, 1)],
  },
  { title: "Six parcel sorter", parts: line() },
  { title: "Three to ship", parts: shipping() },
  { title: "New labels", parts: label() },
  { title: "Stop at three", parts: stop() },
];
export const factoryPuzzles: Puzzle[] = [
  {
    title: "First shipment",
    goal: "Deliver the red circle parcel.",
    hint: "Put a delivery bin below the parcel, near the floor.",
    setup: [box()],
    stock: { dispatch: 1 },
    win: (r) => delivered(r, 1),
    par: 1,
    bonus: 4,
  },
  {
    title: "Diamond delivery",
    goal: "Catch the blue diamond parcel in a matching bin.",
    hint: "Place a bin below the box. In Properties set Parcel label to Blue diamond.",
    setup: [box(500, 1)],
    stock: { dispatch: 1 },
    win: (r) => delivered(r, 1),
    par: 1,
    bonus: 4,
  },
  {
    title: "Read the label",
    goal: "Scan the red parcel to ring the bell.",
    hint: "Place a scanner under the parcel and wire it to the bell.",
    setup: [box(), bell(), bin()],
    stock: { reader: 1 },
    win: (r) => r.circuit.wiredBells.has(1),
    par: 1,
    bonus: 4,
  },
  {
    title: "Side entrance",
    goal: "Guide the parcel into the bin on the left.",
    hint: "Drop a diverter halfway down, directly under the box. Point left.",
    setup: [box(), bin(324)],
    stock: { diverter: 1 },
    win: (r) => delivered(r, 1),
    par: 1,
    bonus: 4,
  },
  {
    title: "Two addresses",
    goal: "Deliver both parcels to matching bins.",
    hint: "Put a red circle bin on the left and a blue diamond bin on the right.",
    setup: twins().slice(0, 2),
    stock: { dispatch: 2 },
    win: (r) => sorted(r),
    par: 2,
    bonus: 4,
  },
  {
    title: "Stock the shop",
    goal: "Deliver three parcels to the bin.",
    hint: "Place a feeder above the bin. Give boxes room to drop.",
    setup: [bin()],
    stock: { feeder: 1 },
    win: (r) => delivered(r, 0, 3),
    par: 1,
    bonus: 6,
  },
  {
    title: "Change of address",
    goal: "Give the red parcels blue labels and deliver all three.",
    hint: "Put a Label press in the falling path. Choose Blue diamond in Properties.",
    setup: [feed(), bin(500, 1)],
    stock: { stamper: 1 },
    win: (r) => delivered(r, 1, 3),
    par: 1,
    bonus: 6,
  },
  {
    title: "Count me in",
    goal: "Signal the bell after three deliveries.",
    hint: "Add a bin below the feeder and a Batch counter beside it. Wire bin to counter, then counter to bell.",
    setup: [feed(), bell()],
    stock: { batch: 1, dispatch: 1 },
    win: (r) => order(r, 3),
    par: 2,
    bonus: 6,
  },
  {
    title: "Mixed mail",
    goal: "Send three parcels of each label to the matching bins.",
    hint: "Set a feeder above the scanner. Choose Alternate and drop six parcels.",
    setup: [wire(scan(1), 1), fork(), bin(324), bin(676, 1)],
    stock: { feeder: 1 },
    win: (r) => sorted(r, 3),
    par: 1,
    bonus: 9,
  },
  {
    title: "Run the factory",
    goal: "Sort all six parcels automatically with a scanner.",
    hint: "Choose Blue diamond on a scanner just above the arrow. Wire it to the diverter.",
    setup: [feed(500, 2, 6), fork(), bin(324), bin(676, 1)],
    stock: { reader: 1 },
    win: (r) =>
      sorted(r, 3) &&
      r.circuit.sources[1].some((i) => r.parts[i].kind === "reader"),
    par: 1,
    bonus: 9,
  },
];
export const factoryDiscoveries: Discovery[] = [
  {
    id: "address",
    kind: "dispatch",
    title: "A matching pair",
    goal: "Deliver the diamond parcel.",
    hint: "Choose Blue diamond in the bin’s Properties.",
    why: "A bin checks the label shape. A mismatch falls through.",
    start: () => [box(500, 1), bin()],
    solved: (r) => r.parts.some((p, i) => p.route === 1 && delivered(r, i)),
  },
  {
    id: "readbox",
    kind: "reader",
    title: "A silent scanner",
    goal: "Ring the bell when the scanner sees the parcel.",
    hint: "Connect a Signal wire from the scanner to the bell.",
    why: "The label passing through the window sends a short signal.",
    start: () => [box(), scan(), bell(), bin()],
    solved: (r) =>
      r.parts.some(
        (p) =>
          p.kind === "reader" &&
          p.links?.some(
            (l) => l.type === "wire" && r.circuit.wiredBells.has(l.to),
          ),
      ),
  },
  {
    id: "turnbox",
    kind: "diverter",
    title: "Turn the arrow",
    goal: "Send the parcel to the right bin.",
    hint: "Select Start right in the diverter’s Properties.",
    why: "A sideways push changes the parcel’s path while gravity keeps pulling down.",
    start: () => [box(), fork(), bin(676)],
    solved: (r) =>
      r.parts.some((p, i) => p.x > 600 && delivered(r, i)) &&
      r.parts.some((p, i) => p.kind === "diverter" && r.circuit.count[i] > 0),
  },
  {
    id: "twobays",
    kind: "parcel",
    title: "Two labels",
    goal: "Deliver one parcel of each label.",
    hint: "Change the label of the right parcel to Blue diamond.",
    why: "The two symbols tell the bins which boxes belong together.",
    start: () => [box(306), box(694), bin(306), bin(694, 1)],
    solved: (r) => sorted(r),
  },
  {
    id: "relabel",
    kind: "stamper",
    title: "Print a diamond",
    goal: "Change three red labels to blue and deliver the parcels.",
    hint: "Set the press to Blue diamond in Properties.",
    why: "The press writes a new label. The bin checks the latest label.",
    start: () => [feed(), p("stamper", 500, 277), bin(500, 1)],
    solved: (r) =>
      r.factory.stamped >= 3 &&
      r.parts.some((p, i) => p.route === 1 && delivered(r, i, 3)),
  },
  {
    id: "sortsix",
    kind: "feeder",
    title: "Take turns",
    goal: "Deliver three red circles and three blue diamonds.",
    hint: "Choose Alternate on the feeder. Watch the scanner change the arrow.",
    why: "The scanner turns the arrow for a diamond. Between signals the arrow points left again.",
    start: () => [{ ...feed(500, 0, 6), delay: 0.55 }, ...line().slice(1)],
    solved: (r) => sorted(r, 3),
  },
  {
    id: "ordernow",
    kind: "batch",
    title: "Order ready",
    goal: "Ring the bell on delivery number three.",
    hint: "Lower Order size on the Batch counter to three.",
    why: "Short pulses add up. At the target count, the counter keeps its signal on.",
    start: () => [
      feed(),
      wire(bin(), 2),
      { ...wire(counter(), 3), batchSize: 5 },
      bell(),
    ],
    solved: (r) => order(r, 3),
  },
  {
    id: "stopline",
    kind: "batch",
    title: "Enough is enough",
    goal: "Stop a ten-parcel feeder after three deliveries.",
    hint: "Add a Signal wire from the counter back to the feeder. Stop on signal is already checked.",
    why: "A line can use its own output to control its input. That loop is called feedback.",
    start: () => [...stop().slice(0, 2), wire(counter(), 3), bell()],
    solved: (r) =>
      order(r, 3) &&
      r.parts.some(
        (p, i) =>
          p.kind === "feeder" &&
          p.batchSize === 10 &&
          r.circuit.count[i] === 3 &&
          !r.circuit.active[i] &&
          r.circuit.sources[i].some((j) => r.parts[j].kind === "batch"),
      ),
  },
];
