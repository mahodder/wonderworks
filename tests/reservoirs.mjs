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
  creativeScale,
} from "./viewports.mjs";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: tablet, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(6000);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const pos = async (x, y) => {
    const r = await page.locator("#field canvas").boundingBox(),
      z = creativeScale(r);
    return [
      r.x + r.width / 2 + (x - 500) * z,
      r.y + r.height / 2 + (y - 300) * z,
    ];
  };
  const tap = async (x, y) => page.touchscreen.tap(...(await pos(x, y)));
  await page.goto(pathToFileURL("WonderWorks.html").href);

  await click("book");
  await click("discover:empty");
  await click("play");
  await tap(296, 190);
  await page.waitForSelector("#stamp");
  await page.reload();
  await click("book");
  await click("discover:spill");
  await tap(385, 213);
  await click("connections");
  await click("link:overflow");
  await tap(764, 423);
  await click("play");
  await page.waitForSelector("#stamp");
  await page.reload();
  await page.setViewportSize(tabletWide);
  await click("puzzles");
  await click("level:76");
  await page.tap("[data-kind=pump]");
  await tap(190, 90);
  await tap(190, 90);
  await click("connections");
  await click("link:tube");
  await tap(640, 275);
  await click("play");
  await tap(640, 275);
  await page.waitForSelector(".award");
  assert.equal(await page.locator(".earned .lit").count(), 3);
  for (const [i, viewport] of [
    largeTablet,
    largeTabletWide,
    chromebook,
    desktop,
  ].entries()) {
    await page.reload();
    await page.setViewportSize(viewport);
    await click("examples");
    await click("example:" + (38 + i));
    await click("play");
    await page.waitForTimeout(i === 1 ? 4600 : 1700);
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + i + ".png" });
  }
  await click("reset");
  await tap(250, 165);
  await click("props");
  await page.locator("#initialWater").press("Home");
  await page.locator("#open").uncheck();
  await page.locator("#advanced summary").click();
  await page.locator("#drainRate").press("End");
  await click("apply");
  await page.waitForFunction(() =>
    JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts.some(
      (p) =>
        p.kind === "tank" &&
        p.initialWater === 0 &&
        p.drainRate === 30 &&
        p.open === false,
    ),
  );
  await page.reload();
  await click("challenges");
  await click("challenge:0");
  await page.keyboard.press("/");
  await page.fill("input[type=search]", "tank");
  assert(await page.locator('[data-act="info:tank"]').count());
  assert.deepEqual(errors, []);
  console.log(
    "Draining, overflow, tablet puzzle, four machines, controls and challenge search passed",
  );
} finally {
  await browser.close();
}
