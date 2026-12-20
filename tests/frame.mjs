import { checkFit, tablet, tabletWide, chromebook } from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 1010 },
  });
  const errors = [];
  page.on("pageerror", (e) => {
    console.log(e.message);
    errors.push(e.message);
  });
  page.setDefaultTimeout(20000);
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const btn = (k) => page.locator('[data-act="' + k + '"]:visible').last();
  const click = (k) => btn(k).click();
  const shot = async (name) => {
    await page.waitForTimeout(220);
    await page.screenshot({ path: "/private/tmp/fit-" + name + ".png" });
  };
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft,
    );
  await click("creative");
  const first = (await draft()).frame;
  await page.setViewportSize(tablet);
  await page.waitForFunction(
    () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.frame < 1,
  );
  await page.setViewportSize({ width: 1280, height: 1010 });
  await page.waitForFunction(
    (expected) =>
      JSON.parse(localStorage.getItem("wonderworks.v1")).draft.frame ===
      expected,
    first,
  );
  const frame = (await draft()).frame;
  console.log("frame", frame);
  const canvas = page.locator("canvas");
  const rect = await canvas.boundingBox();
  assert(
    Math.abs(
      frame - (rect.width * (3226 / 3840)) / (rect.height * (2000 / 2160)),
    ) < 0.001,
  );
  const checkRails = async (label) => {
    await shot(label);
    const box = await canvas.boundingBox(),
      wood = await page.locator("#scenery").boundingBox();
    const width = wood.width * (3226 / 3840),
      height = wood.height * (2000 / 2160);
    assert(Math.abs(width / height - frame) < 0.002);
    assert(width >= box.width * 0.838 && width < box.width);
    assert(height <= box.height * 0.927);
    assert.equal((await draft()).frame, frame);
  };
  await checkRails("editor");
  const clearSurface = await canvas.evaluate((board) => {
    const { width, height } = board;
    const { data } = board
      .getContext("2d")
      .getImageData(width / 2 - 32, height / 2 - 32, 64, 64);
    return data.some((value, i) => i % 4 === 3 && value === 0);
  });
  assert(clearSurface, "The empty board should show the untinted scenery");
  for (const fraction of [0.081, 0.919]) {
    await page.click("[data-kind=marble]");
    await page.mouse.click(
      rect.x + rect.width * fraction,
      rect.y + rect.height / 2,
    );
  }
  const edges = (await draft()).parts;
  assert.equal(edges.length, 2);
  assert(edges[0].x < 23 && edges[1].x > 977);
  const checkSaved = async (expected, ratio) => {
    await checkFit(page, ratio);
    assert.deepEqual(await draft(), expected);
  };
  const placed = await draft();
  for (const viewport of [
    tablet,
    tabletWide,
    chromebook,
    { width: 1280, height: 1010 },
  ]) {
    await page.setViewportSize(viewport);
    await checkSaved(placed, frame);
  }
  await click("collapse");
  await checkRails("collapsed");
  await click("collapse");
  await click("undo");
  await click("undo");
  const undone = await draft();
  await page.setViewportSize(tablet);
  await checkSaved(undone, frame);
  await click("redo");
  assert.deepEqual((await draft()).parts, edges.slice(0, 1));
  await click("undo");
  await page.setViewportSize({ width: 1280, height: 1010 });
  await checkSaved(undone, frame);
  await page.click("[data-kind=marble]");
  await page.mouse.click(380, 147);
  assert((await draft()).parts[0].y < 70);
  await click("play");
  await page.waitForTimeout(1700);
  await checkRails("running");
  await click("play");
  const tick = await page.inputValue("#seek");
  await click("timeline");
  assert.equal(await page.locator("#tools").innerHTML(), "");
  await shot("paused");
  await click("more");
  await click("step");
  assert(!(await page.locator("#seek").count()));
  await click("more");
  await click("timeline");
  assert.equal(+(await page.inputValue("#seek")), +tick + 1);
  await click("reset");
  await click("home");
  await click("examples");
  await click("example:13");
  assert.equal((await draft()).frame, undefined);
  const legacy = await draft();
  await checkSaved(legacy, 1000 / 600);
  await click("home");
  await page.setViewportSize(tablet);
  await click("creative");
  await click("resume");
  await checkSaved(legacy, 1000 / 600);
  await page.setViewportSize({ width: 1280, height: 1010 });
  await checkSaved(legacy, 1000 / 600);
  await click("config");
  await click("fitFrame");
  assert.equal((await draft()).frame, frame);
  await click("undo");
  assert.equal((await draft()).frame, undefined);
  await click("redo");
  assert.equal((await draft()).frame, frame);
  await click("home");
  await page.setViewportSize(tablet);
  await click("creative");
  await click("new");
  await click("play");
  await click("play");
  await shot("small");
  await click("timeline");
  await shot("hidden");
  await click("more");
  await click("timeline");
  assert(await page.locator("#seek").isVisible());
  await click("reset");
  await click("home");
  for (const [menu, entry] of [
    ["puzzles", "level:0"],
    ["puzzles", "level:69"],
    ["challenges", "challenge:0"],
    ["book", "discover:prism"],
  ]) {
    await click(menu);
    await click(entry);
    for (const viewport of [tablet, tabletWide, chromebook]) {
      await page.setViewportSize(viewport);
      await checkFit(page, 1000 / 600);
    }
    await click("play");
    await checkFit(page, 1000 / 600);
    await click("play");
    await page.setViewportSize(tablet);
    await checkFit(page, 1000 / 600);
    await click("reset");
    await checkFit(page, 1000 / 600);
    await click("home");
    console.log(entry, "fits in edit, play, pause and reset");
  }
  assert.deepEqual(errors, []);
  console.log("Placement, frame, undo, timeline, step and tablet passed");
} finally {
  await browser.close();
}
