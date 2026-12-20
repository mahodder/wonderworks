import { chromium } from "playwright";
import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
import {
  tablet,
  tabletWide,
  desktop,
  chromebook,
  creativeScale,
} from "./viewports.mjs";
import { encode } from "../src/share.ts";
import { part } from "../src/registry.ts";
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({ viewport: desktop, hasTouch: true }),
    errors = [];
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => {
    errors.push(e.message);
    console.log(e.message);
  });
  await p.goto(pathToFileURL("WonderWorks.html").href);
  const click = (k) =>
    p
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const movie = (k) => p.locator('[data-cine="' + k + '"]').tap();
  const stored = () => p.evaluate(() => localStorage.getItem("wonderworks.v1"));
  async function check(mode, view) {
    await p.setViewportSize(view);
    await click("play");
    await p.waitForTimeout(mode === "example" ? 2050 : 420);
    await click("play");
    const t = await p.inputValue("#seek"),
      saved = await stored();
    assert(+t > 0);
    await click("more");
    await click("watch");
    await p.waitForSelector("#cinema");
    assert(!(await p.locator("header").isVisible()));
    await movie("hide");
    await p.keyboard.press("Escape");
    assert(await p.locator(".movieBar").isVisible());
    if (mode === "example") {
      await movie("restart");
      await p.waitForTimeout(460);
      await movie("pause");
      await p.screenshot({ path: "/private/tmp/ww-cinema.png" });
      if (await p.locator('[data-cine="save"]').count()) {
        const dl = p.waitForEvent("download", { timeout: 12000 });
        await movie("save");
        await p.waitForTimeout(800);
        await movie("pause");
        const file = await dl;
        assert.equal(await file.failure(), null);
        if (process.argv[2]) await file.saveAs(process.argv[2]);
        const bytes = await readFile(await file.path());
        const media = await p.evaluate(
          async (src) => {
            const video = document.createElement("video");
            video.muted = true;
            video.src = src;
            await video.play();
            await new Promise((resolve, reject) => {
              video.onended = resolve;
              video.onerror = reject;
              setTimeout(() => reject(Error("Clip stalled")), 4500);
            });
            return [
              video.videoWidth,
              video.currentTime,
              video.webkitAudioDecodedByteCount,
            ];
          },
          "data:" +
            (file.suggestedFilename().endsWith(".mp4")
              ? "video/mp4"
              : "video/webm") +
            ";base64," +
            bytes.toString("base64"),
        );
        assert(
          media.every((x) => x > 0),
          "Clip must play both tracks",
        );
        console.log("Played movie with game sound", media);
      }
    }
    if (mode === "challenge")
      assert.equal(
        await p.getAttribute('[data-cine="track"]', "aria-pressed"),
        "false",
      );
    await movie("track");
    await movie("slow");
    await movie("exit");
    assert.equal(await p.inputValue("#seek"), t);
    assert.equal(await stored(), saved);
    await click("reset");
    await click("home");
    console.log(mode, "restored");
  }
  await click("creative");
  await p.tap("[data-kind=marble]");
  await p.touchscreen.tap(423, 220);
  await click("save");
  await click("store");
  await check("creative", desktop);
  for (const [s, k, name, view] of [
    ["saves", "load:0", "save", tablet],
    ["puzzles", "level:0", "puzzle", tabletWide],
    ["book", "discover:prism", "discovery", chromebook],
    ["examples", "example:29", "example", desktop],
    ["challenges", "challenge:0", "challenge", tablet],
  ]) {
    if (name === "challenge") await p.emulateMedia({ reducedMotion: "reduce" });
    await click(s);
    await click(k);
    await check(name, view);
  }
  await p.emulateMedia({ reducedMotion: "no-preference" });
  await click("saves");
  await click("import");
  await p.fill(
    "textarea",
    encode({
      title: "Ring it",
      level: -1,
      parts: [part("bell", 350, 320)],
      puzzle: { goal: "bell", stock: { marble: 1 }, par: 1, bonus: 10 },
    }),
  );
  await click("receive");
  await check("imported custom puzzle", desktop);
  await click("puzzles");
  await click("level:50");
  await p.tap("[data-kind=filter]");
  const box = await p.locator("#field canvas").boundingBox();
  await p.touchscreen.tap(
    box.x + box.width / 2 + 10 * creativeScale(box),
    box.y + box.height / 2,
  );
  await click("play");
  await p.waitForSelector(".award");
  const best = await stored();
  await click("watch");
  await movie("exit");
  assert(await p.locator(".award").isVisible());
  assert.equal(best, await stored());
  assert.deepEqual(errors, []);
  console.log("Win card and scores preserved");
} finally {
  await browser.close();
}
