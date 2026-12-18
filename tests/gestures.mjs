import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  await click("creative");
  await page.click("[data-kind=crate]");
  const box = await page.locator("canvas").boundingBox();
  const x = box.x + box.width / 2,
    y = box.y + box.height / 2;
  await page.mouse.click(x, y);
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const initial = await draft();
  assert.equal(initial.length, 1);
  for (const reason of ["pointercancel", "blur", "second", "commit"]) {
    await page.evaluate(
      ({ x, y, reason }) => {
        const canvas = document.querySelector("canvas");
        const fire = (event, dx = 0, pointerId = 31) =>
          canvas.dispatchEvent(
            new PointerEvent(event, {
              pointerId,
              pointerType: "touch",
              clientX: x + dx,
              clientY: y,
              bubbles: true,
            }),
          );
        fire("pointerdown");
        fire("pointermove", 35);
        fire("pointermove", 65);
        if (reason === "blur") window.dispatchEvent(new Event("blur"));
        if (reason === "second") {
          fire("pointerdown", 90, 32);
          fire("pointerup", 90, 32);
        }
        fire(reason === "pointercancel" ? "pointercancel" : "pointerup", 65);
      },
      { x, y, reason },
    );
    if (reason !== "commit") assert.deepEqual(await draft(), initial);
  }
  assert((await draft())[0].x > initial[0].x);
  await click("undo");
  assert.deepEqual(await draft(), initial);
  await click("undo");
  assert.deepEqual(await draft(), []);
  assert.deepEqual(errors, []);
  console.log(
    "Pointer cancellation, blur, second touch and single undo passed",
  );
} finally {
  await browser.close();
}
