import { tablet } from "./viewports.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    hasTouch: true,
  });
  page.setDefaultTimeout(18000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const act = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const shot = (k) =>
    page.screenshot({ path: "/private/tmp/ww8-" + k + ".png" });
  await page.goto(pathToFileURL("WonderWorks.html").href);
  for (let i = 13; i <= 19; i++) {
    await act("examples");
    await act("example:" + i);
    await act("play");
    await page.waitForTimeout(520);
    await shot(i);
    await act("reset");
    await act("home");
  }
  await act("creative");
  await act("new");
  await act("browse");
  await act("info:laser");
  await page.click("[data-place]");
  await page.mouse.click(230, 340);
  await act("props");
  assert.equal(await page.inputValue("#band"), "3");
  await act("apply");
  await act("browse");
  await page.click("[data-filter=Science]");
  assert.equal(await page.locator(".tileInfo").count(), 21);
  assert.equal(await page.locator('[data-act="info:blackhole"]').count(), 1);
  await shot("library");
  await act("info:wormhole");
  await page.click("[data-place]");
  await page.mouse.click(630, 340);
  await act("props");
  await page.setViewportSize(tablet);
  await page.selectOption("#channel", "6");
  await shot("tablet");
  await act("apply");
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const saved = await draft();
  assert.equal(saved[0].band, 3);
  assert.equal(saved.at(-1).channel, 6);
  await act("play");
  await act("reset");
  assert.deepEqual(await draft(), saved);
  assert.deepEqual(errors, []);
  console.log(
    "Science library, seven standalone examples, tablet channel editing and Reset passed",
  );
} finally {
  await browser.close();
}
