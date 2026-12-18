import type { Design } from "./storage.ts";
import { dimensions } from "./board.ts";
import { partBounds } from "./builder.ts";
import { subset } from "./graph.ts";

export const inks = {
  Lagoon: ["#317d75", "#0b3536"],
  Twilight: ["#4c69a7", "#162449"],
  Plum: ["#965583", "#41203f"],
  Forest: ["#577d51", "#193c30"],
};
export type Cover = { ink: keyof typeof inks; whole: boolean };
export const defaultCover: Cover = { ink: "Lagoon", whole: false };

// Store only drawing choices. Never load an image URL or arbitrary style from a project.
export function readCover(value: unknown): Cover | undefined {
  if (
    !value ||
    typeof value !== "object" ||
    !("ink" in value) ||
    typeof value.ink !== "string" ||
    !Object.hasOwn(inks, value.ink)
  )
    return;
  return {
    ink: value.ink as Cover["ink"],
    whole: "whole" in value && value.whole === true,
  };
}
export function sourceTitle(value: unknown) {
  return typeof value === "string"
    ? value.trim().slice(0, 50) || undefined
    : undefined;
}

export function coverView(d: Design, whole: boolean) {
  const { width, height } = dimensions(d.portrait, d.scale, d.frame);
  const { x, y, w, h } =
    whole || !d.parts.length
      ? { x: 0, y: 0, w: width, h: height }
      : partBounds(d.parts);
  const z = Math.min(328 / w, 184 / h);
  return { x: 180 - (x + w / 2) * z, y: 108 - (y + h / 2) * z, z };
}

// Preserve pinned parts and all internal connections. Editor locks, puzzle
// rules, score targets and gallery metadata belong to the original.
export function component(d: Design, ids = d.parts.map((_, i) => i)): Design {
  const parts = subset(d.parts, ids);
  for (const p of parts) {
    delete p.locked;
    delete p.frozen;
  }
  return {
    title: d.title,
    level: -1,
    parts,
    portrait: d.portrait,
    scale: d.scale,
    frame: d.frame,
    cover: readCover(d.cover),
    remixOf: sourceTitle(d.remixOf),
  };
}
export function remix(d: Design): Design {
  const title = sourceTitle(d.title) ?? "My machine";
  return {
    ...component(d),
    title: "Remix of " + title.slice(0, 41),
    remixOf: title,
  };
}
