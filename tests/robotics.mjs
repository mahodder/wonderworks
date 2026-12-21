import {
  creativeScale,
  tablet,
  tabletWide,
  largeTablet,
} from "./viewports.mjs";
import { collections } from "../src/part-search.ts";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    hasTouch: true,
    viewport: { width: 1140, height: 770 },
  });
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e.message);
  });
  p.setDefaultTimeout(8000);
  const click = (k) =>
    p
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const snap = async (name) => {
    if (process.argv[2]) {
      await p.waitForTimeout(150);
      await p.screenshot({ path: process.argv[2] + name + ".png" });
    }
    if (await p.locator("dialog[open]").count())
      assert(
        await p
          .locator("dialog[open]")
          .last()
          .evaluate((d) => d.scrollWidth <= d.clientWidth + 1),
        name,
      );
  };
  const state = () =>
    p.evaluate(() => JSON.parse(localStorage.getItem("wonderworks.v1")).draft);
  const tap = async (x, y) => {
    const rect = await p.locator("#field canvas").boundingBox();
    const z = creativeScale(rect);
    await p.touchscreen.tap(
      rect.x + rect.width / 2 + (x - 500) * z,
      rect.y + rect.height / 2 + (y - 300) * z,
    );
  };
  await p.goto(pathToFileURL("WonderWorks.html").href);
  await click("examples");
  await snap("examples");
  await click("example:31");
  const original = await state();
  assert.equal(original.parts[0].kind, "controller");
  await snap("start");
  await click("play");
  const monitor = p.locator("#programMonitor button");
  await monitor.waitFor();
  assert.match(await monitor.innerText(), /Go/);
  await snap("run");
  await p.waitForFunction(() =>
    document.querySelector("#programMonitor").textContent.includes("Wait"),
  );
  await snap("wait");
  await monitor.tap();
  await snap("steps");
  await p.selectOption("[data-length='1']", "3");
  await click("close");
  assert.deepEqual(await state(), original);
  await monitor.tap();
  await p.selectOption("[data-length='1']", "3");
  await p.click("#applyProgram");
  await monitor.waitFor();
  assert.match(await monitor.innerText(), /Go/);
  const changed = await state();
  assert.equal(changed.parts[0].program.steps[1].until, 3);
  await click("reset");
  await click("undo");
  assert.deepEqual(await state(), original);
  await click("redo");
  await click("save");
  await click("share");
  const code = await p.inputValue("textarea");
  await click("close");
  await click("home");
  await click("saves");
  await click("import");
  await p.fill("#pasteCode", code);
  await click("receive");
  assert.deepEqual((await state()).parts[0].program, changed.parts[0].program);
  await p.setViewportSize(tablet);
  await tap(500, 134);
  await click("program:0");
  await snap("tablet");
  await p.click("#addStep");
  await p.click("#addStep");
  await p.click("#addStep");
  await p.click("#addStep");
  assert(await p.locator("#addStep").isDisabled());
  await p.locator("[data-remove='7']").tap();
  await p.locator(".fineSteps summary").tap();
  await p.fill('[data-precise="1"]', "35");
  assert(await p.locator("#applyProgram").isDisabled());
  await p.fill('[data-precise="1"]', "1.7");
  await p.locator('[data-up="1"]').tap();
  assert.equal(await p.inputValue('[data-length="0"]'), "1.7");
  await snap("fine");
  await p.setViewportSize(tabletWide);
  await p.locator('[data-precise="6"]').focus();
  assert(
    await p.evaluate(
      () =>
        document.activeElement.getBoundingClientRect().bottom <=
        document.querySelector(".programActions").getBoundingClientRect().top,
    ),
  );
  await snap("landscape");
  await p.click("#starterSteps");
  await p.uncheck("#loop");
  await p.click("#applyProgram");
  const reset = await state();
  assert.equal(reset.parts[0].program.loop, false);
  assert.equal(reset.parts[0].program.steps.length, 4);
  await p.setViewportSize(largeTablet);
  await click("play");
  await p.selectOption("#speed", "4");
  await p.waitForFunction(() =>
    document.querySelector("#programMonitor").textContent.includes("finished"),
  );
  await snap("end");
  await click("reset");
  await click("home");
  await click("examples");
  await click("example:32");
  await click("play");
  await click("machineHint");
  assert.match(await p.innerText("#machineAdvice"), /Tap this button/);
  await click("machineHint");
  await tap(180, 300);
  await p.waitForFunction(() =>
    document.querySelector("#programMonitor").textContent.includes("Go"),
  );
  await snap("band");
  await monitor.tap();
  await p.locator("#addStep").tap();
  await p.locator("#addStep").tap();
  await p.locator("#applyProgram").tap();
  assert.deepEqual(
    (await state()).parts[0].program.steps.slice(4).map((s) => s.action),
    ["wait", "go"],
  );
  await tap(180, 300);
  await p.waitForFunction(() =>
    document.querySelector("#programMonitor").textContent.includes("6/6 · Go"),
  );
  await click("reset");
  await click("home");
  await click("creative");
  await click("new");
  await click("browse");
  await p.fill('input[type="search"]', "robotics");
  assert.deepEqual(
    await p
      .locator(".tile [data-sample]")
      .evaluateAll((buttons) =>
        buttons.map((button) => button.dataset.sample).sort(),
      ),
    [...collections.Robotics].sort(),
  );
  await click("choose:controller");
  await p.locator("#field canvas").tap();
  await click("play");
  await click("machineHint");
  assert.match(await p.innerText("#machineAdvice"), /wire/);
  assert.deepEqual(errors, []);
  console.log(
    "Patrol, live step edit, cancel, undo, sharing, tablet controls, one-shot, button and hints passed",
  );
} finally {
  await b.close();
}
