import type { Part } from "./registry.ts";
export type Design = {
  cover?: import("./inventions.ts").Cover;
  remixOf?: string;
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
  discoveries: string[];
  volume: number;
  interfaceVolume: number;
  unmute?: number[];
  grid: number;
  snap: boolean;
  gravity: number;
};
const base = "wonderworks.v1";
function key(index: number) {
  return index ? base + "." + index : base;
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
  discoveries: [],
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
function names(store: Store): string[] {
  const raw = store.getItem(base + ".profiles");
  if (raw === null) return ["Inventor"];
  const list: unknown = JSON.parse(raw);
  if (
    !Array.isArray(list) ||
    !list.length ||
    !list.every((n) => typeof n === "string" && n.trim())
  )
    throw Error("Invalid player list");
  return list;
}
function validIndex(i: number, list: string[]) {
  return Number.isInteger(i) && i >= 0 && i < list.length;
}
export function profileIndex(store: Store = browserStore) {
  try {
    const profiles = names(store);
    const i = Number(store.getItem(base + ".player"));
    return { profiles, current: validIndex(i, profiles) ? i : 0 };
  } catch {
    return { profiles: ["Inventor"], current: 0 };
  }
}
export let { profiles, current } = profileIndex();
function load(store: Store, index: number): Data {
  const saved = JSON.parse(store.getItem(key(index)) ?? "{}");
  if (!saved || typeof saved !== "object" || Array.isArray(saved))
    throw Error("Invalid profile");
  const result = { ...structuredClone(defaults), ...saved };
  result.discoveries = Array.isArray(saved.discoveries)
    ? saved.discoveries.filter((key: unknown) => typeof key === "string")
    : [];
  result.interfaceVolume = saved.interfaceVolume ?? result.volume;
  if (result.unmute?.length === 3) result.unmute.push(result.unmute[0]);
  return result;
}
export function read(store: Store = browserStore): Data {
  try {
    return load(store, current);
  } catch {
    return structuredClone(defaults);
  }
}
export const data = read();
// Write a candidate snapshot first. Failed retries must not change the live gallery or recovery ring.
export function commitLibrary(
  changes: Partial<Pick<Data, "saves" | "kits" | "discoveries" | "draft">>,
  store: Store = browserStore,
) {
  const candidate = { ...data, ...changes, older: data.older.slice() };
  for (;;) {
    try {
      store.setItem(key(current), JSON.stringify(candidate));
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

// Names and selection use separate v1 keys. Publish each only after its write succeeds.
export function player(i: number, name?: string, store: Store = browserStore) {
  let created = false;
  try {
    const list = names(store);
    if (name !== undefined) {
      const label = name.trim();
      if (!label) return "failed";
      i = list.length;
      // A missing or truncated directory must never cause reuse of a numbered save.
      if (store.getItem(key(i)) !== null) return "failed";
      list.push(label);
      store.setItem(base + ".profiles", JSON.stringify(list));
      profiles = list;
      created = true;
    }
    if (!validIndex(i, list) || list[i] !== profiles[i]) return "failed";
    const next = load(store, i);
    store.setItem(base + ".player", String(i));
    profiles = list;
    current = i;
    for (const field of Object.keys(data)) Reflect.deleteProperty(data, field);
    Object.assign(data, next);
    return "active";
  } catch {
    return created ? "created" : "failed";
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
