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
      r.circuit.deliveries.get(i) === n &&
      r.circuit.rangFrom(i),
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
    goal: "Deliver the parcel with the red circle.",
    hint: "Place a delivery bin near the floor. Line up the opening with the falling parcel.",
    setup: [box()],
    stock: { dispatch: 1 },
    win: (r) => delivered(r, 1),
    par: 1,
    bonus: 4,
  },
  {
    title: "Diamond delivery",
    goal: "Deliver the blue diamond parcel to a matching bin.",
    hint: "Put a delivery bin under the parcel. In the bin’s Properties, set Parcel label to Blue diamond.",
    setup: [box(500, 1)],
    stock: { dispatch: 1 },
    win: (r) => delivered(r, 1) && r.parts[1].route === 1,
    par: 1,
    bonus: 4,
  },
  {
    title: "Read the label",
    goal: "Make the scanner ring the bell when the red parcel passes.",
    hint: "Place the scanner below the parcel. Run a signal wire from the scanner to the bell. Watch for a green flash.",
    setup: [box(), bell(), bin()],
    stock: { reader: 1 },
    win: (r) => r.circuit.wiredBells.has(1),
    par: 1,
    bonus: 4,
  },
  {
    title: "Side entrance",
    goal: "Guide the parcel into the bin on the left.",
    hint: "Place a diverter halfway between the parcel and the floor. Line it up with the parcel. Which way should the arrow point?",
    setup: [box(), bin(324)],
    stock: { diverter: 1 },
    win: (r) => delivered(r, 1),
    par: 1,
    bonus: 4,
  },
  {
    title: "Two addresses",
    goal: "Deliver one red circle and one blue diamond to matching bins.",
    hint: "Put a bin under each parcel. Check the labels. Which bin needs a blue diamond?",
    setup: twins().slice(0, 2),
    stock: { dispatch: 2 },
    win: (r) => sorted(r),
    par: 2,
    bonus: 4,
  },
  {
    title: "Stock the shop",
    goal: "Deliver three parcels to the bin.",
    hint: "Place a parcel feeder above the bin. Leave enough room for each parcel to fall into the opening.",
    setup: [bin()],
    stock: { feeder: 1 },
    win: (r) => delivered(r, 0, 3),
    par: 1,
    bonus: 6,
  },
  {
    title: "Change of address",
    goal: "Change three red circles to blue diamonds and deliver all three parcels.",
    hint: "Put a label press between the feeder and the bin. In Properties, set Parcel label to Blue diamond.",
    setup: [feed(), bin(500, 1)],
    stock: { stamper: 1 },
    win: (r) => delivered(r, 1, 3),
    par: 1,
    bonus: 6,
  },
  {
    title: "Count me in",
    goal: "Make the batch counter ring the bell on the third delivery.",
    hint: "Put a delivery bin below the feeder. Wire Delivery bin → Batch counter → Bell. Watch the count rise with each parcel.",
    setup: [feed(), bell()],
    stock: { batch: 1, dispatch: 1 },
    win: (r) => order(r, 3),
    par: 2,
    bonus: 6,
  },
  {
    title: "Mixed mail",
    goal: "Deliver three parcels of each shape to the matching bins.",
    hint: "Place a feeder above the scanner. In Properties, choose Alternate under Parcel label. Set Parcels to drop to 6.",
    setup: [wire(scan(1), 1), fork(), bin(324), bin(676, 1)],
    stock: { feeder: 1 },
    win: (r) => sorted(r, 3),
    par: 1,
    bonus: 9,
  },
  {
    title: "Run the factory",
    goal: "Use a scanner to sort all six parcels without tapping the diverter.",
    hint: "Put the scanner just above the arrow. Set Parcel label to Blue diamond in Properties. Run a signal wire from the scanner to the diverter.",
    setup: [feed(500, 2, 6), fork(), bin(324), bin(676, 1)],
    stock: { reader: 1 },
    win: (r) =>
      sorted(r, 3) &&
      !r.factory.manualRouting &&
      r.factory.scannedDeliveries >= 3,
    par: 1,
    bonus: 9,
  },
];
export const factoryDiscoveries: Discovery[] = [
  {
    id: "address",
    kind: "dispatch",
    title: "A matching pair",
    goal: "Deliver the parcel with the blue diamond to a matching bin.",
    hint: "Compare the label on the parcel with the one on the bin. In the bin’s Properties, choose Blue diamond.",
    why: "The bin checks the shape on each parcel. It keeps a match and lets other parcels fall through.",
    start: () => [box(500, 1), bin()],
    solved: (r) => r.parts.some((p, i) => p.route === 1 && delivered(r, i)),
  },
  {
    id: "readbox",
    kind: "reader",
    title: "A silent scanner",
    goal: "Make the scanner ring the bell as the parcel passes.",
    hint: "Run a signal wire from the scanner to the bell. Watch the scanner window as the parcel falls.",
    why: "The scanner spots a matching label and sends a short signal. That signal rings the bell.",
    start: () => [box(), scan(), bell(), bin()],
    solved: (r) =>
      r.parts.some((p, i) => p.kind === "reader" && r.circuit.rangFrom(i)),
  },
  {
    id: "turnbox",
    kind: "diverter",
    title: "Turn the arrow",
    goal: "Use the diverter to send the parcel into the bin on the right.",
    hint: "Look at the arrow. Open the diverter’s Properties and choose Start right. Where will the parcel land?",
    why: "The diverter pushes the parcel sideways while gravity pulls it down. Together they change where it lands.",
    start: () => [box(), fork(), bin(676)],
    solved: (r) =>
      r.parts.some((p, i) => p.x > 600 && delivered(r, i)) &&
      r.parts.some((p, i) => p.kind === "diverter" && r.circuit.count[i] > 0),
  },
  {
    id: "twobays",
    kind: "parcel",
    title: "Two labels",
    goal: "Deliver one red circle and one blue diamond.",
    hint: "Compare each parcel with the bin below it. Select the parcel on the right. Choose Blue diamond in Properties.",
    why: "Each bin checks its own label. The circle goes into one bin and the diamond goes into the other.",
    start: () => [box(306), box(694), bin(306), bin(694, 1)],
    solved: (r) => r.factory.labels.every((n) => n >= 1),
  },
  {
    id: "relabel",
    kind: "stamper",
    title: "Print a diamond",
    goal: "Change three red circles to blue diamonds and deliver all three parcels.",
    hint: "Select the label press. Choose Blue diamond in Properties. Watch the label as each parcel leaves the press.",
    why: "The press puts a new label on each parcel. The bin checks the label it sees when the parcel arrives.",
    start: () => [feed(), p("stamper", 500, 277), bin(500, 1)],
    solved: (r) => r.factory.printedDiamonds >= 3,
  },
  {
    id: "sortsix",
    kind: "feeder",
    title: "Sort six parcels",
    goal: "Deliver three red circles and three blue diamonds.",
    hint: "In the feeder’s Properties, choose Alternate under Parcel label. Which shape makes the arrow turn?",
    why: "The scanner sends a signal for each diamond. The arrow turns right, then swings left again for the next circle.",
    start: () => [{ ...feed(500, 0, 6), delay: 0.55 }, ...line().slice(1)],
    solved: (r) => r.factory.labels.every((n) => n >= 3),
  },
  {
    id: "ordernow",
    kind: "batch",
    title: "Order ready",
    goal: "Make the batch counter ring the bell on the third delivery.",
    hint: "Open the batch counter’s Properties. Set Order size to 3. Watch the count as the parcels arrive.",
    why: "The bin sends one signal per delivery. On the third signal, the counter rings the bell and stays on.",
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
    goal: "Stop the ten-parcel feeder after the third delivery.",
    hint: "Run a signal wire from the batch counter back to the feeder. In the feeder’s Properties → Advanced, leave Stop on signal ticked.",
    why: "The feeder sends out parcels. The counter sends a signal back to stop the feeder. That loop is called feedback.",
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
