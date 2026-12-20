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
  await click("discover:address");
  await tap(500, 506);
  await click("props");
  await page.selectOption("#route", "1");
  await click("apply");
  await click("play");
  await page.waitForSelector("#stamp");
  await page.reload();
  await click("book");
  await click("discover:stopline");
  await tap(758, 318);
  await click("connections");
  await click("link:wire");
  await tap(500, 82);
  await click("play");
  await page.waitForSelector("#stamp", { timeout: 12000 });
  await page.reload();
  await page.setViewportSize(tabletWide);
  await click("puzzles");
  await click("level:100");
  await page.tap("[data-kind=dispatch]");
  await tap(500, 506);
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
    await page
      .getByRole("button", {
        name: [
          "Six parcel sorter",
          "Three to ship",
          "New labels",
          "Stop at three",
        ][i],
        exact: true,
      })
      .tap();
    await click("play");
    await page.waitForTimeout(i === 3 ? 2850 : 2400);
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + i + ".png" });
  }
  await click("reset");

  await tap(500, 82);
  await click("props");
  await page.locator("#advanced summary").tap();
  await page.locator("#delay").press("Home");
  await click("apply");
  await page.waitForFunction(() =>
    JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts.some(
      (p) => p.kind === "feeder" && p.delay === 0.3,
    ),
  );
  await page.reload();
  await click("challenges");
  await click("challenge:0");
  await page.keyboard.press("/");
  await page.fill("input[type=search]", "factory");
  for (const key of ["dispatch", "batch", "feeder", "reader"])
    assert(await page.locator('[data-act="info:' + key + '"]').count());
  assert.deepEqual(errors, []);
  console.log(
    "Matching labels, automatic stop, puzzle delivery, four factory machines and challenge library passed",
  );
} finally {
  await browser.close();
}
