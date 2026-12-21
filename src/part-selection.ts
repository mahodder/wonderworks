import { defs, type Part } from "./registry.ts";
import { interactions } from "./examples.ts";
import { icon, esc } from "./icons.ts";
import { local } from "./builder.ts";

// A guide pairing can mean an aim, a position or a connection.
export function partners(k: string): [string, string][] {
  const extra: Record<string, [string, string][]> = {
    pump: [
      [
        "tank",
        "Run a water tube from the pump to the tank. Watch the water rise.",
      ],
      [
        "nozzle",
        "Connect the pump to the nozzle with a water tube. Turn the nozzle to aim the stream.",
      ],
      [
        "tap",
        "Run a tube from the pump to the tap. Tap the handle to stop the water.",
      ],
    ],
    tank: [
      [
        "levelsensor",
        "Place the sensor’s mark inside the tank. It sends a signal when the water reaches the mark.",
      ],
    ],
    battery: [
      [
        "lamp",
        "Run a gold power wire from the battery to the bulb to make it glow.",
      ],
    ],
  };
  return [...(extra[k] ?? []), ...interactions[k]];
}
export function suggestions(
  k: string,
  images: Record<string, string>,
  left: (k: string) => number,
) {
  return (
    partners(k)
      .filter(([other]) => left(other) > 0)
      .map(
        ([other, tip]) =>
          `<button class="pairing" data-act="partner:${other}"><img src="${images[other]}" alt=""><span><strong>${defs[other].name}</strong>${esc(tip)}</span>${icon("Plus")}</button>`,
      )
      .join("") ||
    "<p>No matching supplies left. Try moving a part already on the board.</p>"
  );
}
export function selectionName(p: Part, images: Record<string, string>) {
  const status = p.frozen ? "Locked" : p.fixed ? "Fixed" : "Movable";
  return `<button class="partName" data-act="guide:${p.kind}" aria-label="Info about ${defs[p.kind].name}"><img src="${images[p.kind]}" alt=""><span>${defs[p.kind].name}<small>${status}${p.group ? " · Grouped" : ""}</small></span>${icon("Info")}</button>`;
}
export function partsHere(parts: Part[], x: number, y: number, z: number) {
  const hits: number[] = [];
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    const [a, b] = local(p, x, y);
    if (
      !p.locked &&
      Math.abs(a) < p.w / 2 + 4 / z &&
      Math.abs(b) < p.h / 2 + 4 / z
    )
      hits.push(i);
  }
  return hits;
}
