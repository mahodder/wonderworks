import { tablet } from "./viewports.mjs";
import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1000, height: 760 },
  });
  page.setDefaultTimeout(10000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const url = pathToFileURL("WonderWorks.html").href;
  await page.goto(url);
  await click("saves");
  await click("import");
  await page.fill(
    "textarea",
    await readFile("WonderWorks-Bounce-and-press.json", "utf8"),
  );
  await click("receive");
  await click("play");
  await page.waitForTimeout(2100);
  await page.screenshot({ path: "/private/tmp/ww-plunger.png" });
  await click("play");
  await click("more");
  await click("branch");
  await click("save");
  await click("share");
  const copy = JSON.parse(
    Buffer.from(
      (await page.inputValue("textarea")).slice(4),
      "base64",
    ).toString(),
  );
  assert(Math.abs(copy.parts[4].y - 424) < 1);
  assert.equal(copy.parts[1].powered, false);
  assert.equal(copy.parts[3].powered, true);
  await click("close");
  await click("reset");
  const touch = await browser.newPage({
    viewport: tablet,
    hasTouch: true,
  });
  touch.on("pageerror", (e) => errors.push(e.message));
  await touch.goto(url);
  const tap = (k) =>
    touch
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  await tap("creative");
  await tap("browse");
  await touch.fill("input[type=search]", "trampoline");
  await tap("choose:spring");
  await touch.locator("#field canvas").tap();
  await tap("props");
  assert(!(await touch.isChecked("#powered")));
  await touch.check("#powered");
  await tap("apply");
  assert.equal(
    await touch.evaluate(
      () =>
        JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts[0]
          .powered,
    ),
    true,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Plunger travel, both trampoline modes and tablet Properties passed",
  );
} finally {
  await browser.close();
}
