import {
  creativeScale,
  tablet,
  tabletWide,
  largeTablet,
} from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: tablet,
    hasTouch: true,
  });
  page.setDefaultTimeout(5200);
  const errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  const action = (k) => page.locator('[data-act="' + k + '"]:visible').last();
  const click = (k) => action(k).tap();
  const shot = async (name) => {
    assert(
      await page
        .locator("dialog")
        .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
    );
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + name + ".png" });
  };
  const parts = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const tap = async (x, y) => {
    const r = await page.locator("#field canvas").boundingBox();
    const z = creativeScale(r);
    await page.touchscreen.tap(
      r.x + r.width / 2 + (x - 500) * z,
      r.y + r.height / 2 + (y - 300) * z,
    );
  };
  const select = async (...ids) => {
    const ps = await parts();
    for (const [n, i] of ids.entries()) {
      await tap(ps[i].x, ps[i].y);
      if (n === 0) await click("multi");
    }
  };
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await click("book");
  await click("discover:signal");
  const starter = await parts();
  await select(1, 0);
  await click("pair");
  await shot("connect");
  await page.getByRole("button", { name: /Wire · Toggle → Bell/ }).tap();
  const wired = await parts();
  assert.deepEqual(wired[0].links, [{ type: "wire", to: 1 }]);
  await click("undo");
  assert.deepEqual(await parts(), starter);
  await click("redo");
  assert.deepEqual(await parts(), wired);
  await select(0, 1);
  await click("pair");
  assert.equal(
    await page
      .locator(".pairLink")
      .filter({ hasText: "Wire · Toggle → Bell" })
      .count(),
    0,
  );
  await click("close");
  await click("deselect");
  await click("play");
  await page.waitForTimeout(300);
  await tap(180, 230);
  await page.locator("#stamp").waitFor();
  await click("reset");
  await select(0, 3, 1);
  await click("layout");
  const preview = () => page.locator("img.layoutPreview").getAttribute("src");
  const initial = await preview();
  await page.selectOption("#alignment", "gapx");
  assert.notEqual(await preview(), initial);
  await shot("spaces");
  await page.setViewportSize(tabletWide);
  await shot("landscape");
  await page.setViewportSize(largeTablet);
  await click("close");
  assert.deepEqual(await parts(), wired);
  await click("layout");
  await page.selectOption("#alignment", "gapx");
  await click("applyLayout");
  const spaced = await parts();
  assert.equal(spaced[3].x - 32 - (180 + 41), 794 - 32 - (spaced[3].x + 32));
  assert.deepEqual(spaced[0].links, wired[0].links);
  await click("layout");
  await page.selectOption("#alignment", "maxy");
  await click("applyLayout");
  const aligned = await parts();
  assert.equal(aligned[0].y + 24, aligned[1].y + 32);
  assert.equal(aligned[3].y, aligned[1].y);
  await click("undo");
  assert.deepEqual(await parts(), spaced);
  await click("undo");
  assert.deepEqual(await parts(), wired);
  await select(3, 0);
  await click("layout");
  await page.locator("[data-tool=turn]").tap();
  await page.locator('[data-turn="90"]').tap();
  await page.fill("#percent", "400");
  assert(await action("applyLayout").isDisabled());
  await page.fill("#percent", "100");
  await shot("turn");
  assert.deepEqual(await parts(), wired);
  await click("applyLayout");
  const rotated = await parts();
  assert.equal(rotated[0].a, 90);
  assert.equal(rotated[3].a, 90);
  assert.deepEqual(rotated[0].links, wired[0].links);
  await click("undo");
  assert.deepEqual(await parts(), wired);
  await page.setViewportSize({ width: 1180, height: 780 });
  await select(1, 0);
  await click("layout");
  await page.locator("[data-tool=repeat]").click();
  await page.fill("#copies", "2");
  await page.fill("#heading", "90");
  await page.fill("#gap", "120");
  await shot("repeat");
  await click("pattern");
  const repeated = await parts();
  assert.equal(repeated.length, wired.length + 2);
  assert.equal(repeated.at(-1).links[0].to, wired.length);
  assert.deepEqual(repeated[4].links, [{ type: "wire", to: 0 }]);
  assert.equal(repeated[0].links[0].to, 1);
  await click("undo");
  assert.deepEqual(await parts(), wired);
  assert.deepEqual(errors, []);
  console.log(
    "Connect pair, bell stamp, preview, align, gaps, turn, repeat, links and undo passed",
  );
} finally {
  await browser.close();
}
