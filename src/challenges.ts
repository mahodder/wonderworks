import { Tower } from "./tower.ts";
import type { Run } from "./physics.ts";
import { part as p, type Part } from "./registry.ts";
export const challenges: {
  title: string;
  goal: string;
  scoring: string;
  hint: string;
  unit: "units" | "parts" | "s" | "points" | "turns";
  setup: Part[];
}[] = [
  {
    title: "Sky high",
    goal: "Stack at least two unpinned blocks. Can your tower stay still for three seconds?",
    scoring:
      "Your score is the height of the tallest stack that stays still for three seconds. Bricks, stone blocks, crates, dominoes, oak planks and steel beams count. Pinned parts can support your tower, but they don’t add to its height.",
    hint: "Place a stone block on the floor. Set a brick on top and press Play. Watch the timer. Can you add another brick?",
    unit: "units",
    setup: [],
  },
  {
    title: "Chain reaction",
    goal: "How many parts can you get to bump into one another?",
    scoring:
      "Each unpinned part scores once when it bumps another part hard enough. A pinned part can take a hit, but it earns no points.",
    hint: "Put a crate below the bowling ball. Press Play and watch the score when they hit. Where could you put a second crate?",
    unit: "parts",
    setup: [p("bowl", 135, 75)],
  },
  {
    title: "Long haul",
    goal: "How far to the right can you send the ruby marble?",
    scoring:
      "Your score shows how far the ruby marble travels to the right from the start. You keep its best distance even if it rolls back.",
    hint: "Put a conveyor below the marble. Watch where the marble leaves the belt. Can a second conveyor carry it farther?",
    unit: "units",
    setup: [p("marble", 75, 130)],
  },
  {
    title: "Going up",
    goal: "How high can you lift the crate?",
    scoring:
      "Your score is the distance from where the crate starts to its highest point. You keep that score if the crate falls.",
    hint: "Put an elevator just below the crate. Press Play. If the crate tips off, move the elevator under its centre.",
    unit: "units",
    setup: [p("crate", 500, 495)],
  },
  {
    title: "Endless motion",
    goal: "How long can you keep the tennis ball moving?",
    scoring:
      "Your score is the longest time the ball keeps moving in one go. If the ball slows too much, the timer starts again when it picks up speed.",
    hint: "Put a trampoline below the tennis ball. Watch where the ball lands after the first bounce. Could another trampoline keep it going?",
    unit: "s",
    setup: [p("tennis", 400, 105)],
  },
  {
    title: "Marble sprint",
    goal: "How fast can you ring the bell with the ruby marble?",
    scoring:
      "The sooner the marble rings the bell, the more points you earn. Divide 1,000 by the time in seconds and round down. A two-second run earns 500 points.",
    hint: "Put one portal below the marble and another above the bell. Can you shorten the trip by moving the second portal?",
    unit: "points",
    setup: [p("marble", 100, 70), p("bell", 895, 515)],
  },
  {
    title: "Ferris wheel",
    goal: "Hinge a seat to the motor. How many full turns can the seat make?",
    scoring:
      "Each full trip around the starting motor counts as one turn. Turning back undoes part of a turn. You keep the best score from any one seat.",
    hint: "Place a crate to the right of the motor. Select the crate, choose Connect parts → Hinge and tap the motor. Leave the crate unpinned so it can swing.",
    unit: "turns",
    setup: [p("motor", 500, 300)],
  },
];
export function challengeScore(id: number, value: number) {
  const { unit } = challenges[id];
  const label = value === 1 && unit !== "s" ? unit.slice(0, -1) : unit;
  return value + " " + label;
}
const stackable = new Set([
  "stone",
  "brick",
  "crate",
  "domino",
  "plank",
  "beam",
]);
export class Score {
  private tower = new Tower();
  best = 0;
  streak = 0;
  status = "";
  angles = new Map<number, number>();
  step(id: number, r: Run) {
    const ps = r.parts,
      b = r.bodies;
    let n = 0;
    this.status = "";
    switch (id) {
      case 0: {
        let pinned = 0;
        const stack = ps.flatMap((p, i) => {
          if (!stackable.has(p.kind) || r.gone.has(i)) return [];
          if (p.fixed) {
            pinned++;
            return [];
          }
          return [i];
        });
        const result = this.tower.measure(r, stack);
        this.streak = result.streak;
        n = result.score;
        if (stack.length < 2 && !this.best) {
          if (!pinned)
            this.status = "Press Reset and stack two unpinned bricks";
          else if (stack.length)
            this.status = "Press Reset and unpin one more block";
          else if (pinned === 1)
            this.status = "Press Reset, unpin the block and add another";
          else this.status = "Press Reset and unpin two blocks";
        } else if (
          this.streak >= 12 &&
          result.height > Math.max(n, this.best)
        ) {
          // Show only completed tenths, even when stepping one tick at a time.
          const seconds = Math.floor(this.streak / 12) / 10;
          this.status = "Holding still… " + seconds.toFixed(1) + " / 3.0 s";
        } else if (!n && !this.best)
          this.status =
            r.ticks >= 120 &&
            !result.height &&
            stack.every((i) => b[i].speed < 0.15)
              ? "Press Reset and stack one block on another"
              : "Waiting for the blocks to settle…";
        break;
      }
      case 1:
        n = [...r.collisions].filter((i) => !ps[i].fixed).length;
        break;
      case 2:
        n = ps[0].x - 75;
        break;
      case 3:
        n = 495 - ps[0].y;
        break;
      case 4:
        this.streak = b[0].speed > 0.7 ? this.streak + 1 : 0;
        n = Math.floor(this.streak / 12) / 10;
        break;
      case 5:
        if (
          r.rings.has(1) &&
          Math.hypot(ps[0].x - ps[1].x, ps[0].y - ps[1].y) < 58
        )
          n = 120000 / r.ticks;
        break;
      case 6:
        ps.forEach((p, i) => {
          if (
            !p.links?.some((l) => l.type === "hinge" && l.to === 0) ||
            p.fixed
          )
            return;
          const a = Math.atan2(p.y - 300, p.x - 500);
          const last = this.angles.get(i) ?? a;
          const turn =
            last + Math.atan2(Math.sin(a - last), Math.cos(a - last));
          this.angles.set(i, turn);
          const origin = this.angles.get(-i - 1) ?? a;
          this.angles.set(-i - 1, origin);
          n = Math.max(n, Math.abs(turn - origin) / (Math.PI * 2));
        });
    }
    this.best = Math.max(this.best, id === 4 ? n : Math.floor(n));
  }
  text(id: number, savedBest = 0, startingBest = savedBest) {
    const current = challengeScore(id, this.best);
    const tail =
      this.best > startingBest
        ? "New best!"
        : "Best " + challengeScore(id, Math.max(savedBest, this.best));
    if (!this.status) return current + " · " + tail;
    return (this.best ? current + " · " : "") + this.status + " · " + tail;
  }
}
