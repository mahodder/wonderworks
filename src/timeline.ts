import { Run } from "./physics.ts";
import { Recording } from "./replay.ts";
import { Score } from "./challenges.ts";
import type { Part } from "./registry.ts";
export const analysisView = {
  diagnostics: false,
  vectors: false,
  ghost: [] as Part[],
  follow: -1,
};
// Re-solve in small chunks, leaving the active world intact until the seek succeeds.
export async function reconstruct(
  parts: Part[],
  gravity: number,
  board: { width: number; height: number },
  events: Recording["events"],
  tick: number,
  challenge?: number,
  cancel = () => false,
) {
  const r = new Run(parts, gravity, undefined, board),
    rec = new Recording(),
    score = new Score();
  rec.events = events.slice();
  rec.replay();
  let last = performance.now();
  while (r.ticks < tick) {
    rec.step(r);
    r.step();
    if (challenge !== undefined) score.step(challenge, r);
    if (r.ticks % 16 === 0 && performance.now() - last > 14) {
      await new Promise((resolve) => setTimeout(resolve, 0));
      if (cancel()) return;
      last = performance.now();
    }
  }
  return { r, rec, score };
}
