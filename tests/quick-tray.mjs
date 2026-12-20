import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import {
  tablet,
  largeTablet,
  tabletWide,
  largeTabletWide,
  desktop,
  chromebook,
} from "./viewports.mjs";
import { collections, groups, categoryParts } from "../src/part-search.ts";
import { part } from "../src/registry.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: tablet,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const q = (s) => page.locator(s).first();
  const button = (a) => q('[data-act="' + a + '"]:visible');
  const tap = (a) => button(a).tap();
  const board = q("#field canvas");
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const shot = async (name) => {
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + name + ".png" });
  };
  const swipe = () =>
    page.evaluate(() => {
      const tray = document.querySelector("#tray");
      const item = tray.children[2],
        r = item.getBoundingClientRect();
      for (const [type, x] of [
        ["pointerdown", 0],
        ["pointermove", -19],
        ["pointermove", -130],
        ["pointerup", -130],
      ])
        item.dispatchEvent(
          new PointerEvent(type, {
            bubbles: true,
            pointerType: "touch",
            pointerId: 37,
            clientX: r.left + 30 + x,
            clientY: r.top + 20,
          }),
        );
    });
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await tap("creative");
  for (const size of [
    tablet,
    largeTablet,
    tabletWide,
    largeTabletWide,
    chromebook,
    desktop,
  ]) {
    await page.setViewportSize(size);
    await page.waitForTimeout(125);
    const summary = await page.evaluate(() => {
      const r = document.querySelector("#tray").getBoundingClientRect();
      const full = [...document.querySelectorAll(".part")].filter(
        (el) => el.getBoundingClientRect().right <= r.right,
      );
      const clipped = [
        ...document.querySelectorAll(".part span,footer button:enabled"),
      ]
        .filter(
          (el) =>
            el.scrollWidth > el.clientWidth + 1 ||
            el.scrollHeight > el.clientHeight + 1,
        )
        .map((e) => [
          e.textContent,
          e.scrollHeight,
          e.clientHeight,
          e.scrollWidth,
          e.clientWidth,
          getComputedStyle(e).lineHeight,
        ]);
      return [full.length, clipped];
    });
    console.log(size.width, summary);
    assert.deepEqual(summary[1], []);
    assert(summary[0] >= 4);
  }
  await page.setViewportSize(tablet);
  await tap("browse");
  const input = q(".find input");
  const listed = () =>
    page
      .locator("[data-sample]")
      .evaluateAll((els) => els.map((e) => e.dataset.sample));
  assert.deepEqual(
    await page.locator("#group option").allTextContents(),
    groups,
  );
  assert.deepEqual(
    await page
      .locator("[data-filter]")
      .evaluateAll((els) => els.map((e) => e.dataset.filter)),
    groups,
  );
  for (const [name, keys] of Object.entries(collections)) {
    await input.fill(name);
    assert.deepEqual(await listed(), keys);
    assert.equal(
      await page.getAttribute('[data-filter="' + name + '"]', "data-count"),
      String(keys.length),
    );
  }
  await input.fill("battrey");
  await page.getByRole("button", { name: "Try Battery", exact: true }).tap();
  assert.equal((await listed())[0], "battery");
  await input.fill("Robotics");
  await input.press("Enter");
  assert.equal(await page.inputValue("#group"), "Robotics");
  assert.equal(await page.innerText(".armed"), "Place Program board");
  await tap("deselect");
  await page.selectOption("#group", "Water Works");
  await tap("browse");
  assert.equal(await input.inputValue(), "");
  assert.deepEqual(await listed(), collections["Water Works"]);
  await input.fill("air tank");
  await page.getByRole("button", { name: "Try Air Works", exact: true }).tap();
  assert.deepEqual(await listed(), ["airtank"]);
  await input.press("Enter");
  assert.equal(await page.inputValue("#group"), "Air Works");
  await tap("deselect");
  await page.selectOption("#group", "All");
  await tap("browse");
  await input.fill("wire");
  assert.match(await page.innerText(".findHelp"), /Power wire/);
  await page.tap("[data-filter=Machines]");
  await input.fill("pump");
  await page.getByRole("button", { name: /Search all/ }).tap();
  await page.tap(".detailsToggle");
  await q(".shelf.described .tile small").first().waitFor();
  await shot("drawer");
  await page.tap(".detailsToggle");
  await input.fill("water tank");
  await input.press("Enter");
  assert.equal(await page.innerText(".armed"), "Place Water tank");
  await tap("deselect");
  await page.selectOption("#group", "Water Works");
  await page.tap("[data-kind=pump]");
  await board.tap({ position: { x: 200, y: 300 } });
  await shot("pump");
  await tap("guide:pump");
  assert.equal(await page.locator("[data-place]").count(), 0);
  await page.tap("[data-dismiss]");
  await tap("partners");
  await shot("partners");
  await tap("partner:tank");
  await board.tap({ position: { x: 518, y: 480 } });
  await tap("suggestPair");
  await tap("join:0");
  assert.equal((await draft())[0].links[0].type, "tube");
  await tap("undo");
  assert(!(await draft())[0].links?.length);
  await page.selectOption("#group", "All");
  await page.locator("[data-kind=marble]").press("Enter");
  await page.locator("[data-kind=crate]").press("Enter");
  await tap("deselect");
  await board.tap();
  await tap("overlap");
  await tap("pickHere:2");
  await button("guide:marble").waitFor();
  await tap("multi");
  await page.keyboard.press("Shift+]");
  await swipe();
  assert(await button("pair").isVisible());
  await tap("deselect");
  await page.selectOption("#group", "Power");
  await page.locator("[data-kind=lamp]").press("Enter");
  await page.locator("[data-kind=battery]").press("Enter");
  await tap("connections");
  await tap("link:wire");
  await swipe();
  assert(await button("ends").isVisible());
  await tap("cancel");
  await page.selectOption("#group", "All");
  await page.tap("[data-kind=plank]");
  await tap("repeat");
  await tap("turnPreview");
  await board.tap({ position: { x: 220, y: 500 } });
  const tile = await q("[data-kind=crate]").boundingBox();
  await page.mouse.move(tile.x + 22, tile.y + 22);
  await page.mouse.down();
  await page.mouse.move(510, 370, { steps: 10 });
  await page.mouse.up();
  assert.equal((await draft()).at(-1).kind, "crate");
  assert.equal((await draft()).at(-1).a, 0);
  assert.equal(await page.locator(".armed").count(), 0);
  await tap("save");
  await tap("makePuzzle");
  await page.selectOption(".supplySearch select", "Factory Works");
  assert.deepEqual(
    await page
      .locator(".supplyRow:visible input")
      .evaluateAll((els) => els.map((e) => e.dataset.stock)),
    categoryParts("Factory Works"),
  );
  await page.fill(".supplySearch input", "nothinghere");
  await page.tap(".supplySummary button");
  assert.equal(await page.inputValue("[data-stock=plank]"), "3");
  await page.selectOption(".supplySearch select", "Effects");
  assert.equal(await q("[data-stock=plank]").isVisible(), false);
  await page.fill(".supplySearch input", "water tank");
  await page.tap('.supplyRow:has([data-stock=tank]) [data-amount="1"]');
  await page.tap(".supplySearch button");
  assert.equal(await page.locator(".supplyRow:visible").count(), 2);
  await shot("stock");
  await tap("savePuzzle");
  assert.equal(await page.locator("[data-kind]").count(), 2);
  assert(!(await button("next").isVisible()));
  await tap("home");
  await tap("saves");
  await tap("import");
  await page.fill(
    "#pasteCode",
    JSON.stringify({
      version: 1,
      title: "Spare parts",
      parts: [part("bell", 180, 260)],
      puzzle: {
        goal: "bell",
        stock: {
          bell: 1,
          crate: 1,
          brick: 1,
          plank: 1,
          beam: 1,
          tank: 1,
          pump: 1,
          drain: 1,
          battery: 1,
          lamp: 1,
          marble: 1,
        },
        par: 4,
        bonus: 10,
      },
    }),
  );
  await tap("receive");
  await tap("browse");
  assert.equal(
    await page
      .locator(
        '[data-filter="Air Works"],[data-filter=Recent],[data-filter=Favorites]',
      )
      .count(),
    0,
  );
  await page.tap('[data-filter="Water Works"]');
  assert.deepEqual(await listed(), ["pump", "tank", "drain"]);
  await page.tap("[data-filter=All]");
  await input.fill("motor");
  assert.equal(await page.locator(".tile").count(), 0);
  await input.fill("water tank");
  await input.press("Enter");
  await board.tap();
  assert(await q("[data-kind=tank]").isDisabled());
  await tap("browse");
  assert(await q("[data-sample=tank]").isDisabled());
  assert.deepEqual(errors, []);
  console.log(
    "Quick tray, related parts, overlap, gestures and puzzle stock passed",
  );
} finally {
  await browser.close();
}
