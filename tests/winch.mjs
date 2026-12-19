import { tablet } from "./viewports.mjs";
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
  const tap = async (x, y) => {
    const rect = await page.locator("canvas").boundingBox();
    const z = Math.min((rect.width * 0.86) / 1000, (rect.height * 0.89) / 600);
    await page.mouse.click(
      rect.x + rect.width / 2 + (x - 500) * z,
      rect.y + rect.height / 2 + (y - 300) * z,
    );
  };
  await click("examples");
  await page.getByRole("button", { name: "Construction crane" }).click();
  await tap(745, 129);
  await click("props");
  await page.setViewportSize(tablet);
  assert.equal(await page.inputValue("#spool"), "50");
  await page.fill("#minRope", "140");
  await page.fill("#maxRope", "385");
  await page.locator("#spool").press("ArrowLeft");
  assert(
    await page
      .locator("#spool")
      .evaluate((el) => el.getBoundingClientRect().right <= innerWidth),
  );
  await click("apply");
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const winch = (await draft())[4];
  assert.deepEqual([winch.minRope, winch.maxRope, winch.spool], [140, 385, 49]);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => {
    const draw = CanvasRenderingContext2D.prototype.fillText;
    window.labels = new Set();
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      window.labels.add(text);
      return draw.call(this, text, ...args);
    };
  });
  await click("play");
  const wait = (label) =>
    page.waitForFunction((value) => window.labels.has(value), label);
  await page.waitForTimeout(950);
  await tap(105, 450);
  await wait("Held");
  await tap(105, 450);
  await wait("Upper limit");
  await page.screenshot({ path: "/private/tmp/ww-crane.png" });
  await tap(105, 340);
  await wait("Lower limit");
  await click("reset");
  await tap(255, 110);
  await click("props");
  await page.locator("#advanced summary").click();
  await page.locator("#torque").press("Home");
  await click("apply");
  await click("play");
  await wait("!  Overload");
  await click("reset");
  await click("home");
  await click("creative");
  if (await page.locator('[data-act="new"]:visible').count())
    await click("new");
  const put = async (k, x, y) => {
    await click("browse");
    await click("choose:" + k);
    await page.mouse.click(x, y);
  };
  await put("winch", 740, 260);
  await put("motor", 450, 260);
  await click("connections");
  await click("link:drive");
  await page.mouse.click(740, 260);
  const parts = await draft();
  assert.equal(parts.at(-1).links[0].to, parts.length - 2);
  assert.equal(parts.at(-1).links[0].type, "drive");
  assert.deepEqual(errors, []);
  console.log(
    "Crane controls, travel limits, overload and tablet winch properties passed",
  );
} finally {
  await browser.close();
}
