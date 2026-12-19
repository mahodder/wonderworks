import { chromium } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { part } from "../src/registry.ts";
import { wired } from "../src/machines-examples.ts";
import { encode } from "../src/share.ts";
import {
  desktop,
  tablet,
  tabletWide,
  chromebook,
  creativeScale,
} from "./viewports.mjs";
const b = await chromium.launch({ channel: "chrome" });
try {
  const page = await b.newPage({ viewport: desktop, hasTouch: true });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(8000);
  const click = (k) =>
    page
      .locator('[data-act="' + k + '"]:visible')
      .last()
      .tap();
  const position = async (x, y) => {
    const r = await page.locator("#field canvas").boundingBox(),
      z = creativeScale(r);
    return [
      r.x + r.width / 2 + (x - 500) * z,
      r.y + r.height / 2 + (y - 300) * z,
    ];
  };
  const tap = async (x, y) => page.touchscreen.tap(...(await position(x, y)));
  const shot = async (name) => {
    if (process.argv[2])
      await page.screenshot({ path: process.argv[2] + name + ".png" });
  };
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  await page.context().setOffline(true);
  await page.goto(pathToFileURL("WonderWorks.html").href);
  // Solve the two opening control puzzles through their real stock and links.
  const place = async (kind, x, y) => {
    await page.locator('[data-kind="' + kind + '"]:visible').tap();
    await tap(x, y);
  };
  const connect = async (x, y) => {
    await click("connections");
    await click("link:wire");
    await tap(x, y);
  };
  await click("puzzles");
  await click("level:7");
  await place("plate", 340, 410);
  await connect(735, 180);
  await place("battery", 760, 390);
  await connect(735, 180);
  await click("play");
  await page.getByText("It works!").waitFor();
  await click("puzzles");
  await click("level:8");
  await place("and", 465, 240);
  await connect(800, 300);
  await place("timer", 170, 380);
  await connect(465, 240);
  await place("battery", 170, 100);
  await connect(465, 240);
  await tap(170, 100);
  await connect(800, 300);
  await click("play");
  await page.getByText("It works!").waitFor();
  await click("close");
  await click("home");
  await click("examples");
  await click("example:34");
  await click("play");
  await page.waitForTimeout(800);
  await shot("drain");
  await page.waitForSelector('[data-act="machineHint"]:visible', {
    timeout: 16000,
  });
  await click("machineHint");
  assert.match(await page.innerText("#machineAdvice"), /recharge/);
  await shot("empty");
  await click("machineHint");
  await page.mouse.move(...(await position(790, 160)));
  await page.mouse.down();
  await page.waitForTimeout(1150);
  await shot("refill");
  assert(!(await page.locator('[data-act="machineHint"]').isVisible()));
  await page.mouse.up();
  await click("reset");
  await click("home");
  await click("saves");
  await click("import");
  const parts = [
    wired(part("battery", 160, 430), 2),
    wired(part("switch", 235, 180), 2),
    part("lamp", 770, 160),
    wired(part("button", 755, 425), 2),
  ];
  await page.fill(
    "textarea",
    encode({ title: "Switch test", level: -1, parts }),
  );
  await click("receive");
  await page.setViewportSize(tablet);
  const before = await draft();
  await click("play");
  await click("machineHint");
  assert.match(await page.innerText("#machineAdvice"), /direct wire/);
  await click("reset");
  await tap(235, 180);
  await click("connections");
  await page.waitForTimeout(350);
  assert.match(
    await page.innerText("dialog[open]"),
    /Toggle → Button → Light bulb/,
  );
  await shot("series");
  await click("series:1");
  const after = await draft();
  assert.deepEqual(after[0].links, [{ type: "wire", to: 1 }]);
  assert.deepEqual(after[1].links, [{ type: "wire", to: 3 }]);
  assert.deepEqual(after[3].links, [{ type: "wire", to: 2 }]);
  await click("undo");
  assert.deepEqual(await draft(), before);
  await click("redo");
  assert.deepEqual(await draft(), after);
  await page.setViewportSize(tabletWide);
  await tap(160, 430);
  await click("props");
  await page.click("#advanced summary");
  await page.locator("#delay").fill("7");
  await page.locator("#initialCharge").fill("65");
  await page.locator("#currentLimit").fill("2.5");
  await shot("capacity");
  await click("apply");
  assert.equal((await draft())[0].delay, 7);
  assert.equal((await draft())[0].initialCharge, 65);
  assert.equal((await draft())[0].currentLimit, 2.5);
  await page.setViewportSize(chromebook);
  await click("save");
  await click("store");
  await page.reload();
  await click("saves");
  await click("load:0");
  assert.equal((await draft())[0].delay, 7);
  await click("play");
  await tap(235, 180);
  await page.mouse.move(...(await position(755, 425)));
  await page.mouse.down();
  await page.waitForTimeout(400);
  await shot("on");
  await page.mouse.up();
  await click("reset");
  await click("home");
  await click("challenges");
  await click("challenge:0");
  for (const [kind, x, y] of [
    ["battery", 170, 280],
    ["switch", 480, 280],
    ["lamp", 790, 280],
  ]) {
    await click("browse");
    await click("choose:" + kind);
    await tap(x, y);
  }
  for (const [from, to] of [
    [170, 480],
    [480, 790],
  ]) {
    await tap(from, 280);
    await click("connections");
    await click("link:wire");
    await tap(to, 280);
  }
  await click("play");
  await tap(480, 280);
  await page.waitForTimeout(1350);
  assert(!(await page.locator('[data-act="machineHint"]').isVisible()));
  await click("reset");
  await click("home");
  await click("saves");
  await click("import");
  await page.fill(
    "textarea",
    encode({
      title: "Switch puzzle",
      level: -1,
      parts: after,
      puzzle: { goal: "lamp", par: 1, bonus: 10, stock: { battery: 1 } },
    }),
  );
  await click("receive");
  await click("play");
  await tap(235, 180);
  await page.waitForTimeout(300);
  assert(!(await page.locator(".award").isVisible()));
  await tap(755, 425);
  await page.locator(".award").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Under pressure, Two keys, Solar recharge, series wiring, battery settings, challenge and imported puzzle passed",
  );
} finally {
  await b.close();
}
