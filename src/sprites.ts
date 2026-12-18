import { yieldAtContact, details } from "./motion-details.ts";
import type { PartFrame } from "./part-animation.ts";
import { toy } from "./art.ts";
import { rolling, defs, rad, type Part } from "./registry.ts";

// Cache the housing only. Sweeps, optical highlights and impacts stay live.
const sprites = new Map<string, HTMLCanvasElement>();
export function sprite(
  c: CanvasRenderingContext2D,
  p: Part,
  partCount: number,
  frame?: PartFrame,
  active = false,
) {
  const impact = frame && frame.age < 48;
  const instrument =
    p.kind === "sensor" ||
    p.kind === "laser" ||
    p.kind === "splitter" ||
    p.kind === "receiver";
  if ((!instrument && partCount < 40) || p.w * p.h > 30000) return false;
  if (
    !instrument &&
    ((impact && defs[p.kind].group === "Build") ||
      p.kind === "balloon" ||
      p.kind === "rubber" ||
      rolling.has(p.kind) ||
      !["Balls", "Build"].includes(defs[p.kind].group))
  )
    return false;
  // Keep the eye's animated aperture live until it settles.
  const level = p.kind === "receiver" && frame ? Math.round(frame.level) : 0;
  if (p.kind === "receiver" && frame && Math.abs(frame.level - level) > 0.001)
    return false;
  const key = [
    p.kind,
    p.w,
    p.h,
    p.color,
    p.mirror,
    p.flip,
    p.band,
    instrument && active,
    level,
  ].join("/");
  let image = sprites.get(key);
  if (!image) {
    if (sprites.size >= 72) sprites.delete(sprites.keys().next().value!);
    image = document.createElement("canvas");
    // The sensor antenna extends above the housing, or below when flipped.
    const pad = p.kind === "sensor" ? Math.max(24, p.h * 0.45) : 24;
    image.width = Math.ceil(p.w + 48) * 2;
    image.height = Math.ceil(p.h + pad * 2) * 2;
    const ctx = image.getContext("2d")!;
    ctx.translate(image.width / 2, image.height / 2);
    ctx.scale(2, 2);
    toy(
      ctx,
      { ...p, x: 0, y: 0, a: 0 },
      0,
      active,
      0,
      0,
      0,
      -1,
      undefined,
      level && frame ? { ...frame, clock: undefined, level } : undefined,
    );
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
  if (frame && (impact || instrument)) details(c, p, frame, active, 0);
  c.restore();
  return true;
}
