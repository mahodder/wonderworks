import { tablet } from "./viewports.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { defs } from "../src/registry.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    hasTouch: true,
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const act = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const shot = (k) =>
    page.screenshot({ path: "/private/tmp/ww-guide-" + k + ".png" });
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await act("creative");
  await act("browse");
  await shot("library");
  assert.equal(
    await page.locator(".tileInfo").count(),
    Object.keys(defs).length,
  );
  await page.click("[data-filter=Balls]");
  await page.fill("input[type=search]", "skate");
  await act("info:skate");
  await shot("skate");
  await page.click("[data-related=bell]");
  assert.equal(await page.innerText("#guideName"), "Bell");
  await page.click("[data-back]");
  assert.equal(await page.innerText("#guideName"), "Skateboard");
  await page.keyboard.press("Escape");
  assert.equal(await page.inputValue("input[type=search]"), "skate");
  assert.equal(await page.locator(".tile").count(), 1);
  await act("info:skate");
  await page.click("[data-place]");
  await page.mouse.click(505, 418);
  await act("props");
  await act("info:skate");
  assert.equal(await page.locator("[data-place]").count(), 0);
  await page.click("[data-dismiss]");
  await act("close");
  await act("browse");
  assert.equal(await page.inputValue("input[type=search]"), "skate");
  await page.fill("input[type=search]", "");
  await page.click("[data-filter=All]");
  await page.setViewportSize(tablet);
  await shot("small");
  await page.tap('[data-act="info:marble"]');
  await shot("tablet");
  await page.tap("[data-dismiss]");
  const issues = await page.evaluate(() => {
    const problems = [];
    for (const tile of document.querySelectorAll(".tileInfo")) {
      tile.click();
      const guide = document.querySelector(".partGuide[open]");
      if (
        !guide ||
        guide.querySelectorAll(".pairing").length !== 2 ||
        guide.scrollWidth > guide.clientWidth ||
        [...guide.querySelectorAll("button")].some(
          (b) => b.scrollWidth > b.clientWidth + 1,
        )
      )
        problems.push(tile.dataset.act);
      guide.querySelector("[data-dismiss]").click();
    }
    return problems;
  });
  assert.deepEqual(issues, []);
  await page.setViewportSize({ width: 1280, height: 800 });
  await act("close");
  await act("home");
  await act("puzzles");
  await act("level:0");
  await act("help");
  await act("partBook");
  await page.tap('[data-filter="Robotics"]');
  assert.equal(await page.locator("[data-sample]").count(), 13);
  assert.equal(await page.locator('[data-act^="choose:"]').count(), 0);
  await page.tap('[data-filter="All"]');
  await page.fill("input[type=search]", "laser eye");
  await page.keyboard.press("Enter");
  assert.equal(await page.innerText("#guideName"), "Laser eye");
  assert.equal(await page.locator("[data-place]").count(), 0);
  assert.equal(await page.locator('[data-act^="choose:"]').count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Part guides, related items, placement, search, keyboard, puzzle limits and tablet checks passed",
  );
} finally {
  await browser.close();
}
