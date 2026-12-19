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
  await click("discover:autofill");
  await tap(255, 142);
  await click("props");
  await page.locator("#autoFill").check();
  await page.locator("#advanced summary").tap();
  await page.locator("#startAt").press("End");
  assert.equal(await page.locator("#stopAt").inputValue(), "100");
  await page.locator("#stopAt").press("Home");
  assert.equal(await page.locator("#startAt").inputValue(), "0");
  await page.locator("#stopAt").press("End");
  for (let n = 0; n < 5; n++) await page.locator("#stopAt").press("ArrowLeft");
  await page.locator("#stopAt").press("ArrowRight");
  await click("apply");
  await click("play");
  await page.waitForSelector("#stamp");
  await page.reload();
  await click("book");
  await click("discover:lowwater");
  await tap(585, 300);
  await click("props");
  await page.locator("#reverse").check();
  await click("apply");
  await click("play");
  await page.waitForSelector("#stamp");
  await page.reload();
  await page.setViewportSize(tabletWide);
  await click("puzzles");
  await click("level:81");
  await page.tap("[data-kind=levelsensor]");
  await tap(510, 285);
  await tap(510, 285);
  await click("connections");
  await click("link:wire");
  await tap(837, 205);
  await click("play");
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
    await click("example:" + (42 + i));
    await click("play");
    await page.waitForTimeout(i === 1 ? 3800 : 2250);
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + i + ".png" });
  }
  await click("reset");

  await tap(300, 140);
  await click("props");
  await page.locator("#autoFill").check();
  await page.locator("#advanced summary").tap();
  await page.locator("#stopAt").press("End");
  await click("apply");
  await page.waitForFunction(() =>
    JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts.some(
      (p) => p.autoFill && p.stopAt === 100,
    ),
  );
  await page.reload();
  await click("challenges");
  await click("challenge:0");
  await page.keyboard.press("/");
  await page.fill("input[type=search]", "water");
  for (const key of ["watercontact", "levelsensor"])
    assert(await page.locator('[data-act="info:' + key + '"]').count());
  assert.deepEqual(errors, []);
  console.log(
    "Automatic pumps, low and high sensors, tablet puzzle, four machines and challenge search passed",
  );
} finally {
  await browser.close();
}
