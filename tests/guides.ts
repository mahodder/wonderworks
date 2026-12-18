import test from "node:test";
import assert from "node:assert/strict";
import { defs } from "../src/registry.ts";
import { interactions } from "../src/examples.ts";
import { tips } from "../src/guidance.ts";
test("Every registered part has instructions and two different illustrated interactions", () => {
  const keys = Object.keys(defs).sort();
  assert.deepEqual(Object.keys(interactions).sort(), keys);
  assert.deepEqual(Object.keys(tips).sort(), keys);
  for (const k of keys) {
    assert(tips[k].length > 20, k);
    assert.equal(interactions[k].length, 2);
    const partners = new Set([k]);
    for (const [other, example] of interactions[k]) {
      assert(Object.hasOwn(defs, other), other);
      assert(!partners.has(other), k);
      partners.add(other);
      assert(example.length > 25, example);
    }
  }
});
