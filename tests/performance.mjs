import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 800 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const parts = Array.from({ length: 150 }, (_, i) => ({
    kind: ["marble", "wood", "steel", "basket", "rubber"][i % 5],
    x: 50 + (i % 15) * 64,
    y: 30 + Math.floor(i / 15) * 46,
    w: 32,
    h: 32,
    a: 0,
    fixed: false,
  }));
  await page.click("[data-act=saves]");
  await page.click("[data-act=import]");
  await page.fill(
    "textarea",
    JSON.stringify({ version: 1, title: "150 balls", parts }),
  );
  await page.click("[data-act=receive]");
  await page.click("[data-act=play]");
  await page.waitForTimeout(500);
  const fps = await page.evaluate(
    () =>
      new Promise((resolve) => {
        let frames = 0;
        const start = performance.now();
        function next(now) {
          frames++;
          if (now - start > 3000) resolve((frames * 1000) / (now - start));
          else requestAnimationFrame(next);
        }
        requestAnimationFrame(next);
      }),
  );
  console.log(
    "Chrome headless · 150 balls · 1280 × 800 · " +
      fps.toFixed(1) +
      " animation callbacks per second",
  );
  await page.click("[data-act=reset]");
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
