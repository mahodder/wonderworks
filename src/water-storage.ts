import { part as p, type Part } from "./registry.ts";
import type { Puzzle } from "./levels.ts";
import type { Run } from "./physics.ts";
import type { Discovery } from "./discoveries.ts";

const line = (
  part: Part,
  to: number,
  type: "tube" | "hose" | "overflow" = "tube",
): Part => ({ ...part, links: [{ type, to }] });
const full = (part: Part): Part => ({ ...part, initialWater: 100 });
const fixedBucket = (x: number) => ({
  ...p("bucket", x, 505, 0, 166, 116),
  fixed: true,
});
function hoist(): Part[] {
  return [
    {
      ...p("pulley", 270, 80),
      links: [
        { type: "rope", to: 2 },
        { type: "rope", to: 1 },
      ],
    },
    { ...p("pulley", 735, 80), links: [{ type: "rope", to: 3 }] },
    p("bucket", 270, 315),
    { ...p("crate", 735, 350), weight: 2 },
  ];
}
function raised(r: Run) {
  return (r.reservoirs.stores.get(2)?.received ?? 0) > 0 && r.parts[3].y < 320;
}
const tipped = (r: Run, i: number) => r.reservoirs.stores.get(i)?.tips ?? 0;
export const storageMachines: { title: string; parts: Part[] }[] = [
  {
    title: "Duck elevator",
    parts: [
      line(p("pump", 142, 143), 1, "hose"),
      line(p("basin", 585, 340, 0, 380, 208), 3),
      p("duck", 670, 396),
      p("drain", 585, 540, 0, 174, 38),
      p("platform", 855, 239, 0, 130, 24),
    ],
  },
  {
    title: "The splash staircase",
    parts: [
      line(p("pump", 85, 65), 1, "hose"),
      line({ ...p("tank", 320, 165), initialWater: 65 }, 2, "overflow"),
      line(p("tank", 635, 226, 0, 150, 128), 3, "overflow"),
      p("tipper", 760, 359),
      fixedBucket(893),
      p("drain", 320, 492),
      p("drain", 635, 492),
    ],
  },
  {
    title: "Water wins a tug of war",
    parts: [
      ...hoist(),
      p("pump", 270, 172),
      p("platform", 735, 523),
      p("pool", 270, 570, 0, 270, 60),
    ],
  },
  {
    title: "Drain race",
    parts: [
      ...[250, 750].map((x, i) =>
        line(
          { ...full(p("tank", x, 165)), open: true, drainRate: i ? 20 : 5 },
          2 + i,
        ),
      ),
      p("nozzle", 250, 335),
      p("nozzle", 750, 335),
      p("drain", 250, 515),
      p("drain", 750, 515),
    ],
  },
];

export const storagePuzzles: Puzzle[] = [
  {
    title: "Float the duck",
    goal: "Raise the duck above the platform as the pool fills.",
    hint: "Aim a pump into the pool. If the duck blocks the drops, connect the pump to the pool with a tube.",
    setup: [
      p("basin", 500, 430, 0, 300, 190),
      p("duck", 535, 480),
      p("platform", 765, 415, 0, 180, 18),
    ],
    stock: { pump: 1, nozzle: 1 },
    par: 1,
    bonus: 6,
    win: (r) =>
      !r.gone.has(1) &&
      r.parts[1].y < 406 &&
      (r.reservoirs.level(0) ?? 0) > 0.45,
  },
  {
    title: "Plug the leak",
    goal: "Fill the leaking tank to the top.",
    hint: "Connect a pump to the tank. Press Play. Tap the tank to close the drain. Look for the red stop sign.",
    setup: [
      line({ ...p("tank", 640, 275), open: true }, 1),
      p("drain", 640, 498),
    ],
    stock: { pump: 1 },
    par: 1,
    bonus: 6,
    win: (r) => r.reservoirs.level(0) === 1,
  },
  {
    title: "Only the extra",
    goal: "Send at least five drops through an overflow tube to the drain.",
    hint: "Put a tank under the pump. Select the tank and choose Connect parts → Overflow tube. Tap the drain. Watch what happens when the tank fills up.",
    setup: [p("pump", 245, 75), p("drain", 805, 488)],
    stock: { tank: 1, basin: 1 },
    par: 1,
    bonus: 6,
    win: (r) =>
      r.parts.some((p) =>
        p.links?.some(
          (l) =>
            l.type === "overflow" &&
            l.to === 1 &&
            (r.plumbing.delivered.get(l) ?? 0) >= 5,
        ),
      ),
  },
  {
    title: "Heavy water",
    goal: "Fill the hanging bucket to lift the crate more than 30 units.",
    hint: "Put a pump between the left pulley and the bucket. Aim for the middle of the bucket. Which side gets heavier?",
    setup: hoist(),
    stock: { pump: 1, nozzle: 1 },
    par: 1,
    bonus: 6,
    win: raised,
  },
  {
    title: "Double downpour",
    goal: "Tip the orange bucket twice and catch water in the blue bucket.",
    hint: "Run a water tube from a pump to the tipping bucket. Watch it tip and swing back. Leave the pump running for another pour.",
    setup: [p("tipper", 416, 225), fixedBucket(555)],
    stock: { pump: 1, tank: 1 },
    par: 1,
    bonus: 6,
    win: (r) => tipped(r, 0) >= 2 && r.machines.buckets.has(1),
  },
];

export const storageDiscoveries: Discovery[] = [
  {
    id: "empty",
    kind: "drain",
    title: "Down the drain",
    goal: "Send all the water from the full tank into the drain.",
    hint: "Press Play and tap the tank. Look for a green arrow where the red stop sign was.",
    why: "Opening the outlet lets water flow downhill through the hose. The tank empties because no new water flows in.",
    start: () => [
      line(full(p("tank", 296, 190)), 1, "hose"),
      p("drain", 710, 472),
    ],
    solved: (r) =>
      r.parts.some(
        (p, i) =>
          p.kind === "tank" &&
          p.initialWater === 100 &&
          !r.reservoirs.level(i) &&
          p.links?.some(
            (l) =>
              r.parts[l.to].kind === "drain" &&
              (r.plumbing.delivered.get(l) ?? 0) >=
                r.reservoirs.stores.get(i)!.size,
          ),
      ),
  },
  {
    id: "spill",
    kind: "tank",
    title: "Save the spill",
    goal: "Catch the first tank’s overflow in the second tank.",
    hint: "Select the left tank and choose Connect parts → Overflow tube. Tap the lower tank. Keep both drains closed.",
    why: "Water reaches the high outlet when the first tank fills up. The extra drops flow into the second tank.",
    start: () => [
      line(p("pump", 118, 80), 1),
      { ...p("tank", 385, 213), initialWater: 60 },
      p("tank", 764, 423),
    ],
    solved: (r) =>
      r.parts.some(
        (p) =>
          p.kind === "tank" &&
          p.links?.some(
            (l) =>
              l.type === "overflow" &&
              r.parts[l.to].kind === "tank" &&
              r.plumbing.delivered.has(l) &&
              (r.reservoirs.level(l.to) ?? 0) > 0,
          ),
      ),
  },
  {
    id: "pour",
    kind: "tipper",
    title: "Splash rhythm",
    goal: "Make the orange bucket tip twice.",
    hint: "Move the pump above the bucket. Press Play and watch the water level just before each tip.",
    why: "The bucket tips when it fills, then swings back for more water. Would a wider bucket tip as often?",
    start: () => [p("pump", 150, 70), p("tipper", 450, 232), fixedBucket(596)],
    solved: (r) => [...r.reservoirs.stores.values()].some((s) => s.tips >= 2),
  },
  {
    id: "waterload",
    kind: "bucket",
    title: "Lift with drops",
    goal: "Use water in the hanging bucket to lift the crate at least 30 units.",
    hint: "Place the pump between the left pulley and the bucket. Aim the drops into the bucket.",
    why: "Each drop makes the bucket heavier. Once the bucket outweighs the crate, it pulls the crate up.",
    start: () => [...hoist(), p("pump", 501, 172)],
    solved: (r, ps) =>
      r.parts.some(
        (p, i) =>
          p.kind === "pulley" &&
          p.links?.some(
            (l) =>
              l.type === "rope" &&
              r.parts[l.to].kind === "bucket" &&
              (r.reservoirs.stores.get(l.to)?.received ?? 0) > 0,
          ) &&
          p.links.some(
            (l) =>
              l.type === "rope" &&
              r.parts[l.to].kind === "pulley" &&
              r.parts[l.to].links?.some(
                (k) =>
                  k.type === "rope" &&
                  r.parts[k.to].kind === "crate" &&
                  !r.gone.has(k.to) &&
                  ps[k.to].y - r.parts[k.to].y >= 30,
              ),
          ),
      ),
  },
];
