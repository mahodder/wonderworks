import { tablet } from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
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
  const parts = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  await click("creative");
  for (const [kind, x] of [
    ["gear", 760],
    ["motor", 380],
  ]) {
    await click("browse");
    await click("choose:" + kind);
    await page.mouse.click(x, 310);
  }
  await click("connections");
  await click("link:drive");
  await page.mouse.click(760, 310);
  await page.mouse.click(380, 310);
  const original = await parts();
  await click("props");
  assert.equal(await page.locator("#torque").isVisible(), false);
  assert(await page.locator("#strength").isVisible());
  const picture = () => page.locator(".tryPart").evaluate((c) => c.toDataURL());
  await page.waitForTimeout(250);
  const before = await picture();
  await page.waitForTimeout(200);
  assert.notEqual(before, await picture());
  await page.screenshot({ path: "/private/tmp/ww-properties.png" });
  await page.setViewportSize(tablet);
  await page.waitForTimeout(100);
  await page.screenshot({ path: "/private/tmp/ww-properties-tablet.png" });
  assert(
    await page
      .locator("dialog[open]")
      .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
  );
  await page.locator("#strength").press("End");
  await page.locator("#advanced summary").click();
  await page.locator("#torque").press("Home");
  await page.selectOption("#stopMode", "coast");
  await page.fill("#width", "110");
  assert.deepEqual(await parts(), original);
  await click("apply");
  const changed = await parts();
  assert.equal(changed[1].torque, 0.05);
  assert.equal(changed[1].strength, 4);
  await page.setViewportSize({ width: 1280, height: 800 });
  await click("props");
  await page.click("#defaults");
  await click("close");
  assert.deepEqual(await parts(), changed);
  await click("props");
  await page.click("#defaults");
  await click("apply");
  const motor = (await parts())[1];
  assert.equal(motor.torque, 1);
  assert.equal(motor.stopMode, "brake");
  assert.equal(motor.w, 82);
  assert.equal(motor.x, original[1].x);
  assert.deepEqual(motor.links, original[1].links);
  await click("undo");
  assert.deepEqual(await parts(), changed);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.click(380, 310);
  await click("props");
  await page.waitForTimeout(150);
  const still = await picture();
  await page.waitForTimeout(160);
  assert.equal(still, await picture());
  await click("close");
  await page.mouse.click(760, 310);
  await click("props");
  await page.click(".propRoute");
  assert.equal(
    await page.getAttribute("[data-demo=machine]", "aria-pressed"),
    "true",
  );
  await page.selectOption("#beltIn1_0", "crossed");
  assert.deepEqual(await parts(), changed);
  await click("apply");
  assert.equal((await parts())[1].links[0].belt, "crossed");
  await click("undo");
  assert.deepEqual(await parts(), changed);
  assert.deepEqual(errors, []);
  console.log(
    "Properties preview, compact layout, cancellation, defaults, undo and reduced motion passed",
  );
} finally {
  await browser.close();
}
