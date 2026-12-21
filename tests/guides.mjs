import {
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  chromebook,
  desktop,
} from "./viewports.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { defs } from "../src/registry.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    hasTouch: true,
  });
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const act = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const shot = (k) =>
    page.screenshot({ path: "/private/tmp/ww-guide-" + k + ".png" });
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await act("creative");
  await act("browse");
  await shot("library");
  assert.equal(
    await page.locator(".tileInfo").count(),
    Object.keys(defs).length,
  );
  await page.click("[data-filter=Balls]");
  await page.fill("input[type=search]", "skate");
  await act("info:skate");
  await shot("skate");
  await page.click("[data-related=bell]");
  assert.equal(await page.innerText("#guideName"), "Bell");
  await page.click("[data-back]");
  assert.equal(await page.innerText("#guideName"), "Skateboard");
  await page.keyboard.press("Escape");
  assert.equal(await page.inputValue("input[type=search]"), "skate");
  assert.equal(await page.locator(".tile").count(), 1);
  await act("info:skate");
  await page.click("[data-place]");
  await page.mouse.click(505, 418);
  await act("props");
  await page.fill("#width", "127");
  await act("info:skate");
  assert.equal(await page.locator("[data-place]").count(), 0);
  await page.click("[data-dismiss]");
  assert.equal(await page.inputValue("#width"), "127");
  await act("close");
  await act("browse");
  assert.equal(await page.inputValue("input[type=search]"), "skate");
  await page.fill("input[type=search]", "");
  await page.click("[data-filter=All]");
  await page.setViewportSize(tablet);
  await shot("small");
  await page.tap('[data-act="info:marble"]');
  await shot("tablet");
  await page.tap("[data-dismiss]");
  for (const size of [
    tablet,
    tabletWide,
    largeTablet,
    largeTabletWide,
    desktop,
    chromebook,
  ]) {
    await page.setViewportSize(size);
    const issues = await page.evaluate(() => {
      const problems = [];
      for (const tile of document.querySelectorAll(".tileInfo")) {
        tile.click();
        const guide = document.querySelector(".partGuide[open]");
        if (
          !guide ||
          guide.querySelectorAll(".pairing").length !== 2 ||
          guide.scrollWidth > guide.clientWidth ||
          guide.querySelector("[data-place]").getBoundingClientRect().bottom >
            guide.getBoundingClientRect().bottom ||
          guide.querySelector(".guideBody").scrollWidth >
            guide.querySelector(".guideBody").clientWidth ||
          [...guide.querySelectorAll("button")].some(
            (b) => b.scrollWidth > b.clientWidth + 1,
          )
        )
          problems.push(tile.dataset.act);
        guide.querySelector("[data-dismiss]").click();
      }
      return problems;
    });
    assert.deepEqual(issues, [], JSON.stringify({ size, issues }));
  }
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const before = await draft();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await act("info:plate");
  await page.click("[data-vary]");
  assert.equal(await page.innerText(".partGuide [data-play]"), "Drop crate");
  await page.click(".partGuide [data-step]");
  await page.click("#guideBuild summary");
  await page.click("#guideAdvanced summary");
  for (const viewport of [
    desktop,
    chromebook,
    largeTablet,
    tabletWide,
    largeTabletWide,
    tablet,
  ]) {
    await page.setViewportSize(viewport);
    assert(
      await page.evaluate(() => {
        const guide = document.querySelector(".partGuide");
        const c = guide.querySelector("canvas").getBoundingClientRect();
        return (
          c.width <= 490 &&
          guide.scrollWidth === guide.clientWidth &&
          ["[data-place]", "[data-dismiss]", "[data-preview-kit]"].every(
            (s) => {
              const b = guide.querySelector(s),
                r = b.getBoundingClientRect();
              return (
                r.height >= 44 &&
                r.width >= 44 &&
                b.contains(
                  document.elementFromPoint(
                    r.x + r.width / 2,
                    r.y + r.height / 2,
                  ),
                )
              );
            },
          )
        );
      }),
    );
  }
  await page.locator("[data-related=crate]").scrollIntoViewIfNeeded();
  const scroll = () => page.locator(".guideBody").evaluate((e) => e.scrollTop);
  const top = await scroll();
  await page.click("[data-related=crate]");
  await page.click("[data-back]");
  assert.equal(await scroll(), top);
  assert(await page.locator("#guideBuild[open]").count());
  assert(await page.locator("[data-related=crate]:focus").count());
  assert.equal(await page.innerText("[data-vary]"), "Add battery");
  assert.equal(await page.innerText(".partGuide [data-play]"), "Resume");
  await page.click("[data-preview-kit]");
  await page.keyboard.press("Escape");
  assert.deepEqual(await draft(), before);
  await page.click("[data-preview-kit]");
  await page.click(".guideConfirm [data-add]");
  const added = await draft();
  assert.equal(added.length, before.length + 4);
  assert.equal(added.at(-1).links[0].to, before.length + 2);
  await act("undo");
  assert.deepEqual(await draft(), before);
  await page.setViewportSize(desktop);
  await act("browse");
  await page.tap('[data-filter="Water Works"]');
  await act("info:pump");
  await page.click("[data-place]");
  await page.mouse.click(360, 330);
  await act("guide:pump");
  await page.click("[data-partner=tank]");
  await page.mouse.click(720, 395);
  await act("suggestPair");
  await act("join:0");
  const built = await draft();
  assert.equal(built.filter((p) => p.kind === "pump").length, 1);
  assert.equal(built.at(-2).links[0].type, "tube");
  await act("browse");
  await act("close");
  await act("home");
  await act("puzzles");
  await act("level:0");
  await act("help");
  await act("partBook");
  await page.tap('[data-filter="Robotics"]');
  assert.equal(await page.locator("[data-sample]").count(), 13);
  assert.equal(await page.locator('[data-act^="choose:"]').count(), 0);
  await page.tap('[data-filter="All"]');
  await page.fill("input[type=search]", "laser eye");
  await page.keyboard.press("Enter");
  assert.equal(await page.innerText("#guideName"), "Laser eye");
  await page.click("[data-dismiss]");
  await page.fill("input[type=search]", "pressure plate");
  await page.keyboard.press("Enter");
  await page.click(".partGuide [data-step]");
  assert.equal(
    await page.locator("[data-preview-kit],[data-partner]").count(),
    0,
  );
  assert.equal(await page.locator("[data-place]").count(), 0);
  assert.equal(await page.locator('[data-act^="choose:"]').count(), 0);
  assert.deepEqual(errors, []);
  console.log(
    "Part guides, related items, placement, search, keyboard, puzzle limits and tablet checks passed",
  );
} finally {
  await browser.close();
}
