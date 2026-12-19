import { tablet } from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const parts = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const put = async (k, x, y) => {
    await click("browse");
    await click("choose:" + k);
    await page.mouse.click(x, y);
  };
  await click("creative");
  await put("wood", 750, 310);
  await put("wheel", 750, 480);
  await put("motor", 450, 310);
  await click("connections");
  await click("link:rod");
  await page.mouse.click(750, 310);
  assert.equal((await parts())[2].links[0].from, 0.75);
  await page.mouse.click(450, 310);
  await click("connections");
  await click("link:drive");
  await page.mouse.click(750, 480);
  assert.equal((await parts())[2].links[1].belt, "open");
  await page.mouse.click(450, 310);
  await click("props");
  await page.setViewportSize(tablet);
  assert.equal(await page.inputValue("#stopMode"), "brake");
  await page.selectOption("#stopMode", "coast");
  await page.fill("#width", "184");
  assert.match(await page.locator("#belt1").innerText(), /Open · 2×/);
  await page.fill("#width", "82");
  await page.fill("#from0", "-65");
  await page.selectOption("#belt1", "crossed");
  assert(
    await page
      .locator("#belt1")
      .evaluate((el) => el.getBoundingClientRect().right <= innerWidth),
  );
  await click("apply");
  assert.equal((await parts())[2].stopMode, "coast");
  const links = (await parts())[2].links;
  assert.equal(links[0].from, -0.65);
  assert.equal(links[1].belt, "crossed");
  await page.setViewportSize({ width: 1280, height: 800 });
  await click("snap");
  const rect = await page.locator("canvas").boundingBox();
  const z = Math.min((rect.width * 0.86) / 1000, (rect.height * 0.89) / 600);
  await put("gear", 450 - 85 * z, 310);
  const [, , m, g] = await parts();
  assert(Math.abs(Math.hypot(m.x - g.x, m.y - g.y) - 89) < 0.01);
  await page.waitForTimeout(250);
  await page.screenshot({ path: "/private/tmp/ww-drives.png" });
  await click("play");
  await page.waitForTimeout(900);
  await click("reset");
  assert.deepEqual((await parts())[2].links, links);
  await page.mouse.click(450, 310);
  await click("props");
  await page.selectOption("#stopMode", "lock");
  await click("apply");
  assert.equal((await parts())[2].stopMode, "lock");
  await page.mouse.click(450, 310);
  await click("connections");
  await click("link:drive");
  await page.mouse.click(450 - 85 * z, 310);
  assert.equal((await parts())[2].links[2].belt, "open");
  await page.evaluate(() => {
    const draw = CanvasRenderingContext2D.prototype.fillText;
    window.badges = [];
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      if (text.includes("Jammed")) window.badges.push(text);
      return draw.call(this, text, ...args);
    };
  });
  await click("play");
  await page.waitForFunction(() => window.badges.length > 0);
  await page.screenshot({ path: "/private/tmp/ww-motor-jam.png" });
  await click("reset");
  assert.deepEqual(errors, []);
  console.log(
    "Gear snap, crank, crossed belt, tablet properties, stop modes, jam warning and reset passed",
  );
} finally {
  await browser.close();
}
