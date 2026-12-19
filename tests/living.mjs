import { creativeScale, largeTablet } from "./viewports.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { part } from "../src/registry.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const act = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const shot = async (k) => {
    await page.waitForTimeout(130);
    await page.screenshot({ path: "/private/tmp/ww7-" + k + ".png" });
  };
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await act("saves");
  await act("import");
  const parts = [
    ["cat", 148, 110, 216, 149],
    ["mouse", 407, 110, 192, 137],
    ["fish", 650, 110, 201, 126],
    ["duck", 875, 110, 169, 147],
    ["train", 154, 334, 228, 141],
    ["robot", 393, 320, 134, 169],
    ["blackhole", 641, 320, 170, 170],
    ["balloon", 862, 302, 133, 133],
    ["glove", 170, 502, 190, 129],
    ["rocket", 424, 509, 90, 161],
    ["teapot", 802, 512, 183, 136],
  ].map(([k, x, y, w, h]) => ({ ...part(k, x, y, 0, w, h), fixed: true }));
  await page.fill(
    "textarea",
    JSON.stringify({ version: 1, title: "Living toys", parts }),
  );
  await act("receive");
  await page.waitForTimeout(2300);
  await shot("animals");
  await act("play");
  await page.waitForTimeout(2400);
  await shot("moving");
  await act("reset");
  await act("home");
  await act("examples");
  await act("example:11");
  await act("play");
  await page.waitForTimeout(1710);
  await shot("cleanup");
  await act("reset");
  await act("home");
  await act("creative");
  await act("new");
  await act("browse");
  await page.fill("input[type=search]", "black hole");
  await act("info:blackhole");
  await page.click("[data-place]");
  await page.mouse.click(630, 340);
  await shot("reach");
  await act("props");
  await page.uncheck("#fixed");
  await page.setViewportSize(largeTablet);
  await page.locator("#strength").evaluate((e) => {
    e.value = "3.2";
    e.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await shot("strength");
  await act("apply");
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const saved = await draft();
  assert.equal(saved.find((p) => p.kind === "blackhole").strength, 3.2);
  assert.equal(saved.find((p) => p.kind === "blackhole").fixed, false);
  await act("play");
  await page.waitForTimeout(350);
  await act("reset");
  assert.deepEqual(await draft(), saved);
  await page.setViewportSize({ width: 1280, height: 800 });
  await act("home");
  await act("saves");
  await act("import");
  await page.fill(
    "textarea",
    JSON.stringify({
      version: 1,
      title: "Light trap",
      parts: [
        { ...part("laser", 120, 300), band: undefined },
        { ...part("blackhole", 500, 300), fixed: false },
        part("receiver", 870, 300),
        { ...part("switch", 500, 490), links: [{ type: "wire", to: 1 }] },
        { ...part("battery", 220, 490), links: [{ type: "wire", to: 3 }] },
      ],
    }),
  );
  await act("receive");
  await act("play");
  await page.waitForTimeout(2200);
  const canvas = page.locator("canvas");
  const rect = await canvas.boundingBox();
  const scale = creativeScale(rect);
  const beam = () =>
    canvas.evaluate((el, offset) => {
      const ctx = el.getContext("2d");
      const pixels = ctx.getImageData(
        el.width / 2 + (offset * el.width) / el.clientWidth,
        el.height / 2 - 6,
        1,
        12,
      ).data;
      return pixels.some(
        (v, i) => i % 4 === 0 && v > 200 && pixels[i + 1] < 100,
      );
    }, scale * 200);
  assert(await beam(), "disabled hole should transmit light");
  await page.mouse.click(
    rect.x + rect.width / 2,
    rect.y + rect.height / 2 + 190 * scale,
  );
  await shot("laser");
  assert(!(await beam()), "active unpinned hole should absorb light");
  await act("reset");
  await act("home");
  await act("examples");
  await act("example:12");
  await act("play");
  await page.waitForTimeout(450);
  await shot("bend");
  const bentBeam = () =>
    canvas.evaluate((el, s) => {
      const ctx = el.getContext("2d");
      const pixels = ctx.getImageData(
        el.width / 2 + (200 * s * el.width) / el.clientWidth,
        el.height / 2 - (15 * el.height) / el.clientHeight,
        1,
        Math.round((25 * el.height) / el.clientHeight),
      ).data;
      return pixels.some(
        (v, i) => i % 4 === 0 && v > 200 && pixels[i + 1] < 100,
      );
    }, scale);
  assert(await bentBeam(), "beam should pass beneath wall");
  await page.mouse.click(
    rect.x + rect.width / 2 - 234 * scale,
    rect.y + rect.height / 2 + 133 * scale,
  );
  await page.waitForTimeout(200);
  assert(!(await bentBeam()), "straight beam should stop at wall");
  await act("reset");
  assert.deepEqual(errors, []);
  console.log(
    "Living toys, Cosmic cleanup, tablet controls, adjustable strength and reset passed",
  );
} finally {
  await browser.close();
}
