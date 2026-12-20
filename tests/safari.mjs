import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const base = "http://localhost:4567/session";
async function api(url, body) {
  const res = await fetch(url, {
    method: body ? "POST" : "DELETE",
    headers: { "content-type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const { value } = await res.json();
  if (value?.error) throw Error(value.message);
  return value;
}
const session =
  base +
  "/" +
  (process.argv[2] ||
    (
      await api(base, {
        capabilities: { alwaysMatch: { browserName: "safari" } },
      })
    ).sessionId);
const exec = (script) => api(session + "/execute/sync", { script, args: [] });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  await api(session + "/url", { url: pathToFileURL("WonderWorks.html").href });
  await wait(600);
  console.log(await exec("return document.body.innerText.slice(0,160)"));
  for (const act of [
    "examples",
    "example:31",
    "play",
    "program:0",
    "close",
    "reset",
    "home",
    "book",
    "discover:signal",
    "layout",
    "applyLayout",
    "undo",
    "save",
    "share",
    "close",
    "home",
    "book",
    "discover:flame",
    "play",
    "reset",
    "home",
    "examples",
    "example:26",
    "play",
    "machineHint",
    "editSpool",
    "close",
    "home",
    "examples",
    "example:25",
    "play",
    "reset",
    "home",
    "examples",
    "example:20",
    "play",
    "reset",
    "home",
    "examples",
    "example:22",
    "play",
    "reset",
    "home",
    "examples",
    "example:18",
    "play",
    "reset",
    "home",
    "examples",
    "example:19",
    "play",
    "reset",
    "home",
    "examples",
    "example:17",
    "play",
    "reset",
    "home",
    "examples",
    "example:13",
    "config",
    "fitFrame",
    "collapse",
    "collapse",
    "play",
    "reset",
    "home",
    "examples",
    "example:15",
    "play",
    "reset",
    "home",
    "examples",
    "example:12",
    "play",
    "reset",
    "home",
    "examples",
    "example:11",
    "play",
    "reset",
    "home",
    "examples",
    "example:10",
    "play",
    "reset",
    "home",
    "examples",
    "example:9",
    "blueprint",
    "blueprint",
    "play",
    "play",
    "more",
    "analysis",
    "diagnostics",
    "reset",
    "home",
    "examples",
    "example:8",
    "play",
    "play",
    "timeline",
    "more",
    "timeline",
    "backstep",
    "more",
    "analysis",
    "vectors",
    "reset",
    "home",
    "examples",
    "example:7",
    "play",
    "reset",
    "home",
    "examples",
    "example:3",
    "browse",
    "choose:domino",
    "repeat",
    "deselect",
    "play",
    "play",
    "step",
    "more",
    "trails",
    "more",
    "replay",
    "reset",
    "home",
    "challenges",
    "challenge:3",
    "play",
    "reset",
    "home",
    "puzzles",
    "level:0",
  ]) {
    if (act === "share") {
      await exec(`document.querySelector("#inventionName").value="Safari chime";
      document.querySelector("[data-ink=Forest]").click();`);
    }
    if (act === "layout") {
      await exec(`for(const shiftKey of [false,true]){
        window.dispatchEvent(new KeyboardEvent("keydown",{key:"]",code:"BracketRight",shiftKey}));
      }`);
    }
    if (act === "applyLayout") {
      assert(
        await exec(
          `return !!document.querySelector(".layoutPreview")?.src && !document.querySelector("[data-act=applyLayout]").disabled`,
        ),
      );
    }
    if (act === "machineHint") {
      for (
        let i = 0;
        i < 40 &&
        !(await exec(
          "return !!document.querySelector('[data-act=machineHint]')",
        ));
        i++
      )
        await wait(100);
    }
    await exec("document.querySelector('[data-act=\"" + act + "\"]').click()");
    if (act === "program:0")
      assert.equal(
        await exec("return document.querySelectorAll('.programStep').length"),
        4,
      );
    if (act === "share") {
      assert(
        await exec(`return document.querySelector(".inventionCard strong").textContent==="Safari chime" &&
        document.querySelector("textarea").value.startsWith("WW1-") && !!document.querySelector(".inventionCard img").src`),
      );
    }
    if (act === "editSpool")
      assert.equal(
        await exec("return document.querySelector('#spool').value"),
        "50",
      );
    await wait(act === "example:10" ? 300 : 120);
  }
  assert(
    (await exec("return document.body.innerText")).includes("ruby marble"),
  );
  for (const selector of [
    '[data-act="help"]',
    '[data-act="partBook"]',
    '.tileInfo[data-act="info:skate"]',
    '[data-related="bell"]',
  ]) {
    await exec("document.querySelector('" + selector + "').click()");
  }
  assert.equal(
    await exec("return document.querySelector('#guideName').textContent"),
    "Bell",
  );
  await exec("document.querySelector('[data-dismiss]').click()");
  console.log("Safari game and part guide smoke tests passed");
} finally {
  await api(session);
}
