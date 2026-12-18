import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  await click("examples");
  await page.getByRole("button", { name: "Milo’s wake-up call" }).click();
  await click("play");
  await page.waitForTimeout(1050);
  if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
  await page.waitForTimeout(1250);
  await click("reset");
  assert.deepEqual(errors, []);
  console.log("Milo standalone example opens, runs and resets");
} finally {
  await browser.close();
}
