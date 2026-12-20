import { tablet, largeTablet } from "./viewports.mjs";
import { decode, encode } from "../src/share.ts";
import { Run } from "../src/physics.ts";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1140, height: 770 },
    hasTouch: true,
    acceptDownloads: true,
  });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  page.setDefaultTimeout(5500);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const profile = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("wonderworks.v1")));
  const shot = async (name) => {
    assert(
      await page
        .locator("dialog")
        .evaluate(
          (d) =>
            d.scrollWidth <= d.clientWidth + 1 &&
            [...d.querySelectorAll("button span")].every(
              (s) =>
                s.scrollWidth <= s.clientWidth + 1 ||
                s.closest("[data-saved], .kitItem"),
            ),
        ),
      name,
    );
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + name + ".png" });
  };
  const open = async () => {
    await click("saves");
    await click("import");
  };
  const pair = async () => {
    await page.keyboard.press("]");
    await page.keyboard.press("Shift+BracketRight");
  };
  const title = 'Ding & Dong "🔔"';
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await click("book");
  await click("discover:signal");
  await pair();
  await click("pair");
  await click("join:0");
  await click("save");
  const picture = () => page.getAttribute(".coverEditor img", "src");
  const initial = await picture();
  await page.fill("#inventionName", title);
  await page.click("[data-ink=Twilight]");
  const coloured = await picture();
  assert.notEqual(coloured, initial);
  await page.selectOption("#framing", "whole");
  assert.notEqual(await picture(), coloured);
  await shot("save");
  await click("share");
  const code = await page.inputValue("textarea");
  assert(code.startsWith("WW1-"));
  const obj = JSON.parse(Buffer.from(code.slice(4), "base64").toString());
  assert.equal(obj.title, title);
  assert.deepEqual(obj.cover, { ink: "Twilight", whole: true });
  assert.equal(obj.parts.length, 5);
  assert.equal(obj.parts[4].kind, "battery");
  assert.equal(obj.parts[4].links[0].to, 0);
  assert.equal(obj.parts[0].links[0].to, 1);
  assert.equal((await profile()).saves.length, 0);
  await shot("share");
  const downloaded = page.waitForEvent("download");
  await click("export");
  const file = await downloaded;
  const data = await readFile(await file.path());
  assert.deepEqual(JSON.parse(data), obj);
  await pair();
  await click("kit");
  await page.fill("#inventionName", "Doorbell");
  await page.click("[data-ink=Forest]");
  await click("shareKit");
  const selection = await page.inputValue("textarea");
  const subset = JSON.parse(
    Buffer.from(selection.slice(4), "base64").toString(),
  );
  assert.equal(subset.parts.length, 2);
  assert.equal(subset.parts[0].links[0].to, 1);
  await click("close");
  await click("home");
  const before = await profile();
  await page.setViewportSize(tablet);
  await open();
  await page.fill("#pasteCode", code);
  await shot("tablet-import");
  assert.deepEqual(await profile(), before);
  const older = structuredClone(obj);
  older.parts[0].kind = "feeder";
  await page.fill("#pasteCode", encode(older));
  assert.match(await page.innerText("#incoming"), /cannot be rebuilt/);
  assert.equal(await page.locator("[data-act=receive]").count(), 1);
  await page.fill("#pasteCode", "WW1-nope");
  assert.equal(await page.locator("[data-act=receive]").count(), 0);
  await page.locator("#incoming [role=alert]").waitFor();
  await page.locator("#file").setInputFiles({
    name: "too-big.json",
    mimeType: "application/json",
    buffer: Buffer.alloc(4000001),
  });
  assert.match(await page.innerText("#incoming"), /too large/);
  await page.locator("#file").setInputFiles({
    name: "bell.json",
    mimeType: "application/json",
    buffer: data,
  });
  await page.locator(".inventionCard").waitFor();
  assert.equal(await page.innerText(".inventionCard strong"), title);
  await click("close");
  assert.deepEqual(await profile(), before);
  await open();
  await page.fill("#pasteCode", selection);
  await click("keepKit");
  assert.deepEqual((await profile()).draft, before.draft);
  assert.equal((await profile()).kits[0].title, "Doorbell");
  await click("creative");
  await click("resume");
  await click("kits");
  await shot("shelf");
  await click("shareKit:0");
  assert.equal(
    JSON.parse(
      Buffer.from(
        (await page.inputValue("textarea")).slice(4),
        "base64",
      ).toString(),
    ).cover.ink,
    "Forest",
  );
  await click("close");
  await click("kits");
  await click("insert:0");
  const added = (await profile()).draft.parts;
  assert.equal(added[obj.parts.length].links[0].to, obj.parts.length + 1);
  await click("undo");
  assert.deepEqual((await profile()).draft, before.draft);
  await click("home");
  await open();
  await page.fill("#pasteCode", code);
  await page.evaluate(() => {
    const set = Storage.prototype.setItem;
    window.fail = true;
    Storage.prototype.setItem = function (k, v) {
      if (window.fail && k === "wonderworks.v1")
        throw new DOMException("Full", "QuotaExceededError");
      set.call(this, k, v);
    };
  });
  await click("keepRemix");
  await page.locator("dialog [role=alert]").waitFor();
  assert.equal((await profile()).saves.length, 0);
  assert.deepEqual((await profile()).draft, before.draft);
  await page.evaluate(() => (window.fail = false));
  await click("keepRemix");
  const original = (await profile()).saves[0];
  assert.equal(original.title, title);
  assert.equal((await profile()).draft.remixOf, title);
  assert.equal((await profile()).previous.title, before.draft.title);
  await page.keyboard.press("]");
  await page.keyboard.press("ArrowRight");
  const copy = (await profile()).draft;
  assert.equal(copy.parts[0].x, original.parts[0].x + 1);
  await click("save");
  await page.fill("#inventionName", "Chime again");
  await page.click("[data-ink=Plum]");
  await shot("tablet-save");
  await click("store");
  await page.reload();
  await click("saves");
  await page.selectOption("#shelfFilter", "remix");
  assert.equal(await page.locator("[data-saved]:visible").count(), 1);
  await click("manage:0");
  await shot("tablet-manage");
  await click("share:0");
  await shot("tablet-share");
  const again = JSON.parse(
    Buffer.from(
      (await page.inputValue("textarea")).slice(4),
      "base64",
    ).toString(),
  );
  assert.equal(again.remixOf, title);
  assert.equal(again.cover.ink, "Plum");
  await click("close");
  assert.deepEqual((await profile()).saves[1], original);
  await page.setViewportSize(largeTablet);
  await click("saves");
  await click("manage:1");
  await click("remix:1");
  assert.equal((await profile()).draft.remixOf, title);
  assert.deepEqual((await profile()).saves[1], original);
  await click("home");
  const puzzle = {
    ...obj,
    title: '<img src=x onerror="alert(1)">',
    puzzle: { goal: "bell", stock: { crate: 1 }, bonus: 12, par: 2 },
  };
  await open();
  await page.fill("#pasteCode", JSON.stringify(puzzle));
  assert.equal(await page.locator("dialog img").count(), 1);
  assert.equal(await page.innerText(".inventionCard strong"), puzzle.title);
  await shot("puzzle");
  await click("keepRemix");
  assert.equal((await profile()).draft.puzzle, undefined);
  assert.deepEqual((await profile()).saves[0].puzzle, puzzle.puzzle);
  await click("home");
  await click("saves");
  await click("load:0");
  assert.equal(await page.locator("[data-kind=crate]").count(), 1);
  assert.equal(await page.locator("header [data-act=save]").count(), 0);
  await click("home");
  // Hand a stalled machine to a second player and check the working reply.
  await click("examples");
  await click("example:26");
  await click("save");
  await click("share");
  const stalled = await page.inputValue("textarea");
  await click("close");
  await click("home");
  const firstPlayer = await profile();
  await click("config");
  await click("players");
  await page.fill("dialog input", "Second player");
  await click("addplayer");
  await open();
  await page.fill("#pasteCode", stalled);
  await click("keepRemix");
  await click("play");
  await click("machineHint");
  await click("editSpool");
  const spool = page.locator("#spool");
  await spool.press("Home");
  for (let i = 0; i < 10; i++) await spool.press("ArrowRight");
  await click("apply");
  await click("save");
  await page.fill("#inventionName", "Both crates up");
  await page.click("[data-ink=Twilight]");
  await shot("reply");
  await click("share");
  const reply = await page.inputValue("textarea");
  const fixed = decode(reply);
  assert.equal(fixed.remixOf, "Heavy lifting");
  assert.equal(fixed.parts[8].spool, 20);
  const secondPlayer = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("wonderworks.v1.1")),
  );
  assert.equal(secondPlayer.saves[0].parts[8].spool, 50);
  assert.equal(secondPlayer.kits.length, 0);
  assert.deepEqual(await profile(), firstPlayer);
  const r = new Run(fixed.parts);
  for (let i = 0; i < 1200; i++) r.step();
  assert(r.rings.has(4) && r.rings.has(11));
  await click("close");
  await click("home");
  await click("config");
  await click("players");
  await click("player:0");
  await open();
  await page.fill("#pasteCode", reply);
  await click("receive");
  assert.equal((await profile()).draft.parts[8].spool, 20);
  assert.equal((await profile()).previous.parts[8].spool, 50);
  assert.deepEqual((await profile()).saves, firstPlayer.saves);
  assert.deepEqual(errors, []);
  console.log(
    "Offline file and WW1 exchanges, thumbnail, selection, linked component, storage retry, remix and puzzle checks passed",
  );
} finally {
  await browser.close();
}
