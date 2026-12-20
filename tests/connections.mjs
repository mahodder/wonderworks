import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import {
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  desktop,
  chromebook,
} from "./viewports.mjs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
    viewport: tablet,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(4500);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.error(e);
  });
  const act = (k) =>
    p
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const tap = (x, y) => p.touchscreen.tap(x, y);
  const shot = async (n) => {
    await p.waitForTimeout(160);
    if (process.argv[2])
      await p.screenshot({ path: process.argv[2] + n + ".png" });
  };
  const parts = () =>
    p.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const add = async (k, x, y) => {
    await act("browse");
    await p.fill(".find input", k);
    await act("choose:" + k);
    await tap(x, y);
  };
  await p.goto(pathToFileURL("WonderWorks.html").href);
  await act("creative");
  await add("battery", 200, 340);
  await add("lamp", 520, 640);
  await add("lamp", 520, 340);
  await act("connections");
  for (const size of [
    tabletWide,
    largeTablet,
    largeTabletWide,
    desktop,
    chromebook,
    tablet,
  ]) {
    await p.setViewportSize(size);
    await p.waitForTimeout(140);
    assert(
      await p
        .locator("dialog")
        .evaluate(
          (d) =>
            d.scrollWidth <= d.clientWidth + 1 &&
            d.getBoundingClientRect().bottom <= innerHeight,
        ),
    );
  }
  await shot("smart");
  await tap(200, 340);
  await shot("confirm");
  await act("join:0");
  assert.deepEqual((await parts())[0].links, [{ type: "wire", to: 2 }]);
  await tap(520, 340);
  await act("connections");
  await act("inspect:0:0");
  await shot("inspect");
  await act("moveEnd:0:0");
  await act("close");
  assert.equal((await parts())[0].links[0].to, 2);
  await tap(360, 370);
  await act("moveEnd:0:0");
  await tap(520, 640);
  assert.equal((await parts())[0].links[0].to, 1);
  await act("undo");
  assert.equal((await parts())[0].links[0].to, 2);
  await tap(200, 340);
  await act("connections");
  await act("link:wire");
  await act("ends");
  assert.equal(await p.locator('[data-act="end:2"]').count(), 0);
  await p.keyboard.press("ArrowDown");
  await p.keyboard.press("Enter");
  assert.equal((await parts())[0].links.length, 2);
  const built = await parts();
  await act("play");
  await act("more");
  await act("traceLive");
  await tap(520, 340);
  await p.waitForSelector("#traceBox section div");
  await shot("trace");
  assert.match(await p.innerText("#traceBox"), /Battery → Light bulb 2/);
  await act("play");
  await act("swapTrace");
  await shot("pause");
  assert.equal(await p.locator("#traceBox:visible").count(), 1);
  await act("traceOff");
  await act("reset");
  assert.deepEqual(await parts(), built);
  await add("winch", 210, 510);
  await add("crate", 210, 740);
  await act("connections");
  await act("link:rope");
  await tap(210, 510);
  assert.equal((await parts())[3].links[0].to, 4);
  await tap(210, 625);
  await p.tap(".adjustLink summary");
  await p.fill("#lineLength", "240");
  await act("adjustLine:3:0");
  assert.equal((await parts())[3].links[0].length, 240);
  await tap(210, 510);
  await act("connections");
  await act("inspect:3:0");
  await act("detach:3:0");
  assert.equal((await parts())[3].links.length, 0);
  await act("undo");
  assert.equal((await parts())[3].links[0].length, 240);
  await act("home");
  await act("creative");
  await act("new");
  await add("lamp", 510, 340);
  await add("lamp", 510, 340);
  await add("battery", 210, 340);
  await act("connections");
  await act("link:wire");
  await tap(510, 340);
  assert.equal(await p.locator("dialog[open] [data-preview]").count(), 2);
  await act("drop:0");
  assert.equal((await parts())[2].links[0].to, 0);
  assert.deepEqual(errors, []);
  console.log(
    "Receiver-first, panel fit, direct line taps, reroute, keyboard, trace, winding and inspector passed",
  );
} finally {
  await browser.close();
}
