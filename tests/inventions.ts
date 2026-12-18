import { test } from "node:test";
import assert from "node:assert/strict";
import { component, coverView, remix, readCover } from "../src/inventions.ts";
import {
  decode,
  encode,
  portable,
  maxProjectSize,
  maxProjectParts,
} from "../src/share.ts";
import { stampBlock } from "../src/editor.ts";
import { editGallery } from "../src/gallery.ts";
import { part as p } from "../src/registry.ts";
import { edges } from "../src/builder.ts";
import { Run } from "../src/physics.ts";
import type { Save } from "../src/storage.ts";

function machine(): Save {
  return {
    id: 33,
    title: "Cloche à vélo 🚲",
    level: -1,
    scale: 1.5,
    frame: 1.9,
    portrait: false,
    folder: "Private",
    favorite: true,
    parts: [
      p("lamp", 230, 185),
      { ...p("bell", 600, 400), locked: true },
      {
        ...p("battery", 390, 170),
        frozen: true,
        links: [
          { type: "wire", to: 0 },
          { type: "wire", to: 1 },
        ],
      },
    ],
    cover: { ink: "Twilight", whole: true },
    puzzle: { goal: "bell", stock: { crate: 2 }, bonus: 12, par: 3 },
  };
}

test("A shared puzzle carries its thumbnail choices and title without a player, gallery or image", () => {
  const original = machine();
  for (const raw of [portable(original), encode(original)]) {
    const d = decode(raw);
    assert.equal(d.title, original.title);
    assert.deepEqual(d.cover, original.cover);
    assert.deepEqual(d.puzzle, original.puzzle);
    assert.equal(d.scale, original.scale);
    assert.equal(d.frame, original.frame);
    for (const key of ["id", "folder", "favorite", "profile", "discoveries"])
      assert(!(key in d));
  }
  assert(!portable(original).includes("data:image"));
  assert(encode(original).startsWith("WW1-"));
});
test("An editable remix keeps the physics, releases editor locks and leaves the source intact", () => {
  const original = { ...machine(), challenge: 5 };
  const before = structuredClone(original);
  const copy = remix(original);
  assert.equal(copy.title, "Remix of " + original.title);
  assert.equal(copy.remixOf, original.title);
  for (const key of ["challenge", "puzzle", "id", "folder", "favorite"])
    assert(!(key in copy));
  assert(copy.parts.every((q) => !q.frozen && !q.locked));
  assert.equal(copy.parts[2].fixed, true);
  const shared = decode(encode(copy));
  assert.equal(shared.remixOf, original.title);
  const r = new Run(shared.parts);
  for (let i = 0; i < 50; i++) r.step();
  assert(r.circuit.wiredBells.has(1));
  copy.parts[2].links![0].to = 1;
  copy.cover!.ink = "Plum";
  assert.deepEqual(original, before);
  assert.equal(remix({ ...original, title: "x".repeat(50) }).title.length, 50);
});
test("Shared selections keep only internal links through export, import and grouped insertion", () => {
  const d = machine();
  const kit = component(d, [2, 1]);
  assert.deepEqual(kit.parts[0].links, [{ type: "wire", to: 1 }]);
  const received = decode(encode(kit));
  const placed = stampBlock(
    [p("crate", 300, 460)],
    received.parts,
    { width: 1000, height: 600 },
    true,
    undefined,
    443,
  )!;
  assert.equal(placed.parts[1].links![0].to, 2);
  assert.equal(placed.parts[2].group, 443);
  assert.equal(placed.parts[1].group, 443);
  assert.equal(d.parts[2].links!.length, 2);
  assert.equal(received.parts[0].links![0].to, 1);
});
test("Picture framing fits the rotated assembly without moving pieces or changing its board", () => {
  const d = {
    ...machine(),
    parts: [p("rail", 1080, 640, 42), p("bowl", 900, 560)],
  };
  const before = structuredClone(d);
  const close = coverView(d, false),
    board = coverView(d, true);
  assert(close.z > board.z);
  for (const q of d.parts) {
    const [w, h] = edges(q);
    for (const sign of [1, -1]) {
      const x = close.x + (q.x + sign * w) * close.z,
        y = close.y + (q.y + sign * h) * close.z;
      assert(x >= 15.99 && x <= 344.01 && y >= 15.99 && y <= 200.01);
    }
  }
  assert.deepEqual(d, before);
  assert.deepEqual(coverView({ ...d, parts: [] }, false), board);
});
test("Gallery name and cover edits are isolated until a successful commit", () => {
  const original = machine();
  const next = editGallery([original], 0, {
    type: "rename",
    value: " New ",
    cover: { ink: "Forest", whole: false },
  })!;
  assert.equal(next[0].title, "New");
  assert.deepEqual(next[0].cover, { ink: "Forest", whole: false });
  assert.equal(next[0].favorite, true);
  assert.equal(next[0].id, 33);
  assert.deepEqual(original, machine());
});
test("Legacy projects, unknown thumbnail fields and existing import limits", () => {
  const legacy = { version: 1, parts: [p("bell", 150, 120)], title: "Old" };
  assert(!("cover" in decode(JSON.stringify(legacy))));
  for (const bad of [
    null,
    1,
    "plum",
    {},
    { ink: "constructor" },
    { ink: "__proto__" },
    { ink: "url(abc)" },
  ])
    assert.equal(readCover(bad), undefined);
  const d = decode(
    JSON.stringify({
      ...legacy,
      cover: { ink: "Forest", whole: "yes", url: "example" },
      remixOf: 10,
    }),
  );
  assert.deepEqual(d.cover, { ink: "Forest", whole: false });
  assert(!("remixOf" in d));
  assert.throws(() =>
    decode(" ".repeat(maxProjectSize) + JSON.stringify(legacy)),
  );
  assert.throws(() =>
    decode(
      JSON.stringify({
        ...legacy,
        parts: Array(maxProjectParts + 1).fill(legacy.parts[0]),
      }),
    ),
  );
});
