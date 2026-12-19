import { chromium } from "playwright";
import { preview } from "vite";
import fs from "node:fs";
import {
  desktop,
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  chromebook,
} from "./viewports.mjs";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const builtAssets = fs.readdirSync("dist/assets");
const webpAssets = builtAssets.filter((f) => f.endsWith(".webp"));
const cssAsset = builtAssets.find((f) => f.endsWith(".css"));
assert.equal(webpAssets.length, 10, "Web build must keep 10 separate 4K WebPs");
assert.ok(
  cssAsset && fs.statSync("dist/assets/" + cssAsset).size < 1_000_000,
  "Web stylesheet must not base64-inline 4K workshop scenes",
);
const server = await preview({
  preview: { host: "127.0.0.1", port: 4203, strictPort: true },
});
const b = await chromium.launch({ channel: "chrome" });
try {
  for (const url of [
    pathToFileURL("WonderWorks.html").href,
    "http://127.0.0.1:4203/",
  ]) {
    const standalone = url.startsWith("file:");
    const p = await b.newPage({ viewport: desktop, hasTouch: true });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(6500);
    await p.goto(url);
    if (!standalone) {
      await p.evaluate(async () => {
        await navigator.serviceWorker.ready;
      });
      await p.waitForFunction(
        () => navigator.serviceWorker.controller !== null,
      );
      const cachedWebps = await p.evaluate(async () => {
        const names = await caches.keys();
        const cache = await caches.open(names[0]);
        const keys = await cache.keys();
        return keys.filter((r) => r.url.endsWith(".webp")).length;
      });
      assert.equal(
        cachedWebps,
        10,
        "Service worker must precache all 10 WebPs",
      );
      await p.context().setOffline(true);
      await p.reload();
    }
    const click = (k) =>
      p
        .locator('[data-act="' + k + '"]:visible')
        .first()
        .click();
    await p.waitForSelector("#menu .mechanism");
    for (const viewport of [
      tablet,
      tabletWide,
      largeTablet,
      largeTabletWide,
      chromebook,
      desktop,
    ]) {
      await p.setViewportSize(viewport);
      await p.waitForFunction(
        () =>
          document.querySelector(".mechanism")?.width ===
          Math.round(innerWidth * Math.min(devicePixelRatio, 1.5)),
      );
      const gear = () =>
        p.locator("#menu h1 svg").evaluate((node) => node.style.transform);
      const previous = await gear();
      await p.waitForFunction(
        (old) => document.querySelector("#menu h1 svg").style.transform !== old,
        previous,
      );
      const menuIssues = await p.evaluate(() =>
        [...document.querySelectorAll("#menu .choice")].flatMap((b) => {
          const after = getComputedStyle(b, "::after");
          return b.scrollWidth > b.clientWidth || after.width !== after.height
            ? [b.textContent + ":" + after.width + "x" + after.height]
            : [];
        }),
      );
      assert.deepEqual(menuIssues, []);
    }
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.waitForSelector(".mechanism", { state: "detached" });
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.waitForSelector(".mechanism");
    await click("examples");
    await click("example:5");
    const backgrounds = new Set();
    for (let i = 0; i < 10; i++) {
      await click("config");
      await p.selectOption("#environment", { index: i });
      await click("close");
      await click("play");
      await p.waitForFunction(
        (i) => document.querySelector("#scenery").dataset.scene === String(i),
        i,
      );
      const image = await p.evaluate(async () => {
        const im = new Image();
        im.src = getComputedStyle(
          document.querySelector("#scenery"),
        ).backgroundImage.slice(5, -2);
        await im.decode();
        return {
          width: im.naturalWidth,
          height: im.naturalHeight,
          src: im.src,
        };
      });
      assert.equal(image.width, 3840);
      assert.equal(image.height, 2160);
      assert.ok(
        standalone
          ? image.src.startsWith("data:image/webp;base64,")
          : /^http:\/\/127\.0\.0\.1:4203\/assets\/.+\.webp$/.test(image.src),
        "Unexpected background URL in " + url + ": " + image.src.slice(0, 60),
      );
      assert.ok(
        !backgrounds.has(image.src),
        "Workshops must have distinct backgrounds",
      );
      backgrounds.add(image.src);
      await p.waitForTimeout(150);
      await click("play");
      await p.waitForSelector("#seek");
      const pixels = () =>
        p.locator("#field canvas").evaluate((canvas) => canvas.toDataURL());
      const frozen = await pixels();
      await p.waitForTimeout(100);
      assert.ok(frozen === (await pixels()), "Paused workshop moved");
      await click("reset");
    }
    assert.deepEqual(errors, []);
    console.log(url, "10 environments decoded and played");
    await p.close();
  }
} finally {
  await b.close();
  server.httpServer.close();
}
