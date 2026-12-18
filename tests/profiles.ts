import test from "node:test";
import assert from "node:assert/strict";
import {
  player,
  profiles,
  current,
  data,
  profileIndex,
} from "../src/storage.ts";
test("Profile creation and activation recover independently", () => {
  const base = "wonderworks.v1",
    directory = base + ".profiles",
    active = base + ".player";
  const original = {
    draft: { title: "Keep", level: -1, parts: [] },
    stars: [3],
    volume: 0.25,
  };
  const items = new Map([[base, JSON.stringify(original)]]);
  let blocked = "";
  const store = {
    getItem: (k: string) => items.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (k === blocked) throw new Error("blocked");
      items.set(k, v);
    },
  };
  assert.equal(player(0, undefined, store), "active");
  const snapshot = structuredClone(data);
  blocked = directory;
  assert.equal(player(0, "Ada", store), "failed");
  assert.deepEqual(profiles, ["Inventor"]);
  blocked = active;
  assert.equal(player(0, "Ada", store), "created");
  assert.deepEqual(profileIndex(store), {
    profiles: ["Inventor", "Ada"],
    current: 0,
  });
  assert.equal(player(1, undefined, store), "failed");
  assert.equal(current, 0);
  assert.deepEqual(data, snapshot);
  blocked = "";
  assert.equal(player(1, undefined, store), "active");
  assert.equal(profileIndex(store).current, 1);
  assert.deepEqual(profiles, ["Inventor", "Ada"]);
  assert.equal(data.draft, undefined);
  assert.equal(player(0, undefined, store), "active");
  assert.deepEqual(data, snapshot);
  for (const i of [-1, 2, 1.5, NaN])
    assert.equal(player(i, undefined, store), "failed");
  items.set(active, "99");
  assert.equal(profileIndex(store).current, 0);
  items.set(base + ".1", "{");
  assert.equal(player(1, undefined, store), "failed");
  for (const raw of ["{", "[]", '["Inventor",null]']) {
    items.set(directory, raw);
    assert.equal(player(0, "New", store), "failed");
    assert.equal(items.get(directory), raw);
    assert.deepEqual(profileIndex(store), {
      profiles: ["Inventor"],
      current: 0,
    });
  }
  items.delete(directory);
  assert.equal(player(0, "New", store), "failed");
  assert.equal(items.get(base + ".1"), "{");
  assert.deepEqual(data, snapshot);
});
