import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 768, height: 1024 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(8000);
  const act = (k) =>
      p
        .locator('[data-act="' + k + '"]:visible')
        .last()
        .tap(),
    tap = (x, y) => p.touchscreen.tap(x, y),
    add = async (k, x, y) => {
      await act("browse");
      await p.fill(".find input", k);
      await act("choose:" + k);
      await tap(x, y);
    },
    go = async () => p.goto(pathToFileURL("WonderWorks.html").href);
  await go();
  await act("creative");
  const draft = () =>
    p.evaluate(() =>
      JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts.at(-1),
    );
  const set = (id, val) => p.fill("#" + id, String(val)),
    get = (id) => p.inputValue("#" + id);
  const open = async (k) => {
      await add(k, 375, 335);
      await act("props");
    },
    adv = () => p.tap("#advanced summary");

  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await open("marble");
  const initial = await draft();
  await set("width", 92);
  await set("exact-bounce", 1);
  await act("path");
  await p.waitForSelector("img.layoutPreview[src]");
  await act("props");
  assert.equal(await get("width"), "92");
  assert.equal(await get("bounce"), "1");
  await act("layout");
  await act("close");
  assert.equal(await get("width"), "92");
  await p.tap("[data-demo=balance]");
  await p.waitForSelector("[data-demo=balance][aria-pressed=true]");
  await p.tap("[data-fold]");
  assert(!(await p.isVisible(".tryPart")));
  await p.tap("[data-fold]");
  await p.tap("[data-demo=machine]");
  await p.waitForFunction(() =>
    document.querySelector(".propTip").textContent.includes("draft"),
  );
  await p.tap("[data-demo=step]");
  assert.equal(await p.innerText("[data-demo=play]"), "Play");
  await set("width", "");
  await act("apply");
  assert.match(await p.innerText(".fieldError"), /Diameter.*12.*200/);
  assert.deepEqual(await draft(), initial);
  await p.keyboard.press("Escape");
  await p.getByText("Keep editing", { exact: true }).tap();
  await p.tap('[aria-label="Restore Diameter"]');
  assert.equal(await get("width"), String(initial.w));
  await p.tap("[data-cancel]");
  await act("props");
  await act("apply");
  await act("undo");
  assert.equal(await draft(), undefined);
  await open("winch");
  await set("minRope", 500);
  await set("maxRope", 80);
  await act("apply");
  await p.tap("[data-swap]");
  assert.equal(await get("minRope"), "80");
  assert.equal(await get("maxRope"), "500");
  await adv();
  for (const [width, height] of [
    [768, 1024],
    [820, 1180],
    [1024, 768],
    [1180, 820],
    [1366, 768],
    [1280, 800],
  ]) {
    await p.setViewportSize({ width, height });
    await p.locator("#angle").focus();
    await p.locator("#angle").scrollIntoViewIfNeeded();
    assert(
      await p.evaluate(() => {
        const rect = (s) => document.querySelector(s).getBoundingClientRect();
        const d = document.querySelector("dialog[open]");
        return (
          d.scrollWidth <= d.clientWidth + 1 &&
          rect(".tryPart").top >= rect(".propHead").bottom - 1 &&
          rect(".tryPart").bottom <= rect(".propFoot").top + 1 &&
          rect(".propFoot").bottom <= innerHeight
        );
      }),
      width + "×" + height,
    );
  }
  await act("apply");
  assert.equal((await draft()).maxRope, 500);
  await act("undo");
  assert.equal((await draft()).maxRope, undefined);
  await act("redo");
  assert.equal((await draft()).maxRope, 500);
  await add("pump", 870, 340);
  await act("props");
  await p.check("#autoFill");
  await set("exact-startAt", 95);
  assert.equal(await get("stopAt"), "100");
  assert.match(await p.innerText(".propMessage"), /5%/);
  await act("apply");
  assert.equal((await draft()).stopAt, 100);
  assert.deepEqual(errors, []);
  console.log(
    "Split preview, portrait collapse, draft navigation, validation, Undo and Redo passed",
  );
} finally {
  await b.close();
}
