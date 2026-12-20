import { pumpLimits } from "./water-controls.ts";
import {
  cylinder,
  vesselMinimum,
  reservoir,
  vessel,
  validWaterLinks,
} from "./water-links.ts";
import { readProgram, starter } from "./program.ts";
import { readCover, sourceTitle } from "./inventions.ts";
import { rules } from "./custom.ts";
import {
  opticalBounds,
  channels,
  defs,
  isPartKey,
  type Part,
  type Link,
} from "./registry.ts";
import type { Design } from "./storage.ts";
import { clamp, bound } from "./builder.ts";
import { dimensions } from "./board.ts";
export const maxProjectParts = 5000;
export const maxProjectSize = 4_000_000;
export function portable(d: Design) {
  return JSON.stringify({
    version: 1,
    puzzle: d.puzzle,
    cover: readCover(d.cover),
    remixOf: sourceTitle(d.remixOf),
    scale: d.scale,
    frame: d.frame,
    title: d.title,
    portrait: !!d.portrait,
    parts: d.parts,
  });
}
export function encode(d: Design) {
  const bytes = new TextEncoder().encode(portable(d));
  let s = "";
  for (let i = 0; i < bytes.length; i += 4096)
    s += String.fromCharCode(...bytes.slice(i, i + 4096));
  return "WW1-" + btoa(s);
}
export function decode(raw: string): Design {
  const invalid = () => {
    throw Error("Invalid creation");
  };
  if (raw.length > maxProjectSize) invalid();
  const text = raw.trim();
  const obj = JSON.parse(
    text.startsWith("WW1-")
      ? new TextDecoder().decode(
          Uint8Array.from(atob(text.slice(4)), (x) => x.charCodeAt(0)),
        )
      : text,
  );
  if (
    obj.version !== 1 ||
    !Array.isArray(obj.parts) ||
    obj.parts.length > maxProjectParts
  )
    invalid();
  const scale = [1, 1.5, 2].includes(obj.scale) ? obj.scale : undefined;
  const frame =
    Number.isFinite(obj.frame) && obj.frame >= 0.4 && obj.frame <= 2.5
      ? obj.frame
      : undefined;
  const board = dimensions(!!obj.portrait, scale, frame);
  const parts: Part[] = obj.parts.map((p: Part, i: number) => {
    if (!isPartKey(p.kind) || ![p.x, p.y, p.w, p.h, p.a].every(Number.isFinite))
      invalid();
    const q: Part = {
      kind: p.kind,
      x: p.x,
      y: p.y,
      w: clamp(p.w, vesselMinimum(p.kind), board.width),
      h: clamp(p.h, vesselMinimum(p.kind), board.height),
      a: p.a % 360,
      fixed: !!p.fixed,
    };
    if (defs[p.kind].round) q.h = q.w = Math.min(200, q.w);
    if (cylinder(q.kind)) {
      if (Number.isFinite(p.area)) q.area = clamp(p.area!, 0.5, 3);
      if (Number.isFinite(p.stroke)) q.stroke = clamp(p.stroke!, 40, 320);
    }
    if(["parcel","reader","stamper","feeder","dispatch"].includes(q.kind)&&Number.isInteger(p.route))
      q.route=clamp(p.route!,0,q.kind==="feeder"||q.kind==="dispatch"?2:1);
    if(["feeder","batch"].includes(q.kind)&&Number.isFinite(p.batchSize))q.batchSize=clamp(Math.round(p.batchSize!),1,20);
    if(q.kind==="airtank"&&Number.isFinite(p.initialAir))q.initialAir=clamp(p.initialAir!,0,100);
    if(["airlauncher","pressureswitch"].includes(q.kind)&&Number.isFinite(p.threshold))q.threshold=clamp(p.threshold!,10,90);
    if (q.kind === "pump") {
      if (p.autoFill === true) q.autoFill = true;
      const { low, high } = pumpLimits({
        ...q,
        startAt: Number.isFinite(p.startAt) ? p.startAt : undefined,
        stopAt: Number.isFinite(p.stopAt) ? p.stopAt : undefined,
      });
      if (Number.isFinite(p.startAt) || Number.isFinite(p.stopAt)) {
        q.startAt = low;
        q.stopAt = high;
      }
    }
    if (q.kind === "battery") {
      if (Number.isFinite(p.initialCharge))
        q.initialCharge = clamp(p.initialCharge!, 0, 100);
      if (Number.isFinite(p.currentLimit))
        q.currentLimit = clamp(p.currentLimit!, 0.1, 10);
    }
    if (q.kind === "controller")
      q.program = p.program === undefined ? starter() : readProgram(p.program);
    if (q.kind === "winch") {
      if (Number.isFinite(p.spool)) q.spool = clamp(p.spool!, 10, 60);
      if (Number.isFinite(p.minRope)) q.minRope = clamp(p.minRope!, 1, 3200);
      if (Number.isFinite(p.maxRope)) q.maxRope = clamp(p.maxRope!, 1, 3200);
      if (q.minRope && q.maxRope && q.minRope > q.maxRope)
        [q.minRope, q.maxRope] = [q.maxRope, q.minRope];
    }
    if (Number.isSafeInteger(p.group) && p.group! > 0) q.group = p.group;
    if (typeof p.color === "string" && /^#[a-f\d]{6}$/i.test(p.color))
      q.color = p.color;
    for (const k of ["reverse", "mirror", "flip", "frozen"] as const)
      if (p[k]) q[k] = true;
    for (const k of [
      "weight",
      "bounce",
      "friction",
      "delay",
      "strength",
    ] as const)
      if (Number.isFinite(p[k]))
        q[k] = clamp(
          p[k]!,
          k === "bounce" || k === "friction" ? 0 : 0.1,
          k === "delay" ? 30 : k === "bounce" || k === "friction" ? 1 : 4,
        );
    if (q.kind === "nozzle" && q.strength !== undefined)
      q.strength = Math.min(2, q.strength);
    if (q.kind === "tap" && q.strength !== undefined)
      q.strength = Math.min(1, q.strength);
    if (
      q.kind === "motor" &&
      (p.stopMode === "coast" ||
        p.stopMode === "brake" ||
        p.stopMode === "lock")
    )
      q.stopMode = p.stopMode;
    for (const key of ["torque", "accel", "rolling"] as const)
      if (Number.isFinite(p[key])) q[key] = clamp(p[key]!, 0, 4);
    if (
      channels.includes(q.kind) &&
      Number.isInteger(p.channel) &&
      p.channel! >= 1 &&
      p.channel! <= 8
    )
      q.channel = p.channel;
    if (
      ["laser", "colorsensor", "filter", "flashlight"].includes(q.kind) &&
      Number.isInteger(p.band) &&
      p.band! >= 0 &&
      p.band! <= (q.kind === "colorsensor" ? 6 : q.kind === "filter" ? 2 : 3)
    )
      q.band = p.band;
    for (const id of Object.keys(
      opticalBounds,
    ) as (keyof typeof opticalBounds)[]) {
      const [min, max] = opticalBounds[id];
      if (Number.isFinite(p[id])) q[id] = clamp(p[id]!, min, max);
    }
    if (q.kind === "spring" && typeof p.powered === "boolean")
      q.powered = p.powered;
    if (q.kind === "planet" && typeof p.assist === "boolean")
      q.assist = p.assist;
    if (q.kind === "inflatable" && p.heatVent === true) q.heatVent = true;
    if (q.kind === "cage" && p.open) q.open = true;
    if (vessel(q.kind) && Number.isFinite(p.initialWater))
      q.initialWater = clamp(p.initialWater!, 0, 100);
    if (reservoir(q.kind)) {
      if (p.open === true) q.open = true;
      if (Number.isFinite(p.drainRate))
        q.drainRate = clamp(p.drainRate!, 1, 30);
    }
    if (p.motion) {
      const { x, y, spin } = p.motion;
      if (![x, y, spin].every(Number.isFinite)) invalid();
      q.motion = {
        x: clamp(x, -180, 180),
        y: clamp(y, -180, 180),
        spin: clamp(spin, -3, 3),
      };
    }
    if (p.links) {
      if (!Array.isArray(p.links) || p.links.length > obj.parts.length * 6)
        invalid();
      q.links = p.links.map(
        ({
          type,
          to,
          length,
          tension,
          from,
          end,
          damping,
          flex,
          belt,
        }: Link) => {
          if (
            ![
              "tube",
              "hose",
              "air",
              "overflow",
              "chain",
              "wire",
              "hinge",
              "rope",
              "rod",
              "drive",
              "coil",
            ].includes(type) ||
            !Number.isInteger(to) ||
            to < 0 ||
            to === i ||
            to >= obj.parts.length
          )
            invalid();
          const link: Link = { type, to };
          if (type === "drive" && (belt === "open" || belt === "crossed"))
            link.belt = belt;
          if (["rope", "chain", "coil", "rod", "hinge"].includes(type)) {
            if (Number.isFinite(from)) link.from = clamp(from!, -1, 1);
            if (Number.isFinite(end)) link.end = clamp(end!, -1, 1);
          }
          if (type === "coil" && Number.isFinite(damping))
            link.damping = clamp(damping!, 0, 0.5);
          if (type === "rope" && flex === true) link.flex = true;
          if (type === "rope" || type === "coil") {
            if (Number.isFinite(length)) link.length = clamp(length!, 1, 3200);
            if (Number.isFinite(tension))
              link.tension = clamp(tension!, 0.05, 1);
          }
          return link;
        },
      );
    }
    bound(q, board);
    return q;
  });
  if (!validWaterLinks(parts)) invalid();
  const cover = readCover(obj.cover),
    remixOf = sourceTitle(obj.remixOf);
  return {
    ...(cover ? { cover } : {}),
    ...(remixOf ? { remixOf } : {}),
    ...(scale ? { scale } : {}),
    ...(frame ? { frame } : {}),
    ...(obj.puzzle ? { puzzle: rules(obj.puzzle, parts) } : {}),
    title: String(obj.title || "Imported machine").slice(0, 50),
    parts,
    portrait: !!obj.portrait,
    level: -1,
  };
}
export function download(d: Design) {
  const url = URL.createObjectURL(
    new Blob([portable(d)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = d.title.replace(/[^a-z0-9 _-]/gi, "_") + ".wonderworks.json";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
