import { edges, type Edge } from "./link-path.ts";
import { partLabel } from "./graph.ts";
import { carriesPower, electricLoad, type Part } from "./registry.ts";
import { fluidLink } from "./water-links.ts";
import { machineHint } from "./machine-hints.ts";
import { linkName } from "./assembly.ts";
import type { Run } from "./physics.ts";

// Walk upstream and downstream independently. Do not follow unrelated branches
// back through a common supplier. Feedback loops terminate at visited vertices.
export function traceLinks(ps: Part[], root: number) {
  const all = edges(ps),
    result = new Set<Edge>();
  for (const up of [true, false]) {
    const adjacent = new Map<number, Edge[]>();
    for (const e of all) {
      const id = up ? e.link.to : e.source;
      if (!adjacent.has(id)) adjacent.set(id, []);
      adjacent.get(id)!.push(e);
    }
    const queue = new Set([root]);
    for (const id of queue)
      for (const e of adjacent.get(id) ?? []) {
        result.add(e);
        queue.add(up ? e.source : e.link.to);
      }
  }
  return [...result];
}
export function status(r: Run, { source: i, link: l }: Edge) {
  const p = r.parts[i];
  if (r.gone.has(i) || r.gone.has(l.to)) return "Part gone";
  if (l.type === "wire")
    return !carriesPower(p.kind)
      ? r.circuit.active[i]
        ? "Signal on"
        : "Signal off"
      : r.power.carriesCurrent(i, l.to)
        ? "Current flowing"
        : r.power.volts[i] >= 0.05
          ? "Voltage present"
          : "No power";
  if (l.type === "air")
    return r.air.flow.has(l) ? "Air flowing" : "No air flow";
  if (fluidLink(l.type))
    return r.plumbing.streams.get(l)?.length
      ? "Water flowing"
      : "No water flow";
  if (l.type === "drive")
    return Math.abs(r.bodies[i]?.angularVelocity ?? 0) > 0.001 ||
      Math.abs(r.bodies[l.to]?.angularVelocity ?? 0) > 0.001
      ? "Turning"
      : "Check shaft motion";
  if (l.type === "rope" && r.drums.get(i)?.status)
    return r.drums.get(i)!.status;
  return "Attached";
}
export function traceAdvice(r: Run, root: number, list: Edge[]) {
  const ids = new Set([root, ...list.flatMap((e) => [e.source, e.link.to])]);
  const hint = machineHint(r);
  if (hint && ids.has(hint.target)) return hint.advice;
  for (const i of ids) {
    const p = r.parts[i];
    if (!p || r.gone.has(i)) continue;
    const inputs = list.filter(
      (e) => e.link.to === i && e.link.type === "wire",
    );
    if (
      electricLoad(p.kind) &&
      inputs.length &&
      !inputs.some((e) => carriesPower(r.parts[e.source].kind))
    )
      return "The signal tells this part when to run. Add a wire from a battery for power.";
    if (
      p.kind === "switch" &&
      !r.circuit.active[i] &&
      inputs.some((e) => r.power.volts[e.source] >= 0.05)
    )
      return (
        "Power reaches " +
        partLabel(r.parts, i) +
        ". Close Trace and tap the toggle."
      );
    if ((p.kind === "tap" || p.kind === "airvalve") && !r.circuit.active[i])
      return (
        "Check " + partLabel(r.parts, i) + ". Close Trace and try opening it."
      );
  }
  return list.length
    ? "Choose a part to follow its connections."
    : "This part has no connections. Try a part with a wire, tube or rope.";
}
