// Node 24. Measure solver ticks independently of browser frame scheduling.
import { Run } from "../src/physics.ts";
import { part } from "../src/registry.ts";
import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";

function report(name, samples) {
  samples.sort((a, b) => a - b);
  const quantile = (q) => samples[Math.ceil(samples.length * q) - 1].toFixed(2);
  console.log(
    name,
    samples.length,
    "samples · median",
    quantile(0.5),
    "ms · p95",
    quantile(0.95),
    "ms",
  );
}
const row = (kind, x, n) =>
  Array.from({ length: n }, (_, i) => part(kind, x, 50 + i * 50, 0, 32, 24));
const sensors = Array.from({ length: 120 }, (_, i) =>
  part("sensor", 50 + (i % 12) * 80, 50 + Math.floor(i / 12) * 52, 0, 32, 16),
);
const anchors = row("plank", 100, 10);
anchors.forEach(
  (p, i) => (p.links = [{ type: "chain", to: i + anchors.length }]),
);
const scenes = {
  sensors: [...sensors, ...row("marble", 340, 10), ...row("marble", 660, 10)],
  chains: [...anchors, ...row("plank", 490, 10)],
  lasers: [
    ...row("laser", 120, 10),
    ...row("splitter", 400, 10),
    ...row("receiver", 850, 10),
    part("crate", 500, 300),
  ],
};
console.log(process.platform, process.arch, process.version);
for (const [name, parts] of Object.entries(scenes)) {
  const run = new Run(parts);
  for (let i = 0; i < 60; i++) run.step();
  const ticks = [];
  for (let i = 0; i < 360; i++) {
    const start = performance.now();
    run.step();
    ticks.push(performance.now() - start);
  }
  report(name + " tick", ticks);
}
if (process.argv.includes("--ticks-only")) process.exit(0);
const browser = await chromium.launch({ channel: "chrome" });
try {
  console.log("Headless Chrome", browser.version(), "1280 × 800");
  for (const [name, parts] of Object.entries(scenes)) {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 800 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(pathToFileURL("WonderWorks.html").href);
    for (const action of ["saves", "import"])
      await page.click("[data-act=" + action + "]");
    await page.fill(
      "textarea",
      JSON.stringify({ version: 1, title: name, parts }),
    );
    await page.click("[data-act=receive]");
    await page.click("[data-act=play]");
    await page.waitForTimeout(500);
    report(
      name + " frame interval",
      await page.evaluate(
        () =>
          new Promise((resolve) => {
            const times = [];
            const start = performance.now();
            let last;
            function frame(now) {
              if (last !== undefined) times.push(now - last);
              last = now;
              if (now - start >= 3000) resolve(times);
              else requestAnimationFrame(frame);
            }
            requestAnimationFrame(frame);
          }),
      ),
    );
    await page.click("[data-act=reset]");
    if (name === "lasers") {
      const rect = await page.locator("canvas").boundingBox();
      const x = rect.x + rect.width / 2,
        y = rect.y + rect.height / 2;
      await page.mouse.move(x, y);
      const down = await page.evaluate(
        ({ x, y }) => {
          const canvas = document.querySelector("canvas");
          const timings = [];
          for (let i = 0; i < 60; i++) {
            const init = {
              pointerId: 51,
              pointerType: "mouse",
              buttons: 1,
              bubbles: true,
              clientX: x,
              clientY: y,
            };
            const event = new PointerEvent("pointerdown", init);
            const start = performance.now();
            canvas.dispatchEvent(event);
            timings.push(performance.now() - start);
            canvas.dispatchEvent(
              new PointerEvent("pointerup", { ...init, buttons: 0 }),
            );
          }
          return timings;
        },
        { x, y },
      );
      report("laser pointer down dispatch", down);
      await page.mouse.down();
      const delays = await page.evaluate(
        () =>
          new Promise((resolve) => {
            const canvas = document.querySelector("canvas");
            const delays = [];
            const rect = canvas.getBoundingClientRect();
            // Synthetic moves use the active mouse pointer. Measure dispatch to the next animation callback.
            function move() {
              const start = performance.now();
              canvas.dispatchEvent(
                new PointerEvent("pointermove", {
                  pointerId: 1,
                  pointerType: "mouse",
                  buttons: 1,
                  bubbles: true,
                  clientX: rect.x + rect.width / 2 + 10 + delays.length,
                  clientY: rect.y + rect.height / 2,
                }),
              );
              requestAnimationFrame(() => {
                delays.push(performance.now() - start);
                if (delays.length === 90) resolve(delays);
                else move();
              });
            }
            requestAnimationFrame(move);
          }),
      );
      await page.mouse.up();
      const moved = await page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts.at(-1)
            .x,
      );
      assert(moved > 500, "crate must move during the laser editing sample");
      report("laser drag to next callback", delays);
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
