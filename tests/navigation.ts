import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
function lookup(...args: string[]) {
  const result = spawnSync(process.execPath, ["navigate.mjs", ...args], {
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
test("Read-only navigation resolves symbols, dispatcher actions and registered parts", () => {
  assert.match(lookup("symbol", "Run.step"), /physics\.ts:\d+-\d+ Run.step/);
  assert.match(lookup("symbol", "step"), /Multiple matches/);
  assert.match(lookup("action", "rename", "--show"), /case "rename":/);
  const record = lookup("part", "laser", "--file=src/registry.ts", "--show");
  assert.match(record, /laser: define\(/);
  assert.doesNotMatch(record, /tips\.laser/);
  assert.equal(
    spawnSync(process.execPath, ["navigate.mjs", "part", "unknown-device"])
      .status,
    1,
  );
});
