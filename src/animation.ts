import { atmosphere } from "./atmosphere.ts";
import { burstArt } from "./burst-art.ts";
import { data } from "./storage.ts";
import type { Run } from "./physics.ts";
export const environments = [
  "Inventor’s Workshop",
  "Backyard Treehouse",
  "Clockwork Tower",
  "Space Station",
  "Toy Factory",
  "Science Laboratory",
  "Underwater Laboratory",
  "Candy Factory",
  "Jungle Workshop",
  "Steampunk Airship",
];
export function animate(
  c: CanvasRenderingContext2D,
  r: Run,
  w: number,
  h: number,
) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  c.save();
  const t = r.ticks;
  const scene = environments.indexOf(data.environment);
  atmosphere(c, scene, t, w, h);
  for (const [i, when] of r.bursts) {
    const age = (t - when) / 85;
    if (age >= 1) continue;
    const p = r.parts[i];
    burstArt(c, p, t - when);
  }
  c.restore();
}
