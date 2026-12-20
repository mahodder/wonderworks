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
const browser = await chromium.launch({ channel: "chrome" });
try {
  const p = await browser.newPage({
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
        part("crate", 160, 440),
        part("marble", 160, 440),
      ],
    }),
  );
  await act("receive");
  const box = () => p.locator("#field canvas").boundingBox();
  const point = async (x, y) => {
    const r = await box(),
      z = creativeScale(r);
    return [
      r.x + r.width / 2 + (x - 500) * z,
      r.y + r.height / 2 + (y - 300) * z,
    ];
  };
  const tap = async (x, y) => p.touchscreen.tap(...(await point(x, y)));
  const drag = async (x, y, u, v, cancel = false) => {
    await p.mouse.move(...(await point(x, y)));
    await p.mouse.down();
    await p.mouse.move(...(await point(u, v)), { steps: 5 });
    if (cancel) await p.keyboard.press("Escape");
    await p.mouse.up();
  };
  const count = async (n) =>
    assert.equal(await p.innerText(".setCount"), n + " selected");
  const start = await read();
  await tap(300, 300);
  await act("multi");
  await tap(300, 300);
  assert(await p.isVisible("[data-act=deselect]"));
  await tap(300, 300);
  await count(1);
  await tap(560, 300);
  await count(2);
  await tap(160, 440);
  await act("toggleMember:6");
  await count(3);
  await tap(160, 440);
  await act("toggleMember:6");
  await count(2);
  const cdp = await p.context().newCDPSession(p);
  const touch = async (type, positions) =>
    cdp.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: await Promise.all(
        positions.map(async ([x, y], id) => {
          const [u, v] = await point(x, y);
          return { x: u, y: v, id };
        }),
      ),
    });
  await touch("touchStart", [[560, 300]]);
  await touch("touchMove", [[610, 335]]);
  await touch("touchStart", [
    [610, 335],
    [670, 370],
  ]);
  await touch("touchEnd", []);
  await count(2);
  assert.deepEqual(await read(), start);
  await drag(560, 300, 610, 335, true);
  await count(2);
  assert.deepEqual(await read(), start);
  await drag(560, 300, 610, 335);
  await count(2);
  assert.deepEqual(
    (await read()).slice(0, 2).map((q) => [q.x, q.y]),
    [
      [350, 335],
      [610, 335],
    ],
  );
  await act("undo");
  assert.deepEqual(await read(), start);
  await tap(300, 300);
  await act("multi");
  await tap(560, 300);
  await act("layout");
  await p.tap("[data-tool=repeat]");
  assert.equal(await p.inputValue("#gap"), "395");
  await p.fill("#gap", "198");
  assert.match(await p.innerText(".layoutNotes"), /plank overlaps Crate/i);
  assert(await p.isEnabled("[data-act=pattern]"));
  const img = await p.locator("img.layoutPreview").boundingBox();
  await p.mouse.move(img.x + img.width * 0.5, img.y + img.height * 0.5);
  await p.mouse.down();
  await p.mouse.move(img.x + img.width * 0.3, img.y + img.height * 0.7, {
    steps: 4,
  });
  await p.mouse.up();
  assert(Math.abs(Number(await p.inputValue("#heading")) - 90) <= 2);
  assert(Math.abs(Number(await p.inputValue("#gap")) - 120) < 4);
  await act("close");
  assert.deepEqual(await read(), start);
  await tap(560, 300);
  await count(1);
  await drag(460, 204, 920, 417);
  await count(3);
  await act("layout");
  await p.tap("[data-line=maxy]");
  await p.selectOption("#distribution", "gap");
  for (const size of [
    tablet,
    tabletWide,
    largeTablet,
    largeTabletWide,
    desktop,
    chromebook,
  ]) {
    await p.setViewportSize(size);
    assert(
      await p
        .locator("dialog")
        .evaluate(
          (d) =>
            d.scrollWidth <= d.clientWidth + 1 &&
            d.querySelector("img").getBoundingClientRect().height > 80,
        ),
    );
  }
  await act("applyLayout");
  const [a, b, c] = await read();
  assert.equal(a.y + a.h / 2, b.y + b.h / 2);
  assert.equal(c.y + c.h / 2, b.y + b.h / 2);
  assert.equal(b.x - b.w / 2 - a.x - a.w / 2, c.x - c.w / 2 - b.x - b.w / 2);
  await act("undo");
  assert.deepEqual(await read(), start);
  await tap(300, 300);
  await act("multi");
  await tap(560, 300);
  await act("group");
  await act("scope");
  await drag(300, 300, 340, 300);
  const moved = await read();
  assert.equal(moved[0].x, 340);
  assert.equal(moved[1].x, 560);
  assert(moved[0].group && moved[0].group === moved[1].group);
  await act("scope");
  await drag(560, 300, 580, 300);
  assert.equal((await read())[0].x, 360);
  await act("ungroup");
  assert(!(await read())[0].group);
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
