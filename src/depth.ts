import { toy } from "./art.ts";
import { defs, rad, zones, type Part } from "./registry.ts";

type C = CanvasRenderingContext2D;
const masks = new Map<string, HTMLCanvasElement>();
const flat = new Set([
  "windturbine",
  ...zones,
  "forcefield",
  "bubble",
  "blackhole",
  "glass",
  "lens",
  "glassblock",
  "filter",
  "polarizer",
  "splitter",
]);
const moving = new Set([
  "reader","stamper","diverter","dispatch",
  "airpiston","inflatable",
  "hydrolift",
  "ram",
  "glove",
  "gate",
  "scissors",
  "claw",
  "chimes",
  "plunger",
  "cage",
  "rocket",
  "candle",
  "fan",
  "party",
  "teapot",
  "laser",
  "sensor",
]);

// Cache just the painted alpha, including open spaces in tracks and baskets.
// A low resolution penumbra stays soft even at the closest board zoom.
function silhouette(p: Part) {
  const key = [p.kind, p.w, p.h, p.open].join("/");
  let mask = masks.get(key);
  if (mask) return mask;
  mask = document.createElement("canvas");
  const scale = Math.min(1, 280 / Math.max(p.w, p.h));
  mask.width = Math.ceil((p.w + 32) * scale);
  mask.height = Math.ceil((p.h + 32) * scale);
  const m = mask.getContext("2d")!;
  m.translate(mask.width / 2, mask.height / 2);
  m.scale(scale, scale);
  toy(m, { ...p, x: 0, y: 0, a: 0, mirror: false, flip: false }, 1, false);
  m.resetTransform();
  m.globalCompositeOperation = "source-in";
  m.fillStyle = "#071325";
  m.fillRect(0, 0, mask.width, mask.height);
  if (masks.size >= 96) masks.delete(masks.keys().next().value!);
  masks.set(key, mask);
  return mask;
}
export function shadePart(
  c: C,
  p: Part,
  dense: boolean,
  lift = false,
  active = false,
) {
  if (flat.has(p.kind) || (p.kind === "gate" && active)) return;
  const round = defs[p.kind].round;
  const rise = lift ? 13 : p.fixed ? 3 : 5;
  const x = p.x + rise * 0.46,
    y = p.y + rise;
  if (round && dense) {
    c.beginPath();
    c.ellipse(x, y, p.w * 0.49, p.h * 0.49, 0, 0, 7);
    c.fillStyle = "#05132764";
    c.fill();
    return;
  }
  c.save();
  c.translate(x, y);
  c.rotate(rad(p.a));
  c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
  if (moving.has(p.kind)) {
    // Keep the shadow under the fixed housing, clear of moving ends.
    c.fillStyle = "#05132752";
    c.beginPath();
    if (p.kind === "gate")
      c.roundRect(-p.w * 0.49, -p.h * 0.46, p.w * 0.98, p.h * 0.92, 3);
    else
      c.ellipse(
        p.kind === "glove" ? -p.w * 0.26 : 0,
        p.h * 0.12,
        p.w * (p.kind === "glove" ? 0.21 : 0.39),
        p.h * 0.32,
        0,
        0,
        7,
      );
    c.fill();
  } else {
    const mask = silhouette(p);
    const draw = (pad: number, alpha: number) => {
      c.globalAlpha = alpha;
      c.drawImage(
        mask,
        -p.w / 2 - 16 - pad,
        -p.h / 2 - 16 - pad,
        p.w + 32 + pad * 2,
        p.h + 32 + pad * 2,
      );
    };
    if (!dense) draw(lift ? 6 : 2, 0.15);
    draw(0, lift ? 0.26 : 0.35);
  }
  c.restore();
}
