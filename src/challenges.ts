import { Tower } from "./tower.ts";
import type { Run } from "./physics.ts";
import { part as p, type Part } from "./registry.ts";
export const challenges: {
  title: string;
  goal: string;
  unit: string;
  setup: Part[];
}[] = [
  {
    title: "Sky high",
    goal: "Stack two or more loose blocks on top of each other. Hold still for three seconds.",
    unit: " units",
    setup: [],
  },
  {
    title: "Chain reaction",
    goal: "Make as many different movable parts collide as possible.",
    unit: " parts",
    setup: [p("bowl", 135, 75)],
  },
  {
    title: "Long haul",
    goal: "Send the red marble as far to the right as possible.",
    unit: " units",
    setup: [p("marble", 75, 130)],
  },
  {
    title: "Going up",
    goal: "Raise the crate as high as possible.",
    unit: " units",
    setup: [p("crate", 500, 495)],
  },
  {
    title: "Endless motion",
    goal: "Keep the tennis ball moving without stopping.",
    unit: " s",
    setup: [p("tennis", 400, 105)],
  },
  {
    title: "Marble sprint",
    goal: "Reach the bell quickly. Score 1000 divided by seconds.",
    unit: " pts",
    setup: [p("marble", 100, 70), p("bell", 895, 515)],
  },
  {
    title: "Ferris wheel",
    goal: "Link a movable seat to a spinning part with a hinge. Complete turns.",
    unit: " turns",
    setup: [p("motor", 500, 300)],
  },
];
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
            this.status = "Stack at least 2 bricks, blocks or crates";
          else if (stack.length)
            this.status = "Reset, then unpin one more block";
          else if (pinned === 1)
            this.status = "Reset, unpin the block, then add another";
          else this.status = "All blocks are pinned · Reset, then unpin 2";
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
              ? "Place one loose block on top of another"
              : "Waiting to settle…";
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
    const unit = challenges[id].unit;
    const tail =
      this.best > startingBest
        ? "New best!"
        : "Best " + Math.max(savedBest, this.best) + unit;
    if (!this.status) return this.best + unit + " · " + tail;
    return (
      (this.best ? this.best + unit + " · " : "") + this.status + " · " + tail
    );
  }
}
