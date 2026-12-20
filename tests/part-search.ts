import { test } from "node:test";
import assert from "node:assert/strict";
import { defs } from "../src/registry.ts";
import {
  allParts,
  categories,
  categoryParts,
  groups,
  suggestion,
  collections,
  connectionTip,
  searchParts,
} from "../src/part-search.ts";
test("Every part's printed name is the first search result", () => {
  for (const k of allParts) assert.equal(searchParts(defs[k].name)[0], k);
  for (const [word, k] of Object.entries({
    lightbulb: "lamp",
    slope: "ramp",
    pully: "pulley",
    lazer: "laser",
    "lift a box": "lift",
  }))
    assert.equal(searchParts(word)[0], k);
  for (const link of [
    "wire",
    "rope",
    "hinge",
    "drive belt",
    "water pipe",
    "hose",
  ])
    assert(connectionTip(link));
  assert.deepEqual(searchParts("tank", ["crate"]), []);
});
test("All themed collections have unique valid members", () => {
  for (const keys of Object.values(collections)) {
    assert.equal(keys.length, new Set(keys).size);
    assert(keys.every((k) => allParts.includes(k)));
  }
});
test("Find matches every named tray category in order and respects supplied keys", () => {
  assert.equal(new Set(groups).size, groups.length);
  for (const g of categories) {
    const keys = categoryParts(g);
    assert(keys.length);
    assert.deepEqual(searchParts(g), keys);
    assert.deepEqual(
      searchParts(g, ["tank", "bell", "motor"]),
      keys.filter((k) => ["tank", "bell", "motor"].includes(k)),
    );
  }
  assert(categoryParts("Action").includes("balloon"));
  assert.deepEqual(
    searchParts("light and color"),
    collections["Light & Colour"],
  );
  assert.deepEqual(searchParts("sound & MUSIC"), collections["Sound & Music"]);
  assert.deepEqual(searchParts("factory"), collections["Factory Works"]);
  for (const [word, group] of [
    ["water", "Water Works"],
    ["air", "Air Works"],
    ["electricity", "Circuits"],
    ["automation", "Robotics"],
    ["music", "Sound & Music"],
    ["optics", "Light & Colour"],
  ]) {
    const found = searchParts(word);
    assert(
      collections[group].every((k) => found.includes(k)),
      word,
    );
  }
  assert(searchParts("robotics motor").includes("motor"));
  assert.equal(suggestion("battrey", allParts), "Battery");
  assert.equal(suggestion("pmp", allParts), "Water pump");
  assert.equal(suggestion("battrey", ["crate"]), undefined);
  assert.equal(suggestion("robotcs", ["crate"]), undefined);
});
