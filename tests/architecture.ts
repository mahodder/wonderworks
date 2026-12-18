import test from "node:test";
import assert from "node:assert/strict";
import { part, inputs, outputs, labParts } from "../src/registry.ts";
import { copySelection, deleteSelection, stampBlock } from "../src/editor.ts";
import { History } from "../src/builder.ts";
import { data, read, commitLibrary } from "../src/storage.ts";

test("Clipboard remaps graph through paste, deletion, undo and redo", () => {
  const ps = [
    part("lamp", 300, 200),
    part("lamp", 400, 200),
    part("battery", 100, 200),
  ];
  ps[2].links = [
    { type: "wire", to: 0 },
    { type: "wire", to: 1 },
  ];
  const block = copySelection(ps, [2, 1]);
  const board = { width: 1000, height: 600 };
  assert.equal(
    stampBlock(ps, block, board, false, { battery: 1, lamp: 3 }, 7),
    undefined,
  );
  const pasted = stampBlock(ps, block, board, false, undefined, 7)!;
  assert.equal(pasted.selection, 3);
  assert.deepEqual(pasted.parts[3].links, [{ type: "wire", to: 4 }]);
  const history = new History();
  const removed = deleteSelection(pasted.parts, new Set([0]));
  history.record(JSON.stringify(pasted.parts), removed.parts);
  assert.deepEqual(removed.parts[2].links, [{ type: "wire", to: 3 }]);
  const undo = history.move(removed.parts, false);
  assert.deepEqual(undo, pasted.parts);
  assert.deepEqual(history.move(undo, true), removed.parts);
  assert.equal(ps[2].links.length, 2);
  assert.equal(block[0].links![0].to, 1);
});
test("Failed gallery changes cannot leak into the next preference save", () => {
  const item = { title: "original", id: 1, level: -1, parts: [] };
  let saved = "",
    fail = false;
  const store = {
    getItem: () => saved,
    setItem: (key: string, value: string) => {
      assert.equal(key, "wonderworks.v1");
      if (fail) throw new DOMException("full", "QuotaExceededError");
      saved = value;
    },
  };
  assert(commitLibrary({ saves: [item] }, store));
  data.older = [item, { ...item, title: "oldest" }];
  for (const saves of [
    [{ ...item, id: 2 }, item],
    [{ ...item, title: "new" }],
    [],
  ]) {
    fail = true;
    assert.equal(commitLibrary({ saves }, store), false);
    assert.deepEqual(data.saves, [item]);
    assert.equal(data.older.length, 2);
    fail = false;
    data.snap = !data.snap;
    assert(commitLibrary({}, store));
    assert.deepEqual(read(store).saves, [item]);
  }
  assert(
    commitLibrary(
      {},
      {
        ...store,
        setItem: (k, v) => {
          if (JSON.parse(v).older.length > 1)
            throw new DOMException("full", "QuotaExceededError");
          store.setItem(k, v);
        },
      },
    ),
  );
  assert.deepEqual(read(store).older, [item]);
});
test("Power direction and artwork family are explicit", () => {
  assert(inputs.includes("plunger") && outputs.includes("plunger"));
  assert(!outputs.includes("button"));
  assert(labParts.has("flashlight") && !labParts.has("laser"));
});
