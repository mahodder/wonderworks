import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { part } from "../src/registry.ts";
import { encode } from "../src/share.ts";
import {
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  chromebook,
  desktop,
  creativeScale,
} from "./viewports.mjs";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: desktop,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(10000);
  const act = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .click();
  const read = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  const canvas = page.locator("#field canvas");
  const shot = async (name) => {
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + name + ".png" });
  };
  const frame = () =>
    page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
  const start = async (parts) => {
    await act("saves");
    await act("import");
    await page.fill(
      "#pasteCode",
      encode({ title: "Reach and resize", level: -1, parts }),
    );
    await act("receive");
    await frame();
  };
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await start([
    part("plank", 300, 300),
    part("tank", 780, 320),
    part("crate", 560, 300),
    part("plank", 540, 11),
  ]);
  const original = await read();
  let rect, z;
  function at(x, y) {
    return [
      rect.x + rect.width / 2 + (x - 500) * z,
      rect.y + rect.height / 2 + (y - 300) * z,
    ];
  }
  const fit = async (viewport) => {
    await page.setViewportSize(viewport);
    await frame();
    rect = await canvas.boundingBox();
    z = creativeScale(rect);
  };
  await fit(desktop);
  await page.mouse.click(...at(540, 11));
  for (const viewport of [
    desktop,
    chromebook,
    tabletWide,
    largeTabletWide,
    tablet,
    largeTablet,
  ]) {
    await fit(viewport);
    const [x, y] = at(540, 11);
    const cy =
      y - 11 * z - 32 < rect.y + 24 ? y + 11 * z + 32 : y - 11 * z - 32;
    assert(
      await page.evaluate(
        ([x, y]) => document.elementFromPoint(x, y)?.tagName === "CANVAS",
        [x, cy],
      ),
    );
    await page.mouse.move(x, cy);
    await page.mouse.down();
    await page.mouse.move(x + 12, cy);
    await page.mouse.up();
    const rotated = (await read())[3];
    assert(
      Math.abs(rotated.a) >= 5 && Math.abs(rotated.a) <= 25,
      JSON.stringify(rotated),
    );
    await act("undo");
    assert.deepEqual(await read(), original);
    await page.mouse.click(x, y);
    await frame();
  }
  await fit(tabletWide);
  await shot("wall");
  const [mx, my] = at(300, 300);
  const [end] = at(395, 300);
  const x = end + 22;
  await page.mouse.click(mx, my);
  await frame();
  await page.mouse.move(x, my);
  await page.mouse.down();
  await page.mouse.move(x, my + 80);
  await page.mouse.up();
  assert.deepEqual(await read(), original);
  await page.mouse.move(x, my);
  await page.mouse.down();
  await page.mouse.move(x + 40, my);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  assert.deepEqual(await read(), original);
  assert(await page.isEnabled("[data-act=redo]"));
  const touch = (type, dx = 0) =>
    canvas.evaluate(
      (el, [type, x, y]) =>
        el.dispatchEvent(
          new PointerEvent(type, {
            pointerId: 51,
            pointerType: "touch",
            clientX: x,
            clientY: y,
            bubbles: true,
          }),
        ),
      [type, x + dx, my],
    );
  await touch("pointerdown");
  await touch("pointermove", 50);
  await frame();
  assert(await page.isVisible("#cancelDrag"));
  await shot("touch");
  await page.tap("#cancelDrag");
  await touch("pointerup", 50);
  assert.deepEqual(await read(), original);
  assert(!(await page.isVisible("#cancelDrag")));
  await touch("pointerdown");
  await touch("pointermove", 20);
  await touch("pointermove", 50);
  await touch("pointerup", 50);
  assert.equal((await read())[0].w, 190 + Math.round(100 / z));
  await act("undo");
  assert.deepEqual(await read(), original);
  await page.mouse.click(...at(780, 320));
  await act("multi");
  await page.mouse.click(...at(560, 300));
  await act("layout");
  await page.click("[data-tool=turn]");
  await page.fill("#percent", "40");
  assert.match(await page.innerText("#fit"), /50%/);
  assert(await page.isDisabled("[data-act=applyLayout]"));
  await page.fill("#percent", "50");
  await act("applyLayout");
  assert.equal((await read())[1].h, 77);
  await act("home");
  await start([100, 900].map((x) => ({ ...part("crate", x, 300), group: 1 })));
  await page.mouse.click(...at(100, 300));
  for (let i = 0; i < 6; i++) await page.keyboard.press("r");
  const [a, b] = await read();
  assert.equal(a.a, 30);
  assert(Math.abs(Math.hypot(b.x - a.x, b.y - a.y) - 800) < 1e-6);
  await act("undo");
  assert.equal((await read())[0].a, 15);
  assert.deepEqual(errors, []);
  console.log(
    "Six layouts, reversed rotation, sideways resize, Escape, touch cancel, Redo, portable scaling and rigid groups passed",
  );
} finally {
  await browser.close();
}
