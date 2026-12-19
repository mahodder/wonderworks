import { largeTablet } from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1120, height: 760 },
    hasTouch: true,
  });
  page.setDefaultTimeout(6500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const hint = page.locator('[data-act="machineHint"]');
  const snap = async (name) => {
    if (!process.argv[2]) return;
    await page.mouse.move(0, 0);
    await page.waitForTimeout(180);
    await page.screenshot({ path: process.argv[2] + name + ".png" });
  };
  const at = async (x, y) => {
    const b = await page.locator("#field canvas").boundingBox();
    const z = Math.min((b.width * 0.86) / 1000, (b.height * 0.89) / 600);
    return [
      b.x + b.width / 2 + (x - 500) * z,
      b.y + b.height / 2 + (y - 300) * z,
    ];
  };
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await click("examples");
  await snap("menu");
  await click("example:27");
  assert.match(await page.innerText("#hint"), /crate/);
  await click("play");
  await hint.click();
  assert.match(await page.innerText("#machineAdvice"), /blocks the air/);
  await snap("candle");
  await click("reset");
  const start = await at(526, 323),
    end = await at(526, 140);
  await page.mouse.move(...start);
  await page.mouse.down();
  await page.mouse.move(...end, { steps: 10 });
  await page.mouse.up();
  await click("play");
  await page.waitForTimeout(1450);
  assert(!(await hint.isVisible()));
  await click("reset");
  await click("undo");
  await click("home");
  await click("examples");
  await click("example:28");
  await click("play");
  await page.waitForTimeout(600);
  await snap("rainbow");
  for (const [viewport, x, y, colour] of [
    [{ width: 1120, height: 760 }, 427, 122, /red beam/],
    [largeTablet, 436, 477, /blue beam/],
  ]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(200);
    await page.touchscreen.tap(...(await at(x, y)));
    await hint.tap();
    assert.match(await page.innerText("#machineAdvice"), colour);
    await snap("beam" + viewport.width);
    await page.touchscreen.tap(...(await at(x, y)));
    await hint.waitFor({ state: "hidden" });
  }
  await click("reset");
  await click("home");
  await page.setViewportSize({ width: 1080, height: 720 });
  await click("examples");
  await click("example:29");
  await page.selectOption("#speed", "0.5");
  await click("play");
  await page.waitForTimeout(1920);
  await snap("cascade");
  await click("reset");
  await click("home");
  await click("examples");
  await click("example:30");
  await click("play");
  await page.waitForTimeout(450);
  await page.touchscreen.tap(...(await at(149, 240)));
  await page.waitForTimeout(2280);
  await snap("splash");
  await click("reset");
  await click("home");
  assert.deepEqual(errors, []);
  console.log(
    "Air solution, optical toggles, live hints and tablet controls passed",
  );
} finally {
  await browser.close();
}
