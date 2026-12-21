import { thumbnail } from "./art.ts";
import { groupSettings } from "./property-groups.ts";
import {
  connectionSettings,
  applyLinkField,
  updateBelts,
} from "./property-links.ts";
import { part, defs, type Part, type LinkType } from "./registry.ts";
import { partLabel } from "./graph.ts";
import { controls } from "./inspector.ts";
import { dimensionsControls, propertyPreview } from "./property-preview.ts";
import { btn as b, icon } from "./icons.ts";
import { overlaps, previewRun } from "./preview.ts";
import { layoutControls, bindLayout, proposeLayout } from "./layout-view.ts";
import type { Design } from "./storage.ts";
import { proposeProperties, type BoardSize } from "./property-draft.ts";

import "./properties.css";
type Field = HTMLInputElement | HTMLSelectElement;
const value = (el: Field) =>
  el instanceof HTMLInputElement && el.type === "checkbox"
    ? el.checked
    : el.value;
function assign(el: Field, v: string | boolean) {
  if (el instanceof HTMLInputElement && typeof v === "boolean") el.checked = v;
  else el.value = String(v);
}

export function editProperties(
  modal: HTMLDialogElement,
  design: Design,
  id: number,
  ids: number[],
  board: BoardSize,
  gravity: number,
  puzzle: boolean,
  allowed: (k: LinkType) => boolean,
  commit: (parts: Part[], repeat: boolean) => void,
) {
  const ps = design.parts,
    source = ps[id];
  const label = partLabel(ps, id);
  const form = (p: Part) => dimensionsControls(p) + controls(p);
  const fresh = part(source.kind, source.x, source.y, source.a);
  const defaults = document.createElement("div");
  defaults.innerHTML = form(fresh);
  modal.innerHTML = `<section class="properties">
 <div class="propHead"><img width="68" alt="" src="${thumbnail([{ ...source, x: 0, y: 0, links: undefined }], true)}"><h2>${label}</h2><small class="propState"></small><button data-fold aria-expanded="true">Hide preview</button>${b("info:" + source.kind, "BookOpen", "Part guide", "paper", true)}${b("close", "X", "Close")}</div>
 <div class="propBody">
 <div class="propDemo">
 <div class="demoTitle"><button data-demo="example">Example</button>${source.kind === "marble" ? '<button data-demo="balance">Seesaw</button>' : ""}<button data-demo="machine">My machine</button></div>
 <canvas class="tryPart" width="880" height="400" aria-label="Part preview"></canvas>
 <div class="demoTools"><button data-demo="restart">Replay</button><button data-demo="play">Play</button><button data-demo="step">Step</button></div>
 <p class="propTip"></p>
 <div class="propExtras">${b("path", "Route", "Preview motion", "", true)}${puzzle ? "" : b("layout", "Grid2x2", source.kind === "domino" ? "Build a domino run" : "Arrange or repeat", "", true)}</div>
 </div>
 <div class="propScroll"><div class="partSettings">${form(source)}</div>
 <div class="propLinks">${connectionSettings(ps, id, allowed)}</div>
 <div class="resetPart"><button id="defaults">Reset part settings</button><p>The part stays where it is. It keeps its angle, group and connections.</p></div></div>
 </div>
 <div class="propFoot"><div class="propMessage" role="status"></div><button data-swap hidden>Swap limits</button><button data-cancel>Cancel</button>${b("apply", "SlidersHorizontal", "Apply", "mint", true)}</div>
 </section>`;
  const panel = modal.querySelector<HTMLElement>(".properties")!;
  const get = <T extends HTMLElement = HTMLElement>(s: string) =>
    panel.querySelector<T>(s)!;
  const fields = new Map<string, Field>();
  const initial = new Map<string, string | boolean>();
  const sliders = new Map<string, HTMLInputElement>();
  const exact = new Map<string, HTMLInputElement>();
  const resets = new Map<string, HTMLButtonElement>();
  const setting = (id: string) => fields.get(id)!;
  const message = get(".propMessage");
  let proposed = ps,
    issue = "",
    invalid: Field | undefined,
    adjustment = "",
    numChanges = 0;
  const named: Record<string, string> = {
    width: "w",
    height: "h",
    angle: "a",
    paint: "color",
  };
  for (const field of panel.querySelectorAll<Field>("input[id],select[id]")) {
    const key = field.id;
    fields.set(key, field);
    initial.set(key, value(field));
    const row = (field.closest(".partSize") ||
      field.closest("label")) as HTMLElement;
    const wrap = document.createElement("div");
    wrap.className = "settingRow";
    row.before(wrap);
    wrap.append(row);
    const title =
      row.querySelector("span")?.textContent ||
      row.querySelector("label")?.textContent ||
      row.firstChild?.textContent ||
      key;
    wrap.dataset.name = title.trim();
    const reset = document.createElement("button");
    reset.className = "restoreOne";
    reset.innerHTML = icon("Undo2");
    reset.title = "Restore " + title.trim();
    reset.setAttribute("aria-label", reset.title);
    reset.onclick = () => {
      assign(field, initial.get(key)!);
      field.dispatchEvent(new Event("input", { bubbles: true }));
    };
    wrap.append(reset);
    resets.set(key, reset);
    if (field instanceof HTMLInputElement) {
      if (field.type === "number") {
        field.step = "any";
        field.required = !key.match(/^(from|end|len)(In|\d)/);
      }
      const range =
        field.type === "range"
          ? field
          : row.querySelector<HTMLInputElement>("[data-size]");
      if (range) {
        sliders.set(key, range);
        if (field === range) {
          const number = document.createElement("input");
          number.type = "number";
          number.required = true;
          number.min = range.min;
          number.max = range.max;
          number.step = range.step;
          number.setAttribute("aria-label", title.trim() + " exact value");
          number.dataset.exact = key;
          number.value = field.value;
          const output = row.querySelector("output");
          if (output) output.remove();
          row.classList.add("withExact");
          range.before(number);
          range.setAttribute("aria-label", title.trim());
          number.id = "exact-" + key;
          if (row instanceof HTMLLabelElement) row.htmlFor = key;
          exact.set(key, number);
        }
        const standard = defaults.querySelector<HTMLInputElement>("#" + key);
        if (standard) {
          const track = document.createElement("span");
          track.className = "scaleTrack";
          range.before(track);
          track.append(range);
          track.style.setProperty(
            "--mark",
            (100 * (+standard.value - +range.min)) / (+range.max - +range.min) +
              "%",
          );
        }
      }
    }
  }
  groupSettings(panel, ps, id);
  get("#advanced").before(get(".propLinks"));
  const proportions =
    panel.querySelector<HTMLInputElement>("[data-proportions]");
  let ratio = source.w / source.h;
  function changed(k: string) {
    const el = setting(k);
    if (exact.get(k)?.validity.valid === false) return true;
    const start = initial.get(k)!;
    if (k === "angle" && el.value !== "" && Number.isFinite(+el.value))
      return (+el.value - Number(start)) % 360 !== 0;
    return el.type === "number" && el.value !== "" && start !== ""
      ? +el.value !== +start
      : value(el) !== start;
  }
  function calculate() {
    invalid =
      panel.querySelector<HTMLInputElement>("input:invalid") ?? undefined;
    issue = "";
    if (invalid) {
      const el = invalid as HTMLInputElement;
      const name =
        el.closest<HTMLElement>(".settingRow")?.dataset.name ?? "value";
      issue =
        el.min && el.max
          ? "Enter " +
            name +
            " from " +
            el.min +
            " to " +
            el.max +
            (el.validity.stepMismatch ? " in steps of " + el.step : "") +
            "."
          : "Enter a valid number.";
    }
    const crossed =
      fields.has("minRope") &&
      +setting("minRope").value > +setting("maxRope").value;
    get("[data-swap]").hidden = !crossed;
    if (crossed && !invalid) {
      invalid = setting("minRope");
      issue = "Make Shortest rope smaller than Longest rope, or choose Swap limits.";
    }
    for (const row of panel.querySelectorAll<HTMLElement>(".fillLimit"))
      row.hidden =
        !(setting("autoFill") as HTMLInputElement).checked &&
        !row.contains(invalid ?? null);
    const patch: Partial<Part> = {};
    const linkEdits: [HTMLElement, string, string | boolean][] = [];
    numChanges = 0;
    for (const [key, el] of fields) {
      const dirty = changed(key);
      resets.get(key)!.disabled = !dirty;
      if (!dirty) continue;
      numChanges++;
      const val = value(el);
      const link = el.closest<HTMLElement>(".propLink");
      if (link) {
        linkEdits.push([link, key, val]);
        continue;
      }
      if (key === "rest") {
        if (val) patch.motion = undefined;
        continue;
      }
      Object.assign(patch, {
        [named[key] ?? key]:
          typeof val === "boolean" || key === "paint" || key === "stopMode"
            ? val
            : Number(val),
      });
    }
    if (!issue) {
      const next = proposeProperties(ps, id, ids, board, patch);
      if (!next)
        issue = "This won’t fit on the board. Try a smaller size or turn.";
      else {
        for (const [row, key, val] of linkEdits)
          applyLinkField(next, row, key, val);
        proposed = next;
        updateBelts(panel, next);
      }
    }
    const warnings =
      issue ||
      adjustment ||
      (ids.length > 1 && changed("angle")
        ? "Turning this part turns the whole group."
        : overlaps(proposed, id)
          ? "Parts overlap. They may jump apart during Play."
          : "");
    panel.querySelector(".fieldError")?.remove();
    if (issue && invalid) {
      const note = document.createElement("small");
      note.className = "fieldError";
      note.textContent = issue;
      invalid.closest(".settingRow")?.append(note);
    }
    message.classList.toggle("error", !!issue);
    message.textContent =
      warnings ||
      (!numChanges
        ? "No changes"
        : numChanges + (numChanges === 1 ? " change" : " changes"));
    get("button[data-act=apply]").classList.toggle("invalid", !!issue);
    get(".propState").textContent = proposed[id].fixed ? "Fixed" : "Movable";
    if (!issue) preview();
  }
  function sync(key: string) {
    const el = setting(key),
      range = sliders.get(key),
      number = exact.get(key);
    if (range && range !== el) range.value = el.value;
    if (
      number &&
      (!number.validity.valid || number.valueAsNumber !== +el.value)
    )
      number.value = el.value;
  }
  panel.addEventListener("input", (e) => {
    const el = e.target as HTMLInputElement,
      key = el.dataset.size || el.dataset.exact || el.id;
    if (el === proportions && el.checked)
      ratio = proposed[id].w / proposed[id].h;
    if (!fields.has(key)) return;
    adjustment = "";
    if (el.dataset.exact && !el.validity.valid) {
      calculate();
      return;
    }
    if (el !== setting(key)) setting(key).value = el.value;
    sync(key);
    if (
      proportions?.checked &&
      (key === "width" || key === "height") &&
      el.validity.valid
    ) {
      const other = key === "width" ? "height" : "width";
      setting(other).value = String(
        +(key === "width" ? +el.value / ratio : +el.value * ratio).toFixed(2),
      );
      sync(other);
    }
    if (
      (key === "startAt" || key === "stopAt") &&
      +setting("startAt").value >= +setting("stopAt").value
    ) {
      const low = key === "startAt",
        other = low ? "stopAt" : "startAt";
      setting(other).value = String(+el.value + (low ? 5 : -5));
      sync(other);
      adjustment =
        (low ? "Stop" : "Start") +
        " moved to " +
        setting(other).value +
        "% to keep a 5% gap.";
    }
    calculate();
  });
  get("[data-swap]").onclick = () => {
    const a = setting("minRope"),
      b = setting("maxRope");
    [a.value, b.value] = [b.value, a.value];
    adjustment = "";
    calculate();
  };
  get("#defaults").onclick = () => {
    for (const [key, field] of fields) {
      if (key === "angle" || field.closest(".propLink")) continue;
      const standard = defaults.querySelector<Field>("#" + key);
      if (standard) assign(field, value(standard));
      if (key === "rest") assign(field, true);
      sync(key);
    }
    if (proportions) proportions.checked = false;
    adjustment = "The starting settings are back. Choose Apply to keep them.";
    get(".propScroll").scrollTop = 0;
    calculate();
  };
  function valid() {
    calculate();
    if (!issue) return true;
    if (invalid) {
      for (let el: HTMLElement | null = invalid; el; el = el.parentElement)
        if (el instanceof HTMLDetailsElement) el.open = true;
      invalid.focus();
      invalid.scrollIntoView({ block: "center" });
    }
    return false;
  }
  function child(layout: boolean) {
    const dialog = document.createElement("dialog");
    const d = { ...design, parts: proposed };
    dialog.innerHTML =
      '<div class="row"><h2>' +
      (layout ? "Arrange & repeat" : "Preview motion") +
      "</h2>" +
      b("close", "X", "Close") +
      "</div>" +
      (layout
        ? layoutControls(
            ids.map((i) => proposed[i]),
            board,
          )
        : '<img class="layoutPreview" alt="Motion preview"><p>Follow the gold dots to see where the part will go.</p>' +
          b("props", "ChevronLeft", "Back", "wide", true));
    dialog.onclick = (e) => {
      const key = (e.target as HTMLElement).closest<HTMLElement>("[data-act]")
        ?.dataset.act;
      e.stopPropagation();
      if (key === "close" || key === "props") dialog.close();
      if (key === "applyLayout" || key === "pattern") {
        const result = proposeLayout(dialog, d, ids, board);
        if (result.parts) {
          dialog.close();
          modal.close();
          commit(result.parts, key === "pattern");
        }
      }
    };
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    if (layout) bindLayout(dialog, d, ids, board);
    else previewRun(d, gravity, board, dialog.querySelector("img")!, id);
  }
  panel.addEventListener("click", (e) => {
    const button = (e.target as HTMLElement).closest("button");
    if (!button) return;
    const op = button.dataset.act;
    if (op?.startsWith("info:")) return;
    e.stopPropagation();
    if (op === "close" || button.hasAttribute("data-cancel")) modal.close();
    if (op === "apply" && valid()) {
      modal.close();
      if (numChanges) commit(proposed, false);
    }
    if ((op === "layout" || op === "path") && valid()) child(op === "layout");
  });
  modal.showModal();
  modal.scrollTop = 0;
  const preview = propertyPreview(
    modal,
    () => proposed,
    ps,
    id,
    board,
    gravity,
  );
  const fold = get("[data-fold]");
  fold.onclick = () => {
    const hidden = panel.classList.toggle("folded");
    fold.textContent = hidden ? "Show preview" : "Hide preview";
    fold.setAttribute("aria-expanded", String(!hidden));
  };
  const guard = new AbortController();
  modal.addEventListener(
    "cancel",
    (e) => {
      if (!numChanges || !panel.isConnected) return;
      e.preventDefault();
      const confirm = document.createElement("dialog");
      confirm.innerHTML =
        "<h2>Discard your changes?</h2><button>Keep editing</button> <button data-discard>Discard changes</button>";
      document.body.append(confirm);
      confirm.onclick = (event) => {
        const target = event.target as HTMLElement;
        if (target.tagName !== "BUTTON") return;
        confirm.close();
        if (target.hasAttribute("data-discard")) modal.close();
      };
      confirm.onclose = () => confirm.remove();
      confirm.showModal();
    },
    { signal: guard.signal },
  );
  function cleanup() {
    if (modal.open && panel.isConnected) return;
    guard.abort();
    panel.remove();
  }
  modal.addEventListener("close", cleanup, { signal: guard.signal });
  calculate();
}
