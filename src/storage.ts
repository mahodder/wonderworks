import type { Part } from "./registry.ts";
export type Design = {
  puzzle?: import("./custom.ts").Rules;
  scale?: number;
  frame?: number;
  portrait?: boolean;
  challenge?: number;
  parts: Part[];
  level: number;
  title: string;
};
export type Save = Design & { id: number; favorite?: boolean; folder?: string };
type Data = {
  version: 1;
  music: number;
  recent: string[];
  blueprint: boolean;
  favorites: string[];
  timelineHidden: boolean;
  beamPreview: boolean;
  trails: boolean;
  ambience: number;
  environment: string;
  best: number[];
  kits: Design[];
  previous?: Design;
  older: Design[];
  draft?: Design;
  saves: Save[];
  stars: number[];
  volume: number;
  interfaceVolume: number;
  unmute?: number[];
  grid: number;
  snap: boolean;
  gravity: number;
};
const base = "wonderworks.v1";
export let profiles: string[] = ["Inventor"];
export let current = 0;
try {
  profiles = JSON.parse(
    localStorage.getItem(base + ".profiles") || '["Inventor"]',
  );
  current = Number(localStorage.getItem(base + ".player")) || 0;
} catch {}
function key() {
  return current ? base + "." + current : base;
}
const defaults: Data = {
  version: 1,
  music: 0,
  recent: [],
  blueprint: false,
  favorites: [],
  timelineHidden: false,
  beamPreview: true,
  trails: false,
  ambience: 0,
  environment: "Inventor’s Workshop",
  best: [],
  kits: [],
  saves: [],
  older: [],
  stars: [],
  volume: 0.6,
  interfaceVolume: 0.6,
  grid: 0,
  snap: false,
  gravity: 1,
};
type Store = Pick<Storage, "getItem" | "setItem">;
const browserStore: Store = {
  getItem: (k) => localStorage.getItem(k),
  setItem: (k, v) => localStorage.setItem(k, v),
};
export function read(store: Store = browserStore): Data {
  try {
    const saved = JSON.parse(store.getItem(key()) || "{}");
    const result = { ...structuredClone(defaults), ...saved };
    result.interfaceVolume = saved.interfaceVolume ?? result.volume;
    if (result.unmute?.length === 3) result.unmute.push(result.unmute[0]);
    return result;
  } catch {
    return structuredClone(defaults);
  }
}
export const data = read();
// Write a candidate snapshot first. Failed retries must not change the live gallery or recovery ring.
export function commitLibrary(
  changes: Partial<Pick<Data, "saves" | "kits">>,
  store: Store = browserStore,
) {
  const candidate = { ...data, ...changes, older: data.older.slice() };
  for (;;) {
    try {
      store.setItem(key(), JSON.stringify(candidate));
      Object.assign(data, changes, { older: candidate.older });
      return true;
    } catch (error) {
      if (
        !candidate.older.length ||
        !(error instanceof DOMException) ||
        error.name !== "QuotaExceededError"
      )
        return false;
      candidate.older.pop();
    }
  }
}
export function persist() {
  return commitLibrary({});
}

export function player(i: number, name?: string) {
  try {
    if (name) {
      profiles.push(name);
      localStorage.setItem(base + ".profiles", JSON.stringify(profiles));
      i = profiles.length - 1;
    }
    localStorage.setItem(base + ".player", String(i));
    current = i;
    for (const k of Object.keys(data)) delete (data as any)[k];
    Object.assign(data, read());
    return true;
  } catch {
    return false;
  }
}

// Preserve earlier drafts in a bounded ring. The live draft always takes priority
// over extra recovery copies if the browser's storage quota is tight.
export function checkpoint(d: Design) {
  if (!d.parts.length || d.level !== -1) return;
  const json = JSON.stringify(d);
  if (json === JSON.stringify(data.previous)) return;
  if (data.previous?.parts.length) {
    const previous = data.previous;
    data.older = [
      previous,
      ...data.older.filter(
        (q) => JSON.stringify(q) !== JSON.stringify(previous),
      ),
    ].slice(0, 4);
  }
  data.previous = structuredClone(d);
}
