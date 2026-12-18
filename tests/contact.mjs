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
  const phone = await browser.newPage({
    viewport: { width: 320, height: 568 },
    hasTouch: true,
  });
  phone.on("pageerror", (e) => errors.push(e.message));
  await phone.goto(url);
  const tap = (k) =>
    phone
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  await tap("creative");
  await tap("browse");
  await phone.fill("input[type=search]", "trampoline");
  await tap("choose:spring");
  await phone.touchscreen.tap(160, 240);
  await tap("props");
  assert(!(await phone.isChecked("#powered")));
  await phone.check("#powered");
  await tap("apply");
  assert.equal(
    await phone.evaluate(
      () =>
        JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts[0]
          .powered,
    ),
    true,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Plunger travel, both trampoline modes and 320px Properties passed",
  );
} finally {
  await browser.close();
}
