import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import {
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  desktop,
  chromebook,
  creativeScale,
} from "./viewports.mjs";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: tablet, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(6000);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const pos = async (x, y) => {
    const r = await page.locator("#field canvas").boundingBox(),
      z = creativeScale(r);
    return [
      r.x + r.width / 2 + (x - 500) * z,
      r.y + r.height / 2 + (y - 300) * z,
    ];
  };
  const tap = async (x, y) => page.touchscreen.tap(...(await pos(x, y)));
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await click("book");
  await click("discover:hose");
  await tap(155, 420);
  await click("connections");
  await click("link:hose");
  await page.mouse.move(...(await pos(155, 449)));
  await page.mouse.down();
  await page.mouse.move(...(await pos(765, 107)), { steps: 12 });
  await page.mouse.up();
  await click("play");
  await page.waitForSelector("#stamp");
  await click("reset");
  await click("undo");
  await click("redo");
  await click("home");
  await page.setViewportSize(tabletWide);
  await click("puzzles");
  await click("level:71");
  await page.tap("[data-kind=pump]");
  await tap(130, 160);
  await tap(130, 160);
  await click("connections");
  await click("link:tube");
  await click("ends");
  await click("end:0");
  await click("play");
  await tap(480, 170);
  await page.waitForSelector(".award");
  assert.equal(await page.locator(".earned .lit").count(), 3);
  await page.reload();
  await click("examples");
  await click("example:35");
  await click("play");
  for (const viewport of [largeTablet, largeTabletWide, chromebook, desktop]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(550);
    if (process.argv[2])
      await page.screenshot({
        path: process.argv[2] + viewport.width + ".png",
      });
  }
  await click("reset");
  await click("home");
  await click("challenges");
  await click("challenge:0");
  await page.keyboard.press("/");
  await page.fill("input[type=search]", "hose");
  assert(await page.locator('[data-act="info:nozzle"]').count());
  assert.deepEqual(errors, []);
  console.log(
    "Hose drag, stamp, tablet puzzle, tap, examples and challenge library passed",
  );
} finally {
  await browser.close();
}
