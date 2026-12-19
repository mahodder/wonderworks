import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { tablet, tabletWide, desktop, chromebook } from "./viewports.mjs";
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
  assert.equal(await p.locator(".prizeCard").count(), 70);
  for (const viewport of [tablet, tabletWide, chromebook, desktop]) {
    await p.setViewportSize(viewport);
    await p.waitForTimeout(100);
    assert(
      await p
        .locator(".puzzlePages")
        .evaluate(
          (el) =>
            el.scrollWidth <= el.clientWidth + 1 &&
            [...el.querySelectorAll("button")].every(
              (b) => b.scrollWidth <= b.clientWidth + 1,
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
  await p.tap("[data-kind=filter]");
  const box = await p.locator("#field canvas").boundingBox();
  await p.touchscreen.tap(
    box.x +
      box.width / 2 +
      10 * Math.min((box.width * 0.86) / 1000, (box.height * 0.89) / 600),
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
  assert.match(await p.innerText(".tally"), /1 \/ 70 solved/);
  await p.selectOption("#chapterJump", "50");
  await shot("progress");
  await click("close");
  await click("challenges");
  await shot("challenges");
  await click("challenge:4");
  await click("play");
  await p.waitForSelector("#score.record");
  await shot("record");
  await click("reset");
  await click("home");
  await click("challenges");
  assert.match(await p.locator('[data-act="challenge:4"]').innerText(), /Best/);
  assert.deepEqual(errors, []);
  console.log(
    "Puzzle cards, navigation, targets, saved stars and challenge record passed",
  );
} finally {
  await browser.close();
}
