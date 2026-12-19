import { Run } from "./physics.ts";
import { Recording } from "./replay.ts";
import type { Part } from "./registry.ts";

export type Board = { width: number; height: number };
export type Shot = { x: number; y: number; zoom: number };
const clamp = (n: number, limit: number) =>
  Math.max(-limit, Math.min(limit, n));
const featured = new Set([
  "bell",
  "party",
  "cannon",
  "keys",
  "drum",
  "gong",
  "chimes",
  "dynamite",
  "tnt",
  "crate",
  "glass",
  "popgun",
  "spring",
  "lamp",
  "rocket",
  "receiver",
  "speaker",
  "portal",
]);

// Work in simulation ticks so a slow device and a single step see the same shot.
export class Director {
  readonly center: Shot;
  readonly shot: Shot;
  private target: Shot;
  private tracking = -1;
  private hold = 0;
  private highlight = -1000;
  private board: Board;
  constructor(board: Board) {
    this.board = board;
    this.center = { x: board.width / 2, y: board.height / 2, zoom: 1 };
    this.shot = { ...this.center };
    this.target = this.center;
  }
  speed(tick: number) {
    const age = tick - this.highlight;
    if (age < 0 || age >= 54) return 1;
    return 0.36 + 0.64 * Math.max(0, (age - 24) / 30);
  }
  update(r: Run) {
    const t = r.ticks;
    if (t % 4 === 0) {
      let best = 0,
        id = -1,
        point: Shot | undefined;
      const offer = (
        x: number,
        y: number,
        zoom: number,
        score: number,
        index = -1,
      ) => {
        if (
          score <= best ||
          x < 0 ||
          x > this.board.width ||
          y < 0 ||
          y > this.board.height
        )
          return;
        point = { x, y, zoom };
        best = score;
        id = index;
      };
      for (const [i, at] of r.bursts) {
        if (t - at >= 4) continue;
        const p = r.parts[i];
        offer(
          p.x,
          p.y,
          featured.has(p.kind) ? 1.62 : 1.42,
          featured.has(p.kind) ? 20 : 10,
        );
      }
      for (const h of r.animation.impacts.hits)
        if (t - h.at < 4 && h.power > 0.45) offer(h.x, h.y, 1.63, 11 + h.power);
      for (const [i, water] of r.animation.water.pools) {
        const w = water.waves.at(-1);
        if (w?.spray && t - w.at < 4 && w.power > 0.38) {
          const p = r.parts[i],
            a = (p.a * Math.PI) / 180,
            dy = p.h * (p.flip ? 0.5 : -0.5);
          offer(
            p.x + w.x * Math.cos(a) - dy * Math.sin(a),
            p.y + w.x * Math.sin(a) + dy * Math.cos(a),
            1.54,
            14,
          );
        }
      }
      for (const [i, p] of r.parts.entries()) {
        if (r.gone.has(i)) continue;
        const b = r.bodies[i];
        if (
          t > 4 &&
          featured.has(p.kind) &&
          (t - (r.animation.get(i)?.poweredAt ?? -1000) < 4 ||
            t - (r.notes.get(i)?.at ?? -1000) < 4)
        )
          offer(p.x, p.y, 1.56, 16);
        if (!b.isStatic && b.speed > 0.45) {
          const size = Math.max(
            p.w / this.board.width,
            p.h / this.board.height,
          );
          offer(
            p.x + clamp(b.velocity.x * 6, 60),
            p.y + clamp(b.velocity.y * 6, 60),
            Math.max(1.05, Math.min(1.68, 0.62 / size, 1.76 - b.speed * 0.023)),
            Math.min(8, b.speed) + (i === this.tracking ? 1.8 : 0),
            i,
          );
        }
      }
      for (const { body: b } of r.actions.balls)
        if (b.speed > 1) offer(b.position.x, b.position.y, 1.44, 8.5);
      if (best >= 10) {
        if (t >= this.hold || best >= 16) {
          this.target = point!;
          this.hold = t + 32;
          this.tracking = -1;
          if (best >= 11 && t - this.highlight >= 144) this.highlight = t;
        }
      } else if (t >= this.hold) {
        this.target = point ?? this.center;
        this.tracking = id;
      }
    }
    const s = this.shot;
    // Widen the shot during a long hand-off. Hold on close events instead of cutting.
    const distance = Math.hypot(
      (this.target.x - s.x) / this.board.width,
      (this.target.y - s.y) / this.board.height,
    );
    s.zoom +=
      (Math.max(1, this.target.zoom - distance * 1.65) - s.zoom) * 0.047;
    s.x += (this.target.x - s.x) * 0.073;
    s.y += (this.target.y - s.y) * 0.073;
  }
}

// A separate run consumes a copy of the inputs. No live score, saves or editor hooks.
export class Screening {
  readonly run: Run;
  readonly rec = new Recording();
  readonly director: Director;
  private carry = 0;
  readonly end: number;
  constructor(
    parts: Part[],
    gravity: number,
    board: Board,
    events: Recording["events"],
    end: number,
    sound?: Run["sound"],
  ) {
    this.end = end;
    this.run = new Run(parts, gravity, sound, board);
    this.director = new Director(board);
    this.rec.events = events.slice();
    this.rec.replay();
  }
  get finished() {
    return this.run.ticks >= this.end;
  }
  rate(slow: boolean) {
    return slow
      ? Math.min(
          this.director.speed(this.run.ticks),
          this.end - this.run.ticks <= 24 ? 0.55 : 1,
        )
      : 1;
  }
  advance(ms: number, slow: boolean) {
    this.carry += (ms * 120) / 1000;
    while (!this.finished) {
      const cost = 1 / this.rate(slow);
      if (this.carry < cost) break;
      this.carry -= cost;
      this.rec.step(this.run);
      this.run.step();
      this.director.update(this.run);
    }
  }
}
