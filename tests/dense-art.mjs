import { creativeScale } from "./viewports.mjs";
// Exercise both cached receiver states and the live beam through two power changes.
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { part } from "../src/registry.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const parts = [];
  for (let y = 60; y <= 540; y += 60) {
    parts.push(
      { ...part("laser", 140, y), band: 0 },
      part("receiver", 850, y, 0, 48, 48),
      part("sensor", 920, y),
    );
  }
  const toggle = parts.length;
  parts.push({
    ...part("switch", 500, 390),
    links: [{ type: "wire", to: 12 }],
  });
  parts.push({
    ...part("battery", 500, 495),
    links: [{ type: "wire", to: toggle }],
  });
  await click("saves");
  await click("import");
  await page.fill("textarea", JSON.stringify({ version: 1, parts }));
  await click("receive");
  const tile = await page
    .locator('[data-kind="marble"]')
    .first()
    .elementHandle();
  const canvas = page.locator("canvas");
  async function point(x, y) {
    const rect = await canvas.boundingBox();
    const z = creativeScale(rect);
    await page.mouse.click(
      rect.x + rect.width / 2 + (x - 500) * z,
      rect.y + rect.height / 2 + (y - 300) * z,
    );
  }
  await point(140, 300);
  assert(
    await tile.evaluate((el) => el.isConnected),
    "selection must keep unchanged tray nodes",
  );
  await click("play");
  async function check(on) {
    // Wait for the aperture to settle before sampling the cached artwork.
    await page.waitForTimeout(900);
    const result = await canvas.evaluate(
      (el, scale) => {
        const ctx = el.getContext("2d");
        const z = (scale * el.width) / el.clientWidth;
        function pixel(x, y) {
          return [
            ...ctx.getImageData(
              el.width / 2 + (x - 500) * z,
              el.height / 2 + (y - 300) * z,
              1,
              1,
            ).data,
          ];
        }
        const [red, green] = pixel(859, 300);
        const beam = Array.from({ length: 9 }, (_, i) =>
          pixel(640, 296 + i),
        ).some(([r, g]) => r > 190 && g < 110);
        // The powered lens has a white core even when motion is reduced.
        const lens = pixel(175, 300)
          .slice(0, 3)
          .every((channel) => channel > 185);
        return { eye: green > red, beam, lens };
      },
      creativeScale(await canvas.boundingBox()),
    );
    assert.deepEqual(result, { eye: on, beam: on, lens: on });
  }
  await check(false);
  await point(500, 390);
  await check(true);
  await point(500, 390);
  await check(false);
  assert.deepEqual(errors, []);
  console.log("Dense receiver power cycle, live beam and tray reuse passed");
} finally {
  await browser.close();
}
