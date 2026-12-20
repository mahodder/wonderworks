import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import {
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  desktop,
  chromebook,
} from "./viewports.mjs";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({ viewport: desktop, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(5500);
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const click = (action) =>
    page
      .locator('[data-act="' + action + '"]:visible')
      .first()
      .click();
  await click("creative");
  await click("browse");
  const result = page.locator(".resultCount");
  assert.equal(await result.textContent(), "194 parts");
  const search = page.locator(".find input");
  await page.locator('[data-filter="Machines"] img').click();
  await search.fill("motor");
  await page.locator('[data-sample="motor"]').hover();
  const preview = page.locator(".exhibit canvas");
  await preview.waitFor();
  const first = await preview.evaluate((c) => c.toDataURL());
  await page.waitForFunction(
    (image) => document.querySelector(".exhibit canvas")?.toDataURL() !== image,
    first,
  );
  await search.fill("nothinghere");
  assert.equal(await result.textContent(), "0 parts");
  assert.equal(await preview.count(), 0);
  await search.fill("motor");
  await search.press("Enter");
  await page.locator("#field canvas").tap();
  await click("browse");
  assert.equal(await search.inputValue(), "motor");
  assert.equal(await page.locator(".filters .on").innerText(), "Machines");
  await search.fill("");
  await page.click("[data-filter=All]");
  for (const size of [
    tablet,
    largeTablet,
    tabletWide,
    largeTabletWide,
    chromebook,
    desktop,
  ]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(230);
    const issues = await page.evaluate(() => {
      const shelf = document.querySelector(".shelf");
      const failures = [];
      if (
        shelf.scrollHeight <= shelf.clientHeight ||
        shelf.scrollWidth > shelf.clientWidth + 1
      )
        failures.push("shelf scroll");
      for (const b of document.querySelectorAll(
        ".filters button,.tile .tileLabel",
      )) {
        if (
          b.scrollWidth > b.clientWidth + 1 ||
          b.scrollHeight > b.clientHeight + 1
        )
          failures.push(b.textContent);
      }
      const tile = document.querySelector(".tile").getBoundingClientRect();
      if (
        tile.height < 145 ||
        tile.bottom > shelf.getBoundingClientRect().bottom
      )
        failures.push("card height");
      return failures;
    });
    assert.deepEqual(issues, [], JSON.stringify({ size, issues }));
  }
  await page.locator("[data-filter=Recent]").tap();
  assert.equal(await result.textContent(), "1 part");
  await page.locator("[data-fav=motor]").tap();
  await page.locator("[data-filter=Favorites]").tap();
  assert.equal(await result.textContent(), "1 part");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.locator("[data-sample=motor]").hover();
  await page.waitForTimeout(240);
  assert.equal(await preview.count(), 0);
  await click("close");
  const design = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const before = await design();
  assert.equal(before[0].kind, "motor");
  await click("play");
  await click("play");
  await click("reset");
  assert.deepEqual(await design(), before);
  assert.deepEqual(errors, []);
  console.log(
    "Library sizing, animated preview, search, favorites, reduced motion and reset passed",
  );
} finally {
  await browser.close();
}
