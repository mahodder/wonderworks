import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { examples, levels } from "../src/levels.ts";
import { interactionMachines } from "../src/interaction-examples.ts";
import {
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  chromebook,
  desktop,
  creativeScale,
} from "./viewports.mjs";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: tablet, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(8000);
  const tap = async (x, y) => {
    const b = await page.locator("#field canvas").boundingBox();
    const z = creativeScale(b);
    await page.touchscreen.tap(
      b.x + b.width / 2 + (x - 500) * z,
      b.y + b.height / 2 + (y - 300) * z,
    );
  };
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const sizes = [
    tablet,
    tabletWide,
    largeTablet,
    largeTabletWide,
    chromebook,
    desktop,
  ];
  for (const [title, viewport] of [
    ["Fill the bucket", tablet],
    ["Through the grate", tabletWide],
  ]) {
    const index = levels.findIndex((l) => l.title === title);
    await page.setViewportSize(viewport);
    await click("puzzles");
    await click("level:" + index);
    await page.tap("[data-kind=pump]");
    await tap(levels[index].setup[0].x, 100);
    await click("play");
    await page.waitForSelector(".award");
    assert.equal(await page.locator(".earned .lit").count(), 3, title);
    await page.reload();
  }
  for (const [i, e] of interactionMachines.entries()) {
    await page.setViewportSize(sizes[i % sizes.length]);
    await click("examples");
    await click("example:" + examples.indexOf(e));
    await click("play");
    await page.waitForTimeout(900);
    await click("play");
    await page.waitForSelector("#seek");
    await click("reset");
    if (e.title === "Beam breather") {
      await tap(650, 260);
      await click("props");
      await page.locator("#advanced summary").tap();
      const option = page.locator("#heatVent");
      assert(await option.isChecked());
      await option.uncheck();
      await click("apply");
      await page.waitForFunction(
        () =>
          !JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts[1]
            .heatVent,
      );
      await click("undo");
      await page.waitForFunction(
        () =>
          JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts[1]
            .heatVent === true,
      );
    }
    await page.reload();
  }
  assert.deepEqual(errors, []);
  console.log(
    "Both legacy fills earned three stars. New examples, pause and reset, balloon setting and Undo passed.",
  );
} finally {
  await browser.close();
}
