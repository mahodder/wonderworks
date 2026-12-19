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
  await click("discover:reserve");
  await tap(138, 282);
  await click("props");
  await page.locator("#advanced summary").tap();
  await page.locator("#initialAir").press("End");
  await click("apply");
  await click("play");
  await page.waitForSelector("#stamp");
  await page.reload();
  await click("book");
  await click("discover:airlift");
  await tap(118, 282);
  await click("connections");
  await click("link:air");
  await tap(643, 452);
  await click("play");
  await page.waitForSelector("#stamp");
  await page.reload();
  await page.setViewportSize(tabletWide);
  await click("puzzles");
  await click("level:91");
  await page.tap("[data-kind=compressor]");
  await tap(170, 124);
  await tap(170, 124);
  await click("connections");
  await click("link:air");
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
    await click("example:" + (54 + i));
    await click("play");
    await page.waitForTimeout(i === 3 ? 2850 : 2400);
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + i + ".png" });
  }
  await click("reset");

  await tap(612, 282);
  await click("props");
  await page.locator("#advanced summary").tap();
  await page.locator("#threshold").press("Home");
  await click("apply");
  await page.waitForFunction(() =>
    JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts.some(
      (p) => p.kind === "pressureswitch" && p.threshold === 10,
    ),
  );
  await page.reload();
  await click("challenges");
  await click("challenge:0");
  await page.keyboard.press("/");
  await page.fill("input[type=search]", "pneumatic");
  for (const key of ["airmotor", "compressor", "inflatable", "airwhistle"])
    assert(await page.locator('[data-act="info:' + key + '"]').count());
  assert.deepEqual(errors, []);
  console.log(
    "Stored air, pressure switch, hose, compressor, locked piston, four air machines and challenge library passed",
  );
} finally {
  await browser.close();
}
