import {
  creativeScale,
  tablet,
  largeTablet,
  largeTabletWide,
  chromebook,
  desktop,
} from "./viewports.mjs";
import { chromium } from "playwright";
import { preview } from "vite";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4198, strictPort: true },
});
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: desktop,
  });
  page.setDefaultTimeout(3500);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("requestfailed", (r) =>
    console.log(r.url().slice(0, 90), r.failure()),
  );
  const click = (act) =>
    page
      .locator('[data-act="' + act + '"]:visible')
      .first()
      .click();
  const shot = async (name) => {
    await page.waitForTimeout(250);
    await page.screenshot({ path: "/private/tmp/ww" + name + ".png" });
  };
  await page.goto(pathToFileURL("WonderWorks.html").href);
  await shot("menu");
  await click("creative");
  await click("browse");
  await shot("shelf");
  await page.click("[data-filter=Action]");
  assert.equal(await page.locator(".tile").count(), 14);
  await shot("action");
  await page.fill("input[type=search]", "revolver");
  assert.equal(await page.locator(".tile").count(), 1);
  await page.click("[data-filter=All]");
  await page.fill("input[type=search]", "domino");
  await page.click("[data-fav=domino]");
  await click("choose:domino");
  await click("repeat");
  await page.mouse.click(470, 420);
  await page.mouse.click(565, 420);
  await click("deselect");
  await click("browse");
  await page.click("[data-filter=Favorites]");
  assert.equal(await page.locator(".tile").count(), 1);
  await click("close");
  await click("undo");
  await click("undo");
  await page.selectOption("#group", "All");
  await page.locator("[data-kind=marble]").click();
  await page.mouse.click(500, 300);
  await shot("game");
  const draft = () =>
    page.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts,
    );
  assert.equal((await draft()).length, 1);
  await page.locator("[data-kind=plank]").scrollIntoViewIfNeeded();
  const plank = await page.locator("[data-kind=plank]").boundingBox();
  await page.mouse.move(plank.x + 30, plank.y + 30);
  await page.mouse.down();
  await page.mouse.move(540, 430, { steps: 8 });
  await page.mouse.up();
  assert.equal((await draft())[1].kind, "plank");
  await click("rotate");
  const original = await draft();
  assert.equal(original[1].a, 15);
  await click("copy");
  await click("undo");
  await click("redo");
  await click("play");
  await click("more");
  await click("trails");
  await shot("flight");
  await click("play");
  await click("more");
  await click("branch");
  await click("save");
  await click("share");
  const snapshot = JSON.parse(
    Buffer.from(
      (await page.locator("textarea").inputValue()).slice(4),
      "base64",
    ).toString(),
  );
  assert(snapshot.parts[0].motion);
  await click("close");
  await click("reset");
  assert(!(await draft())[0].motion);
  await click("play");
  await click("play");
  await click("step");
  await click("reset");
  assert.equal((await draft()).length, 3);
  await click("save");
  await click("store");
  await page.reload();
  await click("saves");
  await click("load:0");
  await click("home");
  await click("examples");
  await click("example:0");
  await shot("ex");
  await click("home");
  await click("examples");
  await click("example:7");
  await shot("breakout");
  await click("play");
  await page.waitForTimeout(2200);
  await shot("released");
  await click("reset");

  await click("home");
  await click("challenges");
  await click("challenge:2");
  await click("play");
  await click("reset");
  await click("home");
  await click("creative");
  await click("new");
  await page.selectOption("#group", "Power");
  const put = async (k, x, y) => {
    await page.locator('[data-kind="' + k + '"]').click();
    await page.mouse.click(x, y);
  };
  await put("lamp", 840, 335);
  await put("battery", 400, 335);
  await click("connections");
  await click("link:wire");
  await click("ends");
  await click("end:0");
  assert.equal((await draft())[1].links[0].to, 0);
  await click("play");
  await shot("power");
  await click("play");
  await click("more");
  await click("branch");
  await click("reset");
  await page.mouse.click(400, 335);
  await click("multi");
  await page.mouse.click(840, 335);
  await click("kit");
  await click("storekit");
  await click("kits");
  await click("insert:0");
  assert.equal(
    (await draft())[3].links?.[0]?.to ?? (await draft())[2].links?.[0]?.to,
    3,
  );
  await click("undo");
  await click("save");
  await click("share");
  const code = await page.locator("textarea").inputValue();
  await click("close");
  await click("home");
  await click("saves");
  await click("import");
  await page.fill("textarea", code);
  await click("receive");
  assert.equal((await draft())[1].links[0].to, 0);
  await click("home");
  await click("examples");
  await click("example:3");
  await click("config");
  await page.selectOption("#environment", "Clockwork Tower");
  await click("close");
  await shot("carnival");
  await click("play");
  await click("more");
  await click("replay");
  await click("reset");
  await click("config");
  await page.selectOption("#environment", "Underwater Laboratory");
  await click("close");
  await click("home");
  await click("examples");
  await click("example:5");
  await click("play");
  await shot("pool");
  await click("reset");
  await click("home");
  await click("help");
  await click("level:5");
  await put("battery", 410, 320);
  await click("connections");
  await click("link:wire");
  const rect = await page.locator("canvas").boundingBox();
  const scale = creativeScale(rect);
  await page.mouse.click(
    rect.x + rect.width / 2 + 220 * scale,
    rect.y + rect.height / 2 - 40 * scale,
  );
  await click("play");
  await page.locator("dialog h2").filter({ hasText: "It works!" }).waitFor();
  await click("close");
  await click("home");
  await click("config");
  await click("players");
  await page.fill("dialog input", "Tester");
  await click("addplayer");
  await click("creative");
  assert.equal(await page.locator("canvas:visible").count(), 1);
  await click("home");
  await click("config");
  await click("players");
  await click("player:0");
  await click("creative");
  await click("resume");
  assert.equal((await draft())[0].kind, "pool");
  await page.setViewportSize(largeTablet);
  await shot("tablet");
  await click("home");
  await shot("mini");
  await click("saves");
  await click("recovery");
  await click("restore:1");
  assert((await draft()).length > 0);
  await page.setViewportSize(chromebook);
  await page.goto("http://127.0.0.1:4198/");
  await page.evaluate(
    async () => await navigator.serviceWorker.ready.then(() => true),
  );
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  console.log(
    await page.evaluate(async () =>
      (await (await caches.open((await caches.keys())[0])).keys()).map(
        (r) => r.url,
      ),
    ),
  );
  await page.context().setOffline(true);
  await page.reload();
  console.log(await page.title(), await page.locator("body").innerText());
  await click("examples");
  await click("example:31");
  await click("play");
  await page.locator("#programMonitor button").click();
  await page.selectOption('[data-length="1"]', "3");
  await page.click("#applyProgram");
  await page.locator("#programMonitor button").waitFor();
  await click("reset");
  await click("home");
  await click("book");
  assert.equal(await page.locator(".pageGoal").count(), 37);
  await click("discover:signal");
  assert.match(await page.innerText("#hint"), /wire/);
  await page.keyboard.press("]");
  await page.keyboard.press("Shift+BracketRight");
  await click("pair");
  assert.match(await page.innerText("dialog"), /Toggle → Bell/);
  await click("close");
  await click("layout");
  await page.selectOption("#alignment", "miny");
  await click("applyLayout");
  await click("undo");
  await click("save");
  await page.fill("#inventionName", "Offline chime");
  await page.click("[data-ink=Plum]");
  await click("share");
  const offlineCode = await page.inputValue("textarea");
  await click("close");
  await click("home");
  await click("saves");
  await click("import");
  await page.fill("#pasteCode", offlineCode);
  assert.equal(await page.innerText(".inventionCard strong"), "Offline chime");
  await click("keepRemix");
  assert.equal(await page.innerText("header strong"), "Remix of Offline chime");
  await click("home");
  await click("examples");
  await page
    .locator(".experiment img")
    .evaluateAll((imgs) => Promise.all(imgs.map((img) => img.decode())));
  await click("example:25");
  assert((await page.innerText("#hint")).includes("Milo"));
  await click("home");
  await click("examples");
  await click("example:26");
  await click("play");
  await click("machineHint");
  assert.match(await page.innerText("#machineAdvice"), /smaller spool/);
  await click("editSpool");
  assert.equal(await page.inputValue("#spool"), "50");
  await click("close");
  await click("home");
  await click("puzzles");
  await click("level:0");
  assert(await page.locator("canvas").isVisible());
  const touch = await browser.newPage({
    hasTouch: true,
    isMobile: true,
    viewport: largeTablet,
  });
  touch.on("pageerror", (e) => errors.push(e.message));
  await touch.goto(pathToFileURL("WonderWorks.html").href);
  await touch.locator("[data-act=creative]").tap();
  await touch.locator("[data-act=browse]").tap();
  await touch.screenshot({ path: "/private/tmp/ww-tablet-shelf.png" });
  for (const viewport of [tablet, largeTablet, largeTabletWide, largeTablet]) {
    await touch.setViewportSize(viewport);
    assert(
      await touch
        .locator(".filters button")
        .evaluateAll((els) =>
          els.every((el) => el.scrollWidth <= el.clientWidth + 1),
        ),
    );
    if (viewport === tablet)
      await touch.screenshot({ path: "/private/tmp/ww-tablet-portrait.png" });
  }
  await touch.locator('[data-act="choose:marble"]').tap();
  await touch.locator("#field canvas").tap();
  assert(await touch.locator("[data-act=props]").isVisible());
  await touch.locator("[data-act=props]").tap();
  await touch.locator("#width").fill("60");
  await touch.locator("[data-act=apply]").tap();
  assert.equal(
    await touch.evaluate(
      () => JSON.parse(localStorage.getItem("wonderworks.v1")).draft.parts[0].w,
    ),
    60,
  );
  await touch.screenshot({ path: "/private/tmp/wwtouch.png" });
  await touch.locator("[data-act=play]").tap();
  await touch.locator("[data-act=play]").tap();
  await touch.screenshot({ path: "/private/tmp/wwpause.png" });
  assert.deepEqual(errors, []);
  console.log("Browser checks passed");
} finally {
  await browser.close();
  await server.close();
}
