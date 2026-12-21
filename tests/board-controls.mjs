import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { part } from "../src/registry.ts";
import { encode } from "../src/share.ts";
import { levels } from "../src/levels.ts";
import {
  tablet,
  tabletWide,
  largeTablet,
  largeTabletWide,
  chromebook,
  desktop,
} from "./viewports.mjs";

const browser = await chromium.launch({ channel: "chrome" });
const errors = [];
try {
  const page = await browser.newPage({
    viewport: tablet,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(6000);
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (k) => page.locator('[data-act="' + k + '"]:visible').last();
  const tap = (k) => button(k).tap();
  const read = () =>
    page.evaluate(() => JSON.parse(localStorage.getItem("wonderworks.v1")));
  const bounds = async (k) => {
    const box = await button(k).boundingBox();
    assert(box && box.height >= 44 && box.width >= 44, k);
    return box;
  };
  const fits = async () => {
    const problems = await page.evaluate(() => {
      const header = document.querySelector("header"),
        tools = document.querySelector("#tools");
      const bad = [];
      for (const e of [
        header,
        tools,
        ...document.querySelectorAll(
          "header button, .boardPanel, #tools button, #toast",
        ),
      ]) {
        if (!e.offsetHeight) continue;
        const r = e.getBoundingClientRect();
        if (
          r.x < 0 ||
          r.y < 0 ||
          r.right > innerWidth + 1 ||
          r.bottom > innerHeight + 1 ||
          e.scrollWidth > e.clientWidth + 1 ||
          // The open disclosure extends below its parent header.
          (e !== header && e.scrollHeight > e.clientHeight + 2)
        )
          bad.push(e.dataset.act || e.id || e.tagName);
      }
      const notice = document.querySelector("#toast");
      if (
        notice.offsetHeight &&
        notice.getBoundingClientRect().bottom >
          header.getBoundingClientRect().bottom
      )
        bad.push("tip over board");
      return bad;
    });
    assert.deepEqual(problems, []);
  };
  const tryMachine = async (puzzle = false, restricted = false) => {
    const before = await read();
    assert.equal(await button("arrangeBoard").count(), puzzle ? 0 : 1);
    assert.equal(await button("multi").count(), puzzle ? 0 : 1);
    if (!puzzle) {
      await tap("browse");
      await page.tap('[data-filter="Water Works"]');
      assert.equal(await page.locator("[data-sample]").count(), 21);
      await tap("info:pump");
      assert.match(await page.innerText(".guideHead"), /Water Works/);
      assert.equal(
        await page.locator("[data-preview-kit]").count(),
        restricted ? 0 : 1,
      );
      await page.tap(".partGuide [data-step]");
      await page.tap("[data-dismiss]");
      await tap("close");
      await tap("browse");
      assert.equal(
        await page.getAttribute(".filters .on", "data-filter"),
        await page.inputValue("#group"),
      );
      await tap("close");
      await tap("arrangeBoard");
      await page.waitForSelector(".layoutStage img[src]");
      await tap("close");
    }
    await tap("adjust");
    await page.tap("[data-adjust=turn]");
    await page.tap("[data-adjust=done]");
    assert.deepEqual(await read(), before);
    await tap("props");
    assert.equal(await button("layout").count(), puzzle ? 0 : 1);
    await page.fill("#width", "68");
    await page.tap("[data-demo=machine]");
    await page.tap("[data-demo=step]");
    await page.tap("[data-cancel]");
    assert.deepEqual(await read(), before);
    await tap("rotate");
    assert(await button("undo").isEnabled());
    await tap("undo");
    assert.deepEqual((await read()).draft, before.draft);
  };
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await tap("creative");
  await tap("help");
  assert.match(await page.innerText("dialog"), /Try ringing a bell/);
  const topics = page.locator(".workshopTopic");
  assert.equal(await page.locator(".workshopTopic[open]").count(), 0);
  await topics
    .filter({ hasText: "Connect parts" })
    .first()
    .locator("summary")
    .tap();
  assert.match(await page.innerText(".workshopTopic[open]"), /Power wire/);
  await tap("close");
  await tap("kits");
  assert.match(await page.innerText("dialog"), /Select multiple/);
  await tap("close");
  await tap("home");
  await tap("examples");
  await tap("example:71");
  const draft = (await read()).draft;
  await page.keyboard.press("]");
  for (const k of ["props", "connections", "copy"])
    assert((await button(k).innerText()).length > 0);
  await fits();
  await tryMachine();
  for (const size of [
    tablet,
    tabletWide,
    largeTablet,
    largeTabletWide,
    chromebook,
    desktop,
  ]) {
    await page.setViewportSize(size);
    await tap("help");
    assert.doesNotMatch(await page.innerText("dialog"), /Try ringing a bell/);
    await topics.evaluateAll((rows) =>
      rows.forEach((row) => (row.open = true)),
    );
    assert(
      await page
        .locator("dialog")
        .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    );
    await tap("close");
    const play = await bounds("play");
    await tap("play");
    assert.equal(await button("play").innerText(), "Pause");
    const reset = await bounds("reset");
    const stable = async () => {
      assert.deepEqual(await bounds("reset"), reset);
      assert.deepEqual(await bounds("play"), play);
      assert.equal(await button("reset").innerText(), "Reset");
      assert(
        play.x - reset.x - reset.width < 12 && play.x > reset.x + reset.width,
      );
      await fits();
    };
    await stable();
    assert(await page.locator("header #toast").isVisible());
    assert(!(await button("replay").count()));
    await tap("more");
    await stable();
    assert(await button("watch").isVisible());
    await page.keyboard.press("Escape");
    assert(!(await button("watch").count()));
    const board = await page.locator("#field canvas").boundingBox();
    await tap("play");
    assert.equal(await button("play").innerText(), "Resume");
    assert.equal(await page.innerText(".pauseBadge"), "Paused");
    await stable();
    const back = await bounds("backstep"),
      forward = await bounds("step");
    const bar = await page.locator("#seek").boundingBox();
    assert(back.x < bar.x && forward.x > bar.x + bar.width);
    if (size.height > size.width) {
      const wood = await page.locator("#scenery").boundingBox();
      assert(bar.y > wood.y + wood.height);
    }
    const tick = +(await page.inputValue("#seek"));
    await tap("step");
    assert.equal(+(await page.inputValue("#seek")), tick + 1);
    await tap("backstep");
    await page.waitForFunction(
      (t) => +document.querySelector("#seek").value === t,
      tick,
    );
    if (size === chromebook) {
      await button("step").press("Enter");
      await page.keyboard.press("Enter");
      assert.equal(+(await page.inputValue("#seek")), tick + 2);
      await page.locator("#seek").press("ArrowLeft");
      await page.waitForFunction(
        (t) => +document.querySelector("#seek").value === t,
        tick + 1,
      );
      await page.keyboard.press("ArrowLeft");
      await page.waitForFunction(
        (t) => +document.querySelector("#seek").value === t,
        tick,
      );
    }
    await tap("timeline");
    await stable();
    await tap("more");
    await stable();
    assert(await button("branch").count());
    await tap("timeline");
    await stable();
    assert.deepEqual(await page.locator("#field canvas").boundingBox(), board);
    await tap("play");
    await stable();
    await tap("reset");
    assert.deepEqual(await bounds("play"), play);
    assert.deepEqual((await read()).draft, draft);
    console.log(
      size.width,
      size.height,
      "fixed Play and Reset",
      play.x,
      reset.x,
    );
  }
  // A running copy resets to the edited copy. Only Restore original exits it.
  await tap("play");
  await tap("play");
  await tap("more");
  await tap("branch");
  await tap("browse");
  await page.tap('[data-filter="Water Works"]');
  await tap("info:pump");
  assert.equal(await page.locator("[data-preview-kit]").count(), 0);
  await page.tap("[data-dismiss]");
  await tap("close");
  await page.locator("[data-kind=marble]").press("Enter");
  await tap("play");
  await tap("reset");
  assert.equal(await button("reset").innerText(), "Restore original");
  assert(await button("undo").isEnabled());
  await tap("reset");
  assert(!(await button("reset").count()));
  assert.deepEqual((await read()).draft, draft);
  await tap("home");
  await page.setViewportSize(tablet);
  const checkPuzzle = async (goal, stock) => {
    const tile = page.locator('[data-kind="' + stock + '"]');
    const original = await tile.innerText();
    await tile.press("Enter");
    const placed = await tile.innerText();
    assert.notEqual(original, placed);
    await tap("guide:" + stock);
    assert.equal(
      await page
        .locator("[data-preview-kit],[data-place],[data-partner]")
        .count(),
      0,
    );
    await page.tap(".partGuide [data-step]");
    await page.tap("[data-dismiss]");
    await tryMachine(true);
    assert.equal(await tile.innerText(), placed);
    await tap("play");
    await tap("goal");
    assert((await page.innerText("#goalPanel")).includes(goal));
    await fits();
    await page.keyboard.press("Escape");
    assert(await button("reset").count());
    await tap("play");
    await tap("more");
    assert(!(await button("branch").count()));
    await tap("goal");
    assert(!(await button("replay").count()));
    assert((await page.innerText("#goalPanel")).includes(goal));
    await tap("reset");
    assert.equal(await tile.innerText(), placed);
    await tap("retry");
    await tap("close");
    assert.equal(await tile.innerText(), placed);
    await tap("retry");
    await tap("startOver");
    assert.equal(await tile.innerText(), original);
    assert(!(await button("undo").isEnabled()));
    await tap("home");
  };
  await tap("puzzles");
  await tap("level:10");
  await checkPuzzle(levels[10].goal, "pump");
  const project = {
    title: "Try your own doorbell",
    parts: [part("bell", 120, 430)],
    level: -1,
    puzzle: { goal: "bell", stock: { crate: 2 }, par: 1, bonus: 4 },
  };
  await tap("saves");
  await tap("import");
  await page.fill("#pasteCode", encode(project));
  await tap("receive");
  await checkPuzzle("Ring every bell", "crate");
  for (const [menu, item, canCopy] of [
    ["challenges", "challenge:0", false],
    ["book", "discover:signal", true],
  ]) {
    await tap(menu);
    await tap(item);
    const goal = await page.innerText("#hint");
    await page.locator("[data-kind=crate]").press("Enter");
    await tryMachine(false, true);
    await tap("undo");
    await tap("play");
    await tap("play");
    await tap("goal");
    assert(goal.includes(await page.innerText("#goalPanel")));
    await fits();
    await tap("more");
    assert.equal(!!(await button("branch").count()), canCopy);
    await tap("reset");
    await tap("home");
  }
  await tap("creative");
  if (await button("new").count()) await tap("new");
  await page.locator("[data-kind=crate]").press("Enter");
  await tap("save");
  await tap("store");
  await tap("home");
  await tap("saves");
  await tap("load:0");
  await page.keyboard.press("]");
  await tryMachine();
  await tap("play");
  await tap("play");
  assert(!(await button("goal").count()));
  await tap("more");
  assert(await button("branch").count());
  await tap("reset");
  assert.equal((await read()).draft.parts[0].kind, "crate");
  assert.deepEqual(errors, []);
  console.log(
    "Editor goals, menus, stock, paused copies, saved and shared machines passed",
  );
} finally {
  await browser.close();
}
