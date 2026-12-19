import { tablet, tabletWide } from "./viewports.mjs";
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
  page.setDefaultTimeout(6000);
  await page.addInitScript(() => {
    const original = AudioContext.prototype.createDynamicsCompressor;
    AudioContext.prototype.createDynamicsCompressor = function () {
      const master = original.call(this),
        meter = this.createAnalyser();
      meter.fftSize = 4096;
      master.connect(meter);
      const splitter = this.createChannelSplitter(2),
        highPass = this.createBiquadFilter(),
        small = this.createAnalyser();
      highPass.type = "highpass";
      highPass.frequency.value = 320;
      master.connect(highPass).connect(small);
      master.connect(splitter);
      const stereo = [0, 1].map((i) => {
        const a = this.createAnalyser();
        splitter.connect(a, i);
        return a;
      });
      window.balance = () => {
        const peak = (a) => {
          const samples = new Float32Array(a.fftSize);
          a.getFloatTimeDomainData(samples);
          return Math.max(...samples.map(Math.abs));
        };
        return [peak(stereo[0]) - peak(stereo[1]), peak(small)];
      };
      window.peak = () => {
        const samples = new Float32Array(4096);
        meter.getFloatTimeDomainData(samples);
        return Math.max(...samples.map(Math.abs));
      };
      return master;
    };
  });
  await page.goto(pathToFileURL("WonderWorks.html").href);
  const parts = [
    ["skate", 260, 98, 420, 102],
    ["car", 750, 98, 320, 160],
    ["train", 254, 306, 325, 201],
    ["cart", 750, 306, 276, 199],
    ["robot", 150, 506, 115, 145],
    ["toy", 365, 506, 135, 137],
    ["keys", 730, 506, 400, 127],
  ].map(([kind, x, y, w, h]) => ({ kind, x, y, w, h, a: 0, fixed: true }));
  const click = (k) => page.click('[data-act="' + k + '"]:visible');
  await click("saves");
  await click("import");
  await page.fill(
    "textarea",
    JSON.stringify({ version: 1, title: "Toy shelf", parts }),
  );
  await click("receive");
  await page.waitForTimeout(2300);
  await page.screenshot({ path: "/private/tmp/ww6board.png" });
  await click("play");
  await page.waitForTimeout(400);
  await click("reset");
  await click("home");
  await click("examples");
  await click("example:10");
  await click("play");
  await page.waitForFunction(
    () => window.balance()[0] > 0.001 && window.balance()[1] > 0.002,
  );
  await page.waitForFunction(() => window.balance()[0] < -0.001);
  await page.screenshot({ path: "/private/tmp/ww6rally.png" });
  await page.waitForTimeout(2100);
  await click("reset");
  await click("config");
  await page.setViewportSize(tabletWide);
  await page.click(".soundBench summary");
  await page.locator(".soundBench").scrollIntoViewIfNeeded();
  await page.screenshot({ path: "/private/tmp/ww6bench.png" });
  assert(
    await page.evaluate(() => {
      const d = document.querySelector("dialog");
      return d.scrollWidth <= d.clientWidth;
    }),
  );
  assert.equal(
    await page.locator(".soundBench [data-act^='listen:']").count(),
    24,
  );
  for (const key of ["cat", "mouse", "duck", "robot", "gear", "winch"]) {
    await click("listen:" + key);
    await page.waitForFunction(() => window.peak() > 0.005);
    await page.waitForFunction(() => window.peak() < 0.0001);
  }
  await click("listen:bell");
  await page.waitForFunction(() => window.peak() > 0.01);
  console.log("Bell peak", await page.evaluate(() => window.peak()));
  const volume = async (id, value) =>
    page.locator("#" + id).evaluate((input, v) => {
      input.value = v;
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }, value);
  await volume("volume", 0);
  await page.waitForTimeout(350);
  assert(await page.evaluate(() => window.peak() < 0.0001));
  for (const id of ["interfaceVolume", "music", "ambience"]) {
    await volume(id, 0.7);
    await page.waitForFunction(() => window.peak() > 0.002);
    console.log(id, await page.evaluate(() => window.peak()));
    await volume(id, 0);
    await page.waitForTimeout(400);
    assert(await page.evaluate(() => window.peak() < 0.0001));
  }
  await page.setViewportSize(tablet);
  assert(
    await page.evaluate(
      () =>
        document.querySelector("dialog").scrollWidth <=
        document.querySelector("dialog").clientWidth,
    ),
  );
  await volume("ambience", 0.7);
  for (let i = 0; i < 10; i++) {
    await page.selectOption("#environment", { index: i });
    await page.waitForTimeout(350);
    await page.waitForFunction(() => window.peak() > 0.001);
  }
  await volume("ambience", 0);
  await page.waitForTimeout(400);
  assert(await page.evaluate(() => window.peak() < 0.0001));
  // A muted v1 player starts silent and restores the previous effects level
  // on both channels until they explicitly choose an independent UI volume.
  await page.evaluate(() =>
    localStorage.setItem(
      "wonderworks.v1",
      JSON.stringify({
        version: 1,
        volume: 0,
        unmute: [0.35, 0.4, 0.2],
        stars: [3],
      }),
    ),
  );
  await page.reload();
  await click("config");
  assert.equal(await page.inputValue("#interfaceVolume"), "0");
  await click("close");
  await click("mute");
  await click("config");
  assert.equal(await page.inputValue("#interfaceVolume"), "0.35");
  await volume("interfaceVolume", 0.15);
  await click("close");
  await click("mute");
  await click("mute");
  await page.reload();
  const profile = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("wonderworks.v1")),
  );
  assert.deepEqual(
    [
      profile.volume,
      profile.music,
      profile.ambience,
      profile.interfaceVolume,
      profile.stars[0],
    ],
    [0.35, 0.4, 0.2, 0.15, 3],
  );
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
