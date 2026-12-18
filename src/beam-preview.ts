import { Run } from "./physics.ts";
import type { Part } from "./registry.ts";
let signature = "",
  preview: Run | undefined;
// Isolate preview signals and popped toys from the editable design.
export function previewLight(parts: Part[], width: number, height: number) {
  if (!parts.some((p) => p.kind === "laser" || p.kind === "flashlight")) return;
  const key = JSON.stringify([width, height, parts]);
  if (key !== signature) {
    const r = new Run(parts, 1, undefined, { width, height });
    for (let i = 0; i < 3; i++) {
      const prev = r.circuit.active;
      r.circuit.tick(r.parts, r.gone, r.rings, r.sound);
      r.power.tick(r, prev);
    }
    r.science.prepare(r);
    r.actions.light(r);
    preview = r;
    signature = key;
  }
  return preview;
}
