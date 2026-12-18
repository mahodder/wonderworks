import { yieldAtContact, details } from "./motion-details.ts";
import type { PartFrame } from "./part-animation.ts";
import { toy } from "./art.ts";
import { rolling, defs, rad, type Part } from "./registry.ts";

// Only cache artwork with no changing lights, moving pieces or time-based effects.
const sprites = new Map<string, HTMLCanvasElement>();
export function sprite(
  c: CanvasRenderingContext2D,
  p: Part,
  frame?: PartFrame,
) {
  const impact = frame && frame.age < 48;
  if (
    (impact && defs[p.kind].group === "Build") ||
    p.kind === "balloon" ||
    p.kind === "rubber" ||
    rolling.has(p.kind) ||
    !["Balls", "Build"].includes(defs[p.kind].group) ||
    p.w * p.h > 30000
  )
    return false;
  const key = [p.kind, p.w, p.h, p.color, p.mirror, p.flip].join("/");
  let image = sprites.get(key);
  if (!image) {
    if (sprites.size >= 72) sprites.delete(sprites.keys().next().value!);
    image = document.createElement("canvas");
    image.width = Math.ceil(p.w + 48) * 2;
    image.height = Math.ceil(p.h + 48) * 2;
    const ctx = image.getContext("2d")!;
    ctx.translate(image.width / 2, image.height / 2);
    ctx.scale(2, 2);
    toy(ctx, { ...p, x: 0, y: 0, a: 0 });
    sprites.set(key, image);
  }
  c.save();
  c.translate(p.x, p.y);
  if (impact) yieldAtContact(c, p, frame);
  c.rotate(rad(p.a));
  c.drawImage(
    image,
    -image.width / 4,
    -image.height / 4,
    image.width / 2,
    image.height / 2,
  );
  if (impact) details(c, p, frame, false, 0);
  c.restore();
  return true;
}
