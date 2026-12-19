import { tablet } from "./viewports.mjs";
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
  const frame = (await draft()).frame;
  console.log("frame", frame);
  const canvas = page.locator("canvas");
  const rect = await canvas.boundingBox();
  assert(Math.abs(frame - (rect.width * 0.86) / (rect.height * 0.89)) < 0.001);
  const checkRails = async (label) => {
    await shot(label);
    const box = await canvas.boundingBox(),
      wood = await page.locator("#scenery").boundingBox();
    const width = wood.width * 0.86,
      height = wood.height * 0.89;
    assert(Math.abs(width / height - frame) < 0.002);
    assert(width >= box.width * 0.858 && width < box.width);
    assert(height <= box.height * 0.891);
    assert.equal((await draft()).frame, frame);
  };
  await checkRails("editor");
  for (const fraction of [0.075, 0.925]) {
    await page.click("[data-kind=marble]");
    await page.mouse.click(
      rect.x + rect.width * fraction,
      rect.y + rect.height / 2,
    );
  }
  const edges = (await draft()).parts;
  assert.equal(edges.length, 2);
  assert(edges[0].x < 23 && edges[1].x > 977);
  await click("collapse");
  await checkRails("collapsed");
  await click("collapse");
  await click("undo");
  await click("undo");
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
  await click("step");
  assert(!(await page.locator("#seek").count()));
  await click("timeline");
  assert.equal(+(await page.inputValue("#seek")), +tick + 1);
  await click("reset");
  await click("home");
  await click("examples");
  await click("example:13");
  assert.equal((await draft()).frame, undefined);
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
  await click("timeline");
  assert(await page.locator("#seek").isVisible());
  assert.deepEqual(errors, []);
  console.log("Placement, frame, undo, timeline, step and tablet passed");
} finally {
  await browser.close();
}
