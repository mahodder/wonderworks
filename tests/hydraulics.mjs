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
  await click("discover:wideface");
  await tap(645, 452);
  await click("props");
  await page.locator("#advanced summary").tap();
  await page.locator("#area").press("End");
  await click("apply");
  await click("play");
  await page.waitForSelector("#stamp");
  await page.reload();
  await click("book");
  await click("discover:hydro");
  await tap(491, 312);
  await click("connections");
  await click("link:drive");
  await tap(725, 312);
  await click("play");
  await page.waitForSelector("#stamp");
  await page.reload();
  await page.setViewportSize(tabletWide);
  await click("puzzles");
  await click("level:86");
  await page.tap("[data-kind=pump]");
  await tap(170, 124);
  await tap(170, 124);
  await click("connections");
  await click("link:hose");
  await tap(643, 452);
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
    await click("example:" + (46 + i));
    await click("play");
    await page.waitForTimeout(i === 3 ? 2850 : 2400);
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + i + ".png" });
  }
  await click("reset");

  await tap(762, 452);
  await click("props");
  await page.locator("#advanced summary").tap();
  await page.locator("#stroke").press("Home");
  await click("apply");
  await page.waitForFunction(() =>
    JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts.some(
      (p) => p.kind === "hydrolift" && p.stroke === 40,
    ),
  );
  await page.reload();
  await click("challenges");
  await click("challenge:0");
  await page.keyboard.press("/");
  await page.fill("input[type=search]", "hydraulic");
  for (const key of ["ram", "hydrolift", "gauge", "watermotor"])
    assert(await page.locator('[data-act="info:' + key + '"]').count());
  assert.deepEqual(errors, []);
  console.log(
    "Area, travel, belt, pump, locked lift, four hydraulic machines and challenge library passed",
  );
} finally {
  await browser.close();
}
