import assert from "node:assert/strict";
import {
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  desktop,
  chromebook,
} from "./viewports.mjs";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import { part } from "../src/registry.ts";
import { encode } from "../src/share.ts";
import { creativeScale } from "./viewports.mjs";
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({
    viewport: { width: 1280, height: 800 },
    hasTouch: true,
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(15000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const act = (k) =>
      p
        .locator('[data-act="' + k + '"]:visible')
        .last()
        .click(),
    read = () =>
      p.evaluate(
        () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
      );
  await p.goto(pathToFileURL("WonderWorks.html").href);
  await act("saves");
  await act("import");
  await p.fill(
    "#pasteCode",
    encode({
      title: "Ramp workshop",
      level: -1,
      parts: [
        part("plank", 300, 300),
        part("crate", 560, 300),
        part("tank", 780, 320),
        part("marble", 410, 122),
        part("plank", 540, 11),
      ],
    }),
  );
  await act("receive");
  const box = () => p.locator("#field canvas").boundingBox();
  const adj = (key) => p.tap('[data-adjust="' + key + '"]'),
    plank = async () => (await read())[0],
    set = () => p.tap("form.adjustRow button.mint");
  const tap = async (x, y) => {
    const r = await box(),
      z = creativeScale(r);
    await p.touchscreen.tap(
      r.x + r.width / 2 + (x - 500) * z,
      r.y + r.height / 2 + (y - 300) * z,
    );
  };
  await tap(300, 300);
  await act("adjust");
  for (const size of [
    tablet,
    tabletWide,
    largeTablet,
    largeTabletWide,
    chromebook,
    desktop,
  ]) {
    await p.setViewportSize(size);
    for (const mode of ["turn", "size", "move"]) {
      await adj(mode);
      assert(
        await p.locator("#tools.adjusting").evaluate((root) => {
          const box = root.getBoundingClientRect();
          return (
            box.left >= 0 &&
            box.right <= innerWidth &&
            box.top >= 0 &&
            box.bottom <= innerHeight &&
            Array.from(root.querySelectorAll("input,button,select")).every(
              (el) => {
                const r = el.getBoundingClientRect();
                return (
                  r.height >= 44 &&
                  r.width >= 44 &&
                  r.left >= box.left &&
                  r.right <= box.right
                );
              },
            )
          );
        }),
        size.width + " " + mode,
      );
    }
  }
  await adj("east");
  assert.equal((await plank()).x, 301);
  await adj("step");
  await adj("north");
  assert.equal((await plank()).y, 290);
  await p.selectOption("[data-option=axis]", "x");
  assert(await p.isDisabled("[data-adjust=south]"));
  const r = await box(),
    z = creativeScale(r);
  await p.mouse.move(r.x + r.width / 2 - 199 * z, r.y + r.height / 2 - 10 * z);
  await p.mouse.down();
  await p.mouse.move(r.x + r.width / 2 - 155 * z, r.y + r.height / 2 + 70 * z, {
    steps: 7,
  });
  await p.mouse.up();
  assert.equal((await plank()).y, 290);
  assert((await plank()).x > 320);
  await p.selectOption("[data-option=axis]", "free");
  await p.fill("[data-value=x]", "300");
  await p.fill("[data-value=y]", "300");
  await set();
  const before = await plank();
  assert.equal(before.x, 300);
  assert.equal(before.y, 300);
  await adj("size");
  await p.mouse.move(r.x + r.width / 2 - 200 * z, r.y + r.height / 2 + 36);
  await p.mouse.down();
  await p.mouse.move(r.x + r.width / 2 - 200 * z, r.y + r.height / 2 + 46, {
    steps: 5,
  });
  await p.mouse.up();
  assert((await plank()).h > 22);
  assert.equal((await plank()).w, 190);
  await p.selectOption("[data-option=anchor]", "left");
  await p.fill("[data-value=w]", "240");
  await p.fill("[data-value=h]", "32");
  await set();
  assert.equal((await plank()).x, 325);
  assert.equal((await plank()).h, 32);
  await adj("lock");
  await p.fill("[data-value=h]", "40");
  await set();
  assert.equal((await plank()).w, 300);
  await adj("turn");
  await adj("turn15");
  assert.equal((await plank()).a, 15);
  await adj("turn-1");
  assert.equal((await plank()).a, 14);
  await adj("level");
  assert(Math.abs((await plank()).x - 355) < 1e-6);
  await adj("move");
  const key = await p.locator("[data-adjust=east]").boundingBox(),
    prior = await plank();
  await p.mouse.move(key.x + 20, key.y + 20);
  await p.mouse.down();
  await p.waitForTimeout(680);
  await p.mouse.up();
  assert((await plank()).x > prior.x + 10);
  await act("undo");
  assert.deepEqual(await plank(), prior);
  await tap(410, 122);
  await act("adjust");
  await adj("size");
  assert.equal(await p.locator("[data-value=h]").count(), 0);
  await adj("longer");
  const ball = (await read())[3];
  assert.equal(ball.w, ball.h);
  await p.keyboard.press("Escape");
  assert.equal(await p.locator("#tools.adjusting").count(), 0);
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
