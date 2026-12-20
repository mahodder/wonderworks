import { test } from "node:test";
import assert from "node:assert/strict";
import { defs } from "../src/registry.ts";
import {
  allParts,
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
