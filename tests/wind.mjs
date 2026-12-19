import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import {
  tablet,
  tabletWide,
  chromebook,
  desktop,
  creativeScale,
} from "./viewports.mjs";
import { examples, windPower } from "../src/machines-examples.ts";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: desktop, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(7000);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const shot = async (name) => {
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + name + ".png" });
  };
  await page.context().setOffline(true);
  await page.goto(pathToFileURL("WonderWorks.html").href);
  for (const [name, viewport] of Object.entries({
    desktop,
    tablet,
    tabletWide,
    chromebook,
  })) {
    await page.setViewportSize(viewport);
    await page.reload();
    await page.emulateMedia({
      reducedMotion: name === "tabletWide" ? "reduce" : "no-preference",
    });
    await click("examples");
    await click("example:" + examples.indexOf(windPower));
    await click("play");
    await page.waitForTimeout(1200);
    const board = page.locator("#field canvas");
    const rect = await board.boundingBox(),
      z = creativeScale(rect);
    const region = {
      x: rect.x + rect.width / 2 - 315 * z,
      y: rect.y + rect.height / 2 - 112 * z,
      width: 150 * z,
      height: 125 * z,
    };
    const start = await page.screenshot({ clip: region });
    await page.mouse.move(
      rect.x + rect.width / 2 + 65 * z,
      rect.y + rect.height / 2 + 115 * z,
    );
    await page.mouse.down();
    await page.waitForTimeout(1160);
    await shot(name);
    assert(!start.equals(await page.screenshot({ clip: region })));
    await page.mouse.up();
    await click("reset");
  }
  await click("home");
  await click("challenges");
  await click("challenge:0");
  await click("browse");
  await page.fill("input[type=search]", "modern wind");
  await click("info:windturbine");
  assert.equal(await page.innerText("#guideName"), "Wind turbine");
  await shot("guide");
  await page.locator("[data-dismiss]").tap();
  await click("choose:windturbine");
  await page.locator("#field canvas").tap();
  await click("props");
  await shot("props");
  assert.deepEqual(errors, []);
  console.log(
    "Offline wind example, rotor movement, guide and challenge placement passed",
  );
} finally {
  await browser.close();
}
