import {
  creativeScale,
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  chromebook,
  desktop,
} from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    hasTouch: true,
    viewport: { width: 1120, height: 760 },
  });
  p.setDefaultTimeout(6500);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const click = (k) =>
    p
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const snap = async (n) => {
    if (process.argv[2]) {
      await p.mouse.move(0, 0);
      await p.waitForTimeout(170);
      await p.screenshot({ path: process.argv[2] + n + ".png" });
    }
  };
  const profile = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("wonderworks.v1")));
  const tap = async (x, y) => {
    const r = await p.locator("#field canvas").boundingBox();
    const z = creativeScale(r);
    await p.touchscreen.tap(
      r.x + r.width / 2 + (x - 500) * z,
      r.y + r.height / 2 + (y - 300) * z,
    );
  };
  await p.goto(pathToFileURL("WonderWorks.html").href);
  await snap("home");
  await click("book");
  assert.equal(await p.locator(".pageGoal").count(), 37);
  await p.evaluate(() => document.fonts.ready);
  for (const viewport of [
    desktop,
    chromebook,
    largeTabletWide,
    tabletWide,
    tablet,
    largeTablet,
  ]) {
    await p.setViewportSize(viewport);
    const clipped = await p
      .locator(".pageGoal")
      .evaluateAll((cards) =>
        cards
          .filter((card) =>
            [card, ...card.querySelectorAll("span,strong,small")].some(
              (el) =>
                el.clientWidth > 0 &&
                (el.scrollWidth > el.clientWidth + 1 ||
                  el.scrollHeight > el.clientHeight + 1),
            ),
          )
          .map((card) => card.dataset.act),
      );
    assert.deepEqual(clipped, [], JSON.stringify(viewport));
    assert(
      await p
        .locator("dialog")
        .evaluate((d) => d.clientWidth >= d.scrollWidth - 1),
    );
  }
  await click("discover:prism");
  assert.match(await p.innerText("#hint"), /three colours/);
  await click("help");
  await p.locator(".experimentHint summary").tap();
  assert.match(await p.innerText("dialog"), /barriers/);
  await click("close");
  await click("play");
  await p.waitForTimeout(700);
  const stamp = p.locator("#stamp");
  assert(!(await stamp.isVisible()));
  await tap(427, 122);
  await stamp.waitFor();
  assert.match(await stamp.innerText(), /Stamp earned/);
  assert.match(await stamp.innerText(), /red, green and blue/);
  assert(
    await stamp
      .locator(".paper span")
      .evaluate((el) => el.scrollHeight <= el.clientHeight + 1),
  );
  await snap("earned");
  await click("dismissStamp");
  await click("reset");
  assert.deepEqual((await profile()).discoveries, ["prism"]);
  await click("play");
  await p.waitForTimeout(350);
  await tap(427, 122);
  await stamp.waitFor();
  assert.deepEqual((await profile()).discoveries, ["prism"]);
  await click("home");
  await p.reload();
  await snap("tablet-home");
  await click("book");
  assert.equal(await p.locator(".collected").count(), 1);
  await snap("tablet-book");
  await p.setViewportSize({ width: 1120, height: 760 });
  await snap("book");
  await click("close");
  await click("config");
  await click("players");
  await p.fill("dialog input", "Ada");
  await click("addplayer");
  await click("book");
  assert.equal(await p.locator(".collected").count(), 0);
  await click("close");
  await click("config");
  await click("players");
  await click("player:0");
  await click("book");
  assert.equal(await p.locator(".collected").count(), 1);
  assert.deepEqual(errors, []);
  console.log(
    "Discovery pages, tablet controls, stamp, retry, reload and profile isolation passed",
  );
} finally {
  await b.close();
}
