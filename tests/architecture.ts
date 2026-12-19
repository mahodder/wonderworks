import test from "node:test";
import assert from "node:assert/strict";
import { part, inputs, outputs, labParts } from "../src/registry.ts";
import { copySelection, deleteSelection, stampBlock } from "../src/editor.ts";
import { History } from "../src/builder.ts";
import { data, read, commitLibrary } from "../src/storage.ts";
import { editGallery } from "../src/gallery.ts";
import { fitsBoard } from "../src/builder.ts";
import { opticalBounds } from "../src/registry.ts";
import { controls } from "../src/inspector.ts";
import { decode, portable } from "../src/share.ts";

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
  for (const key of ["button", "switch", "battery"])
    assert(inputs.includes(key) && outputs.includes(key));
  assert(labParts.has("flashlight") && !labParts.has("laser"));
});

test("Gallery edits use full indices and never mutate the original list", () => {
  const item = {
    title: "A",
    id: 1,
    level: -1,
    parts: [part("lamp", 100, 100)],
  };
  const saves = [item, { ...item, id: 2, title: "B", favorite: true }];
  const original = structuredClone(saves);
  for (const i of [-1, NaN, 2, 0.5])
    assert.equal(editGallery(saves, i, { type: "delete" }), undefined);
  assert.equal(
    editGallery(saves, 1, { type: "rename", value: " C " })![1].title,
    "C",
  );
  assert.equal(editGallery(saves, 1, { type: "favorite" })![1].favorite, false);
  assert.equal(
    editGallery(saves, 1, { type: "folder", value: " Labs " })![1].folder,
    "Labs",
  );
  assert.deepEqual(editGallery(saves, 1, { type: "delete" }), [item]);
  const clone = editGallery(saves, 1, { type: "duplicate", id: 3 })![0];
  assert.equal(clone.id, 3);
  assert.equal(clone.title, "B copy");
  clone.parts[0].x++;
  assert.deepEqual(saves, original);
});
test("Optical sliders and portable bounds agree at both ends", () => {
  for (const key of Object.keys(
    opticalBounds,
  ) as (keyof typeof opticalBounds)[]) {
    const p = part(
      key === "polar" ? "polarizer" : key === "split" ? "splitter" : "laser",
      200,
      200,
    );
    const [lo, hi] = opticalBounds[key];
    assert.match(
      controls(p),
      new RegExp('id="' + key + '"[^>]*min="' + lo + '" max="' + hi + '"'),
    );
    for (const v of [lo - 1, lo, hi, hi + 1]) {
      p[key] = v;
      assert.equal(
        decode(portable({ level: -1, title: "Optics", parts: [p] })).parts[0][
          key
        ],
        Math.max(lo, Math.min(hi, v)),
      );
    }
  }
});
test("Checking a rotated board edge never mutates the design", () => {
  const beam = part("beam", 100, 80, 90);
  assert.equal(fitsBoard([beam], { width: 300, height: 300 }), false);
  assert.equal(beam.y, 80);
  beam.y = 90;
  assert.equal(fitsBoard([beam], { width: 300, height: 300 }), true);
});
