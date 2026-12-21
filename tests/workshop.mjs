import { checkFit, tablet } from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { levels } from "../src/levels.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const btn = (k) => page.locator('[data-act="' + k + '"]:visible').last();
  const click = (k) => btn(k).click();
  const shot = async (name) => {
    await page.waitForTimeout(220);
    await page.screenshot({ path: "/private/tmp/ww4" + name + ".png" });
  };
  await click("creative");
  await page.click("[data-kind=domino]");
  await page.mouse.click(280, 450);
  await click("props");
  await click("path");
  await page.waitForSelector("img.layoutPreview[src]");
  await click("props");
  await click("layout");
  await page.fill("#bend", "3");
  await shot("pattern");
  await click("pattern");
  const state = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("wonderworks.v1")));
  assert((await state()).draft.parts.length > 4);
  await click("undo");
  assert.equal((await state()).draft.parts.length, 1);
  await page.locator("[data-kind=bell]").click();
  await page.mouse.click(760, 430);
  await click("save");
  await click("makePuzzle");
  await shot("custom");
  await page.fill("[data-stock=marble]", "1");
  await click("savePuzzle");
  assert.equal((await state()).saves[0].puzzle.stock.marble, 1);
  const puzzleFrame = (await state()).saves[0].frame;
  await checkFit(page, puzzleFrame);
  await click("home");
  await click("saves");
  await click("manage:0");
  await click("previewSave:0");
  await page.waitForSelector("img.layoutPreview[src]");
  await click("manage:0");
  await click("favSave:0");
  await page.selectOption("#shelfFilter", "fav");
  await click("manage:0");
  await page.fill("#folderName", "New puzzles");
  await click("folder:0");
  await page.selectOption("#shelfFilter", "fNew puzzles");
  await click("manage:0");
  await click("share:0");
  const code = await page.inputValue("textarea");
  await click("close");
  await click("saves");
  await click("import");
  await page.fill("textarea", code);
  await click("receive");
  await page.setViewportSize(tablet);
  await checkFit(page, puzzleFrame);
  await page.setViewportSize({ width: 1280, height: 800 });
  await checkFit(page, puzzleFrame);
  assert.equal(await page.locator("[data-kind]").count(), 2);
  await click("home");
  await click("examples");
  await click("example:8");
  await click("play");
  await page.waitForTimeout(1200);
  await click("play");
  await shot("steam");
  const t = Number(await page.inputValue("#seek"));
  assert(t > 5);
  await click("backstep");
  await page.waitForFunction(
    (n) => +document.querySelector("#seek").value === n,
    t - 1,
  );
  await page.fill("#seek", "4");
  await page.waitForTimeout(200);
  assert.equal(await page.inputValue("#seek"), "4");
  await click("more");
  await click("analysis");
  await click("vectors");
  await click("more");
  await click("analysis");
  if (await btn("film").isVisible()) {
    const dl = page.waitForEvent("download", { timeout: 10000 });
    await click("film");
    await page.waitForTimeout(950);
    await click("play");
    const file = await dl;
    assert.equal(await file.failure(), null);
  }
  await click("reset");
  await click("home");
  await click("puzzles");
  assert.equal(await page.locator('[data-act^="level:"]').count(), 110);
  await click("level:49");
  await shot("finale");
  await click("help");
  await click("clue");
  assert((await page.innerText("dialog")).includes(levels[49].hint));
  await click("close");
  await click("home");
  await click("examples");
  await click("example:8");
  await page.setViewportSize(tablet);
  await click("play");
  await click("play");
  await shot("tiny");
  assert.deepEqual(errors, []);
  console.log(
    "Pattern, puzzle creation, library, sharing, timeline, clip and campaign checks passed",
  );
} finally {
  await browser.close();
}
