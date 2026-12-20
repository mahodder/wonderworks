import { tablet } from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const page = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const state = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft,
    );
  const shot = async (n) => {
    await page.waitForTimeout(240);
    await page.screenshot({ path: "/private/tmp/ww5" + n + ".png" });
  };
  await click("creative");
  await click("config");
  await page.selectOption("#boardSize", "2");
  await click("close");
  assert.equal((await state()).scale, 2);
  await click("undo");
  assert.equal((await state()).scale, 1);
  await click("redo");
  assert.equal((await state()).scale, 2);
  await click("undo");
  const put = async (k, x, y) => {
    await click("browse");
    await click("choose:" + k);
    await page.mouse.click(x, y);
  };
  await put("wood", 750, 476);
  await put("beam", 460, 270);
  await click("connections");
  await click("link:rope");
  const rect = await page.locator("canvas").boundingBox();
  const z = Math.min((rect.width * 0.86) / 1000, (rect.height * 0.89) / 600);
  await page.mouse.move(460 + 84 * z, 270);
  await page.mouse.down();
  await page.mouse.move(750, 476, { steps: 8 });
  await page.mouse.up();
  assert.equal((await state()).parts[1].links[0].from, 1);
  await page.mouse.click(460, 270);
  await click("props");
  await page.check("#flex0");
  await page.fill("#len0", "390");
  await click("apply");
  await click("blueprint");
  await shot("blue");
  assert((await state()).parts[1].links[0].flex);
  await click("blueprint");
  await click("collapse");
  await click("collapse");
  await page.selectOption("#group", "Recent");
  assert.equal(await page.locator("[data-kind]").count(), 2);
  await click("home");
  await click("examples");
  await click("example:9");
  await click("blueprint");
  await shot("plan");
  await click("blueprint");
  await click("play");
  await page.waitForTimeout(1750);
  await shot("mill");
  await click("play");
  await click("more");
  await click("analysis");
  await click("diagnostics");
  await shot("stats");
  await click("reset");
  await page.setViewportSize(tablet);
  await click("browse");
  await page.click("[data-filter=Recent]");
  await shot("small");
  assert.deepEqual(errors, []);
  console.log(
    "Studio controls, socket drag, blueprint, flexible ropes, recent parts, board history and mill diagnostics passed",
  );
} finally {
  await b.close();
}
