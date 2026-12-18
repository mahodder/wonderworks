import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const click = (action) =>
    page
      .locator('[data-act="' + action + '"]:visible')
      .last()
      .click();
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await page.evaluate(() =>
    localStorage.setItem(
      "wonderworks.v1",
      JSON.stringify({
        version: 1,
        saves: [{ id: 1, parts: [], title: "Original", level: -1 }],
      }),
    ),
  );
  await page.reload();
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (k === "wonderworks.v1" && window.full)
        throw new DOMException("full", "QuotaExceededError");
      return write.call(this, k, v);
    };
    window.full = true;
  });
  await click("saves");
  for (const action of ["clone", "rename", "remove", "favSave", "folder"]) {
    await click("manage:0");
    if (action === "rename")
      await page.locator("dialog input").first().fill("Changed");
    if (action === "folder") await page.fill("#folderName", "New folder");
    await click(action + ":0");
    if (action === "remove") await click("confirm:0");
    await page.waitForSelector("dialog [role=alert]");
    assert.deepEqual(
      await page.locator("[data-saved] span").allTextContents(),
      ["Original"],
    );
  }
  await click("close");
  await click("creative");
  await page.waitForSelector("#draftStatus:visible");
  await page.evaluate(() => (window.full = false));
  await click("grid");
  await page.waitForSelector("#draftStatus", { state: "hidden" });
  await page.reload();
  await click("saves");
  assert.deepEqual(await page.locator("[data-saved] span").allTextContents(), [
    "Original",
  ]);
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).saves[0].folder,
    ),
    undefined,
  );
  await click("close");
  await click("config");
  await click("players");
  await page.evaluate(() => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === window.block)
        throw new DOMException("blocked", "QuotaExceededError");
      return write.call(this, key, value);
    };
    window.block = "wonderworks.v1.profiles";
  });
  await page.fill("dialog input", "Ada");
  await click("addplayer");
  await page.waitForSelector("dialog [role=alert]");
  assert.equal(await page.locator('[data-act="player:1"]').count(), 0);
  await page.evaluate(() => (window.block = "wonderworks.v1.player"));
  await page.fill("dialog input", "Ada");
  await click("addplayer");
  await page.waitForSelector("dialog [role=alert]");
  assert.equal(await page.locator('[data-act="player:1"]').count(), 1);
  await click("player:1");
  await page.waitForSelector("dialog [role=alert]");
  await page.evaluate(() => (window.block = ""));
  await click("player:1");
  await page.reload();
  await click("config");
  await click("players");
  assert.equal(await page.locator('dialog [data-act^="player:"]').count(), 2);
  assert(await page.locator('[data-act="player:1"].mint').isVisible());
  await click("player:0");
  await click("saves");
  assert.deepEqual(await page.locator("[data-saved] span").allTextContents(), [
    "Original",
  ]);
  console.log("Profile creation failure and activation retry passed");
  console.log("Gallery rollback, unsaved indicator and recovery passed");
} finally {
  await browser.close();
}
