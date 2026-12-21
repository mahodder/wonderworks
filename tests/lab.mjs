import { creativeScale, tablet } from "./viewports.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { levels } from "../src/levels.ts";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    hasTouch: true,
  });
  page.setDefaultTimeout(16000);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const shot = async (k) => {
    await page.waitForTimeout(230);
    await page.screenshot({ path: "/private/tmp/ww9-" + k + ".png" });
  };
  await page.goto(pathToFileURL("WonderWorks.html").href);
  for (let i = 20; i < 24; i++) {
    await click("examples");
    await click("example:" + i);
    if (i === 20) {
      await shot("preview");
      await click("config");
      await page.uncheck("#beamPreview");
      await click("close");
      await shot("off");
      await click("config");
      await page.check("#beamPreview");
      await click("close");
    }
    await click("play");
    await page.waitForTimeout(850);
    await shot(i);
    await click("reset");
    await click("home");
  }
  await click("puzzles");
  assert.equal(await page.locator('[data-act^="level:"]').count(), 110);
  await click("level:50");
  await page.click("[data-kind=filter]");
  const put = async (x, y) => {
    const b = await page.locator("canvas").boundingBox(),
      z = creativeScale(b);
    await page.mouse.click(
      b.x + b.width / 2 + (x - 500) * z,
      b.y + b.height / 2 + (y - 300) * z,
    );
  };
  await put(510, 300);
  await click("play");
  await page.getByText("It works!").waitFor();
  await click("puzzles");
  await click("level:64");
  await page.click("[data-kind=transformer]");
  await put(480, 290);
  await click("connections");
  await click("link:wire");
  await put(807, 290);
  await page.click("[data-kind=battery]");
  await put(160, 290);
  await click("connections");
  await click("link:wire");
  await put(480, 290);
  await click("play");
  await page.getByText("It works!").waitFor();
  await click("puzzles");
  await click("level:69");
  await click("help");
  await click("clue");
  assert((await page.innerText("dialog")).includes(levels[69].hint));
  await click("close");
  await click("home");
  await click("creative");
  await click("new");
  await click("browse");
  await page.click("[data-filter=Science]");
  await shot("library");
  await click("info:flashlight");
  await page.click("[data-place]");
  await page.mouse.click(515, 341);
  await click("props");
  await page.setViewportSize(tablet);
  await page.locator("#intensity").scrollIntoViewIfNeeded();
  await page.selectOption("#band", "2");
  await shot("tablet");
  await click("apply");
  await click("play");
  await shot("torch");
  await click("reset");
  assert.deepEqual(errors, []);
  console.log(
    "Lab examples, preview toggle, 110-puzzle list, optical and electrical wins, tablet Properties passed",
  );
} finally {
  await browser.close();
}
