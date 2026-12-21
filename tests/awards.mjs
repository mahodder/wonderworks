import { challenges } from "../src/challenges.ts";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import {
  creativeScale,
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  desktop,
  chromebook,
} from "./viewports.mjs";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: desktop, hasTouch: true });
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  const click = (k) =>
    p
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const shot = async (name) => {
    if (process.argv[2]) {
      await p.waitForTimeout(320);
      await p.screenshot({ path: process.argv[2] + name + ".png" });
    }
  };
  await p.goto(pathToFileURL("WonderWorks.html").href);
  await click("puzzles");
  await shot("shelf");
  assert.equal(await p.locator(".prizeCard").count(), 110);
  await p.evaluate(() => document.fonts.ready);
  for (const viewport of [
    tablet,
    tabletWide,
    largeTablet,
    largeTabletWide,
    chromebook,
    desktop,
  ]) {
    await p.setViewportSize(viewport);
    await p.waitForTimeout(100);
    assert(
      await p
        .locator(".puzzlePages")
        .evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 &&
            [...el.querySelectorAll("button")].every((b) =>
              [
                b,
                ...b.querySelectorAll(
                  ".prizeCopy,.prizeCopy strong,.prizeCopy span",
                ),
              ].every(
                (el) =>
                  el.scrollWidth <= el.clientWidth + 1 &&
                  el.scrollHeight <= el.clientHeight + 1,
              ),
            ),
        ),
    );
    if (viewport === tablet) await shot("tablet");
  }
  await p.selectOption("#chapterJump", "50");
  assert(
    await p
      .locator('[data-act="level:50"]')
      .evaluate((b) => b === document.activeElement),
  );
  await click("level:50");
  await shot("goal");
  await click("help");
  assert.match(await p.innerText("dialog"), /either bonus star or both/);
  await click("clue");
  assert.match(await p.innerText("dialog"), /red filter/);
  await click("close");
  await p.tap("[data-kind=filter]");
  const box = await p.locator("#field canvas").boundingBox();
  await p.touchscreen.tap(
    box.x + box.width / 2 + 10 * creativeScale(box),
    box.y + box.height / 2,
  );
  await click("play");
  await p.waitForSelector(".award");
  await p.waitForTimeout(1350);
  await shot("win");
  assert.equal(await p.locator(".earned .lit").count(), 3);
  await click("level:51");
  assert.match(await p.innerText("#hint"), /Puzzle 52/);
  await click("home");
  await p.reload();
  await click("puzzles");
  assert.match(await p.innerText(".tally"), /1 \/ 110 solved/);
  await p.selectOption("#chapterJump", "50");
  await shot("progress");
  await click("close");
  await click("challenges");
  await shot("challenges");
  assert.equal(
    await p.locator(".challengeShelf .prizeCard").count(),
    challenges.length,
  );
  const sizes = [
    tablet,
    tabletWide,
    largeTablet,
    largeTabletWide,
    chromebook,
    desktop,
  ];
  for (const [id, challenge] of challenges.entries()) {
    await p.setViewportSize(sizes[id % sizes.length]);
    assert(
      await p
        .locator(".challengeShelf .prizeCard")
        .evaluateAll((cards) =>
          cards.every(
            (el) =>
              el.scrollWidth <= el.clientWidth + 1 &&
              el.scrollHeight <= el.clientHeight + 1,
          ),
        ),
    );
    assert(
      (await p.innerText('[data-act="challenge:' + id + '"]')).includes(
        challenge.goal,
      ),
    );
    await click("challenge:" + id);
    await click("help");
    const help = await p.innerText("dialog");
    assert(help.includes(challenge.scoring));
    assert(!help.includes(challenge.hint));
    await click("clue");
    assert((await p.innerText("dialog")).includes(challenge.hint));
    await click("close");
    await click("home");
    await click("challenges");
  }
  await p.setViewportSize(desktop);
  await click("challenge:4");
  await click("play");
  await p.waitForSelector("#score.record");
  await shot("record");
  await click("reset");
  await click("home");
  await click("challenges");
  assert.match(await p.locator('[data-act="challenge:4"]').innerText(), /Best/);
  await p.setViewportSize(tablet);
  await click("challenge:0");
  await p.selectOption("#group", "Build");
  const field = await p.locator("#field canvas").boundingBox();
  const scale = creativeScale(field);
  await p.tap("[data-kind=plank]");
  await p.touchscreen.tap(
    field.x + field.width / 2,
    field.y + field.height / 2 + 120 * scale,
  );
  await p.tap("[data-kind=beam]");
  await p.touchscreen.tap(
    field.x + field.width / 2,
    field.y + field.height / 2 + 70 * scale,
  );
  await click("play");
  await p.waitForFunction(() =>
    document
      .querySelector("#score")
      ?.textContent?.includes("Press Reset and unpin two blocks"),
  );
  assert(
    await p
      .locator("#score")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await click("reset");
  await click("home");
  await click("challenges");
  await click("challenge:0");
  await p.selectOption("#group", "Build");
  await p.tap("[data-kind=stone]");
  await p.touchscreen.tap(
    field.x + field.width / 2,
    field.y + field.height / 2 + 270 * scale,
  );
  await p.tap("[data-kind=brick]");
  await p.touchscreen.tap(
    field.x + field.width / 2,
    field.y + field.height / 2 + 220 * scale,
  );
  await click("play");
  await p.waitForFunction(() =>
    /Holding still… \d\.\d \/ 3\.0 s/.test(
      document.querySelector("#score")?.textContent ?? "",
    ),
  );
  await p.waitForSelector("#score.record");
  await click("play");
  const record = await p.innerText("#score");
  const height = record.match(/^(\d+) units/)?.[1];
  assert(height);
  const seek = p.locator("#seek");
  await seek.fill("180");
  await p.waitForFunction(() =>
    document.querySelector("#score")?.textContent?.includes("Holding still"),
  );
  assert((await p.innerText("#score")).endsWith(`Best ${height} units`));
  await seek.press("End");
  await p.waitForSelector("#score.record");
  assert.equal(await p.innerText("#score"), record);
  await click("reset");
  assert.deepEqual(errors, []);
  console.log(
    "Puzzle cards, navigation, targets, saved stars and challenge record passed",
  );
} finally {
  await browser.close();
}
