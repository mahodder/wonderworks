import { toy } from "./art.ts";
import { cables } from "./advanced-art.ts";
import { btn as b, icon, esc } from "./icons.ts";
import { defs } from "./registry.ts";
import { unsupportedLink } from "./graph.ts";
import { objectives } from "./custom.ts";
import {
  coverView,
  readCover,
  defaultCover,
  inks,
  sourceTitle,
  type Cover,
} from "./inventions.ts";
import {
  decode,
  encode,
  maxProjectParts,
  maxProjectSize,
  portable,
} from "./share.ts";
import type { Design } from "./storage.ts";

export function coverImage(
  d: Design,
  cover = readCover(d.cover) ?? defaultCover,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 360;
  canvas.height = 216;
  const c = canvas.getContext("2d")!;
  const [light, dark] = inks[cover.ink];
  const gradient = c.createRadialGradient(174, 82, 0, 180, 108, 208);
  gradient.addColorStop(0, light);
  gradient.addColorStop(1, dark);
  c.fillStyle = gradient;
  c.fillRect(0, 0, 360, 216);
  c.fillStyle = "#ffffff38";
  for (let x = 12; x < 360; x += 24)
    for (let y = 12; y < 216; y += 24) c.fillRect(x - 1, y - 1, 2, 2);
  const { x, y, z } = coverView(d, cover.whole);
  c.translate(x, y);
  c.scale(z, z);
  cables(c, d.parts, undefined, false, true);
  for (const p of d.parts) toy(c, p);
  cables(c, d.parts, undefined, true, true);
  return canvas.toDataURL();
}

function credit(d: Design) {
  const title = sourceTitle(d.remixOf);
  return title
    ? `<small class="remixSource">Based on ${esc(title)}</small>`
    : "";
}
export function nameEditor(d: Design, label = "Creation name") {
  const cover = readCover(d.cover) ?? defaultCover;
  return `<section class="nameEditor">
  <input type="text" id="inventionName" maxlength="50" aria-label="${label}" value="${esc(d.title)}">
  ${credit(d)}
  <div class="coverEditor">
  <img alt="Picture of your machine" src="${coverImage(d, cover)}">
  <div>
    <strong>Picture</strong>
    <div class="inkChoices" role="group" aria-label="Picture colour">${Object.entries(
      inks,
    )
      .map(
        ([ink, [light, dark]]) =>
          `<button aria-label="${ink}" title="${ink}" data-ink="${ink}" aria-pressed="${cover.ink === ink}" style="background:linear-gradient(${light},${dark})">${icon("Star")}</button>`,
      )
      .join("")}</div>
    <select id="framing" aria-label="Picture framing"><option value="parts">Fit the parts</option><option value="whole" ${cover.whole ? "selected" : ""}>Whole board</option></select>
  </div></div></section>`;
}

export function pictureChoice(modal: HTMLDialogElement): Cover {
  const ink = modal.querySelector<HTMLButtonElement>(
    "[data-ink][aria-pressed=true]",
  )!.dataset.ink as Cover["ink"];
  return {
    ink,
    whole:
      modal.querySelector<HTMLSelectElement>("#framing")!.value === "whole",
  };
}
export function named(modal: HTMLDialogElement, d: Design): Design {
  const title =
    sourceTitle(
      modal.querySelector<HTMLInputElement>("#inventionName")!.value,
    ) || d.title;
  return { ...d, title, cover: pictureChoice(modal) };
}
export function bindCover(modal: HTMLDialogElement, d: Design) {
  const editor = modal.querySelector<HTMLElement>(".coverEditor")!;
  const update = () =>
    (editor.querySelector("img")!.src = coverImage(d, pictureChoice(modal)));
  const choices = editor.querySelectorAll<HTMLButtonElement>("[data-ink]");
  choices.forEach(
    (button) =>
      (button.onclick = () => {
        choices.forEach((b) =>
          b.setAttribute("aria-pressed", String(b === button)),
        );
        update();
      }),
  );
  editor.querySelector("select")!.onchange = update;
}

function card(d: Design) {
  const count = d.parts.length;
  const links = d.parts.reduce((sum, p) => sum + (p.links?.length ?? 0), 0);
  return `<div class="inventionCard"><img alt="Invention preview" src="${coverImage(d)}"><div>
  <strong>${esc(d.title)}</strong>${credit(d)}
  <small>${count} part${count === 1 ? "" : "s"} · ${links} connection${links === 1 ? "" : "s"}</small>
  ${d.puzzle ? `<small>Puzzle · ${objectives[d.puzzle.goal]}</small>` : ""}
  </div></div>`;
}

export function shareView(d: Design) {
  const ready =
    d.parts.length <= maxProjectParts &&
    new Blob([portable(d)]).size <= maxProjectSize;
  const code = ready ? encode(d) : "";
  return `<section class="sharePanel">${card(d)}
  ${
    !ready
      ? "<p>This machine is too big to open again from a file. Select fewer parts and share them as a component.</p>"
      : `<p>Send a friend the file or code. They can open it in <strong>My Creations → Import file or code</strong>.</p>
    ${b("export", "Download", "Save file", "wide mint", true)}
    ${
      code.length <= maxProjectSize
        ? b("code", "Copy", "Copy code", "wide paper", true) +
          `<textarea aria-label="Creation code" readonly>${code}</textarea>`
        : "<p>This machine is too big for a code. Choose Save file to share it.</p>"
    }`
  }
  <small>You choose who gets the file or code. WonderWorks doesn’t upload it.</small></section>`;
}
export function importView() {
  return `<section class="importPanel"><label for="file">Choose a WonderWorks file</label>
    <input id="file" type="file" accept=".json,application/json">
    <label for="pasteCode">Or paste a share code</label>
    <textarea id="pasteCode" placeholder="WW1-…" spellcheck="false" aria-label="Paste a share code"></textarea>
    <div id="incoming" aria-live="polite"></div></section>`;
}

// A delayed file read must never replace a newer paste or reopen a closed dialog.
export function bindImport(
  modal: HTMLDialogElement,
  select: (d?: Design) => void,
) {
  const file = modal.querySelector<HTMLInputElement>("#file")!;
  const code = modal.querySelector<HTMLTextAreaElement>("#pasteCode")!;
  const result = modal.querySelector<HTMLElement>("#incoming")!;
  let revision = 0;
  function display(raw: string) {
    modal.querySelector(":scope > [role=alert]")?.remove();
    select();
    if (!raw.trim()) {
      result.replaceChildren();
      return;
    }
    try {
      const d = decode(raw);
      const bad = unsupportedLink(d.parts);
      const warning = bad
        ? '<p role="status">This ' +
          esc(defs[bad.from.kind].name) +
          " → " +
          esc(defs[bad.to.kind].name) +
          " connection cannot be rebuilt with these settings. Save the original before you change the copy.</p>"
        : "";
      result.innerHTML =
        card(d) +
        warning +
        b(
          "receive",
          d.puzzle ? "Puzzle" : "Play",
          d.puzzle ? "Play puzzle" : "Open creation",
          "wide mint",
          true,
        ) +
        b("keepRemix", "Layers", "Keep original & remix", "wide paper", true) +
        (d.parts.length
          ? b("keepKit", "Boxes", "Add to components", "wide", true)
          : "") +
        "<small>Remix saves the original in My Creations. You can change the copy.</small>";
      select(d);
    } catch {
      result.innerHTML =
        '<p role="alert">Choose a WonderWorks file ending in .json or paste the whole code starting with WW1.</p>';
    }
  }
  code.oninput = () => {
    revision++;
    file.value = "";
    display(code.value);
  };
  file.onchange = async () => {
    const selected = file.files?.[0];
    if (!selected) return;
    const request = ++revision;
    code.value = "";
    select();
    if (selected.size > maxProjectSize) {
      result.innerHTML =
        '<p role="alert">This file is too large. Try a WonderWorks file up to 4 MB.</p>';
      return;
    }
    result.textContent = "Reading file…";
    const raw = await selected.text().catch(() => "");
    if (request !== revision || !modal.open || !file.isConnected) return;
    if (!raw.trim()) {
      result.innerHTML =
        '<p role="alert">This file didn’t open. Try another WonderWorks file.</p>';
      return;
    }
    display(raw);
  };
}
