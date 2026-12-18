import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import { examples, miloExperiment } from "../src/machines-examples.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
    hasTouch: true,
  });
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft,
    );
  const question = page.locator("#hint");
  const clue = page.getByText(miloExperiment.hint, { exact: true });
  await click("examples");
  const ids = await page
    .locator('dialog [data-act^="example:"]')
    .evaluateAll((buttons) =>
      buttons.map((b) => Number(b.dataset.act.split(":")[1])),
    );
  assert.equal(ids[0], 25);
  assert.deepEqual(
    ids.slice(1),
    examples.map((_, i) => i).filter((i) => i !== 25),
  );
  const milo = page.getByRole("button", {
    name: "Milo’s wake-up call",
    exact: true,
  });
  assert.equal(await milo.getAttribute("data-act"), "example:25");
  assert.equal(
    await page.innerText("#experimentGoal"),
    miloExperiment.question,
  );
  assert(await milo.locator("img").evaluate((img) => img.naturalWidth > 0));
  assert(!(await clue.isVisible()));
  await page.locator("summary").press("Enter");
  assert(await clue.isVisible());
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
  ]) {
    await page.setViewportSize({ width, height });
    assert(
      await page
        .locator("dialog")
        .evaluate(
          (d) =>
            d.scrollWidth <= d.clientWidth + 1 &&
            d.querySelector(".experiment").getBoundingClientRect().bottom <=
              d.getBoundingClientRect().bottom,
        ),
    );
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await milo.press("Enter");
  const original = await draft();
  assert.deepEqual(original, { ...examples[25], level: -1 });
  assert.equal(await question.innerText(), miloExperiment.question);
  await click("play");
  assert(!(await question.isVisible()));
  await page.waitForTimeout(1050);
  if (process.argv[2]) await page.screenshot({ path: process.argv[2] });
  await page.waitForTimeout(1250);
  await click("reset");
  assert.equal(await question.innerText(), miloExperiment.question);
  await page.setViewportSize({ width: 320, height: 568 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click("help");
  assert(!(await clue.isVisible()));
  await page.locator(".experimentHint summary").tap();
  assert(await clue.isVisible());
  await click("close");
  assert.deepEqual(await draft(), original);

  // Build a windbreak on a narrow board, then check Reset and Undo separately.
  await click("browse");
  await page.fill("input[type=search]", "wall");
  await click("choose:wall");
  assert(!(await question.isVisible()));
  const box = await page.locator("canvas").boundingBox();
  const scale = Math.min((box.width * 0.86) / 1000, (box.height * 0.89) / 600);
  await page.touchscreen.tap(
    box.x + box.width / 2 + 215 * scale,
    box.y + box.height / 2,
  );
  const changed = await draft();
  assert.equal(changed.parts.at(-1).kind, "wall");
  await click("play");
  await click("reset");
  assert.deepEqual(await draft(), changed);
  await click("undo");
  assert.deepEqual(await draft(), original);
  await click("home");
  await click("creative");
  await click("resume");
  assert(!(await question.isVisible()), "A draft stays a free build");
  await click("help");
  assert.equal(await page.locator(".experimentHint").count(), 0);
  await click("close");
  await click("home");
  await click("examples");
  assert(!(await clue.isVisible()));
  await click("example:4");
  assert.equal((await draft()).title, "The wake-up call");
  assert(!(await question.isVisible()));
  assert.deepEqual(errors, []);
  console.log(
    "Milo feature, optional hints, original IDs, phone edits and draft isolation passed",
  );
} finally {
  await browser.close();
}
