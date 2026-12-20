import { part as p, type Part, type LinkType } from "./registry.ts";

const connect = (part: Part, type: LinkType, to: number): Part => ({
  ...part,
  links: [{ type, to }],
});
const drainRace = (x: number, first: number, strength: number) => [
  connect(
    { ...p("tank", x, 125), open: true, initialWater: 100, drainRate: 10 },
    "tube",
    first + 1,
  ),
  connect({ ...p("tap", x, 309), strength }, "hose", first + 2),
  p("tank", x, 489),
];
const steam = (x: number, first: number, deck: string) => [
  p("teapot", x - 41, 455),
  connect(p("turbine", x, 251), "wire", first + 2),
  p("lamp", x, 99),
  p(deck, x, 345),
];

export const interactionMachines = [
  {
    title: "Sips and gulps",
    parts: [...drainRace(260, 0, 0.5), ...drainRace(740, 3, 1)],
  },
  {
    title: "Steam shield",
    parts: [...steam(260, 0, "platform"), ...steam(740, 4, "mesh")],
  },
  {
    title: "Milo’s whistle",
    parts: [
      connect(p("compressor", 155, 295), "air", 1),
      connect(p("airvalve", 390, 295), "air", 2),
      p("airwhistle", 620, 295),
      p("cat", 785, 282),
      p("platform", 782, 326),
    ],
  },
  {
    title: "Portal detour",
    parts: [
      p("marble", 170, 95),
      p("portal", 170, 230),
      p("portal", 505, 305),
      p("portal", 835, 305),
      connect(p("switch", 505, 125), "wire", 2),
      connect(p("battery", 745, 125), "wire", 4),
      p("bin", 505, 505),
      p("bin", 835, 505),
    ],
  },
  {
    title: "Beam breather",
    parts: [
      connect(p("compressor", 650, 468), "air", 1),
      { ...p("inflatable", 650, 260), heatVent: true },
      p("laser", 265, 311),
      connect({ ...p("switch", 265, 145), reverse: true }, "wire", 2),
      connect(p("battery", 480, 145), "wire", 3),
      connect(p("receiver", 850, 311), "wire", 6),
      p("chimes", 850, 145),
    ],
  },
  {
    title: "Parcel pickup",
    parts: [
      { ...p("feeder", 500, 80), batchSize: 1 },
      p("claw", 685, 215, 0, 190, 40),
      p("belt", 410, 327, 0, 435, 38),
      connect({ ...p("switch", 835, 103), reverse: true }, "wire", 1),
      connect(p("battery", 659, 103), "wire", 3),
      p("dispatch", 685, 510),
      { ...p("feeder", 181, 80), batchSize: 1 },
      p("paint", 221, 290),
      p("sticky", 181, 466, 0, 270),
    ],
  },
  {
    title: "Raft riders",
    parts: [
      p("pool", 500, 470, 0, 840, 240),
      p("raft", 363, 305),
      p("duck", 342, 225),
      p("fish", 660, 448),
      p("cork", 779, 127),
      p("steel", 201, 127),
    ],
  },
];
