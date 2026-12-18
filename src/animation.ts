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
  for (let i = 0; i < 25; i++) {
    const x = (i * 217.78 + t * 0.05) % w,
      y = (h + i * 37.7 - ((t * 0.08) % h)) % h;
    c.globalAlpha = 0.21 + 0.15 * Math.sin(i + t * 0.03);
    if (scene === 6 || scene === 5) {
      c.beginPath();
      c.arc(x + Math.cos(t * 0.02 + i) * 6, y, (i % 6) + 2, 0, 7);
      c.strokeStyle = "#b6edff";
      c.lineWidth = 1;
      c.stroke();
    } else if (scene === 3) {
      c.fillStyle = "#e8faff";
      c.fillRect(x, y, 1, 6);
      c.fillRect(x - 2.5, y + 2.5, 6, 1);
    } else {
      c.fillStyle =
        scene === 8 || scene === 1
          ? "#def985"
          : scene === 7
            ? "#ffafed"
            : "#ffe8a4";
      c.beginPath();
      c.arc(x, y, (i % 3) + 1, 0, 7);
      c.fill();
    }
  }
  for (const [i, when] of r.bursts) {
    const age = (t - when) / 85;
    if (age >= 1) continue;
    const p = r.parts[i];
    burstArt(c, p, t - when);
  }
  c.restore();
}
