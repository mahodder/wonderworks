import {
  creativeScale,
  tablet,
  tabletWide,
  largeTablet,
} from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import {
  examples,
  miloExperiment,
  liftingExperiment,
} from "../src/machines-examples.ts";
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
  assert.deepEqual(ids.slice(0, 6), [31, 32, 25, 26, 27, 28]);
  assert.deepEqual(
    ids.slice(6),
    examples.map((_, i) => i).filter((i) => !ids.slice(0, 6).includes(i)),
  );
  const milo = page.getByRole("button", {
    name: "Milo’s wake-up call",
    exact: true,
  });
  assert.equal(await milo.getAttribute("data-act"), "example:25");
  assert.equal(
    await page.innerText("#experimentGoal25"),
    miloExperiment.question,
  );
  assert(await milo.locator("img").evaluate((img) => img.naturalWidth > 0));
  assert(!(await clue.isVisible()));
  await page.locator(".milo summary").first().press("Enter");
  assert(await clue.isVisible());
  for (const viewport of [tablet, largeTablet, tabletWide]) {
    await page.setViewportSize(viewport);
    await page.locator(".milo").scrollIntoViewIfNeeded();
    assert(
      await page
        .locator("dialog")
        .evaluate(
          (d) =>
            d.scrollWidth <= d.clientWidth + 1 &&
            d.querySelector(".milo").getBoundingClientRect().bottom <=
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
  await page.setViewportSize(tablet);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await click("help");
  assert(!(await clue.isVisible()));
  await page.locator(".experimentHint summary").tap();
  assert(await clue.isVisible());
  await click("close");
  assert.deepEqual(await draft(), original);

  // Build a windbreak on a portrait tablet, then check Reset and Undo separately.
  await click("browse");
  await page.fill("input[type=search]", "wall");
  await click("choose:wall");
  assert(!(await question.isVisible()));
  const box = await page.locator("canvas").boundingBox();
  const scale = creativeScale(box);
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
  assert.equal(await page.locator(".experimentHelp").count(), 0);
  assert.equal(await page.locator(".experimentHint").count(), 0);
  await click("close");
  await click("home");
  await click("examples");
  assert(!(await clue.isVisible()));
  await click("example:4");
  assert.equal((await draft()).title, "The wake-up call");
  assert(!(await question.isVisible()));
  await click("help");
  assert.match(await page.innerText(".experimentHelp"), /pressure plate/);
  await click("close");
  await click("home");
  await click("examples");
  const liftClue = page.getByText(liftingExperiment.hint, { exact: true });
  assert(!(await liftClue.isVisible()));
  await page.locator(".lifting summary").tap();
  assert(await liftClue.isVisible());
  await page.getByRole("button", { name: "Heavy lifting", exact: true }).tap();
  const lift = await draft();
  assert.deepEqual(lift, { ...examples[26], level: -1 });
  assert.equal(await question.innerText(), liftingExperiment.question);
  await click("help");
  assert(!(await liftClue.isVisible()));
  await page.locator(".experimentHint summary").tap();
  assert(await liftClue.isVisible());
  await click("close");
  await click("play");
  const hint = page.locator('[data-act="machineHint"]');
  const advice = page.locator("#machineAdvice");
  await hint.waitFor();
  assert(!(await advice.isVisible()));
  const board = await page.locator("canvas").boundingBox();
  await hint.tap();
  assert.match(await advice.innerText(), /smaller spool/);
  assert.deepEqual(await page.locator("canvas").boundingBox(), board);
  assert.deepEqual(await draft(), lift);
  await page.keyboard.press("Escape");
  assert(!(await advice.isVisible()) && (await hint.isVisible()));
  await click("play"); // Pause, open a hint, rewind to before the stall.
  await hint.press("Enter");
  assert(await advice.isVisible());
  await page.locator("#seek").press("Home");
  await hint.waitFor({ state: "hidden" });
  await click("more");
  await click("replay");
  await hint.waitFor();
  assert(!(await advice.isVisible()));
  await hint.tap();
  for (const viewport of [tabletWide, largeTablet, tablet]) {
    await page.setViewportSize(viewport);
    const rect = await advice.boundingBox();
    assert(
      rect.x >= 0 &&
        rect.y > 0 &&
        rect.x + rect.width <= viewport.width &&
        rect.y + rect.height <= viewport.height,
    );
  }
  await click("editSpool");
  assert.equal(await page.evaluate(() => document.activeElement.id), "spool");
  assert.equal(await page.inputValue("#spool"), "50");
  assert.deepEqual(await draft(), lift);
  const spool = page.locator("#spool");
  await spool.press("Home");
  for (let i = 0; i < 10; i++) await spool.press("ArrowRight");
  await click("apply");
  const solved = await draft();
  assert.equal(solved.parts[8].spool, 20);
  assert.equal(solved.parts[1].spool, 50);
  assert.deepEqual(solved.parts[7], lift.parts[7]);
  await page.selectOption("#speed", "4");
  await click("play");
  await page.waitForTimeout(2100);
  assert(!(await hint.isVisible()));
  await click("reset");
  assert.deepEqual(await draft(), solved);
  await click("undo");
  assert.deepEqual(await draft(), lift);
  await click("home");
  await click("creative");
  await click("resume");
  assert(!(await question.isVisible()));
  // The same overload is meaningful in a free build. A paused copy has
  // different indices and Reset would discard its work.
  await click("play");
  await hint.waitFor();
  await click("play");
  await click("more");
  await click("branch");
  assert(!(await hint.isVisible()));
  await click("play");
  await hint.tap();
  assert.match(await advice.innerText(), /smaller spool/);
  assert.equal(await page.locator('[data-act="editSpool"]').count(), 0);
  await click("reset");
  assert.deepEqual(await draft(), lift);
  await click("home");
  await click("examples");
  await page
    .getByRole("button", { name: "Quack & Roll Remix", exact: true })
    .tap();
  assert.deepEqual(await draft(), { ...examples[33], level: -1 });
  assert(!(await question.isVisible()));
  await click("help");
  assert.equal(await page.innerText(".experimentHelp h3"), examples[33].title);
  assert.match(await page.innerText(".experimentHelp"), /foam ball/);
  await click("close");
  await click("play");
  await page.waitForTimeout(2100);
  await click("reset");
  assert.deepEqual(await draft(), { ...examples[33], level: -1 });
  assert.deepEqual(errors, []);
  console.log(
    "Milo, Heavy lifting, Quack & Roll Remix, optional hints, replay, tablet edits, Undo and draft isolation passed",
  );
} finally {
  await browser.close();
}
