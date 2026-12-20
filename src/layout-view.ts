import { thumbnail } from "./art.ts";
import { icon, btn } from "./icons.ts";
import { arrange, pattern } from "./precision.ts";
import { maxProjectParts } from "./share.ts";
import { vesselMinimum } from "./water-links.ts";
import { defs } from "./registry.ts";
import { transform } from "./sockets.ts";
import type { Design } from "./storage.ts";
import type { Part } from "./registry.ts";

type Board = { width: number; height: number };
function minPercent(ps: Part[]) {
  return Math.max(
    10,
    ...ps.map((p) =>
      Math.ceil((100 * vesselMinimum(p.kind)) / Math.min(p.w, p.h)),
    ),
  );
}
const styles = {
  maxy: "Line up bottoms",
  miny: "Line up tops",
  minx: "Line up left sides",
  maxx: "Line up right sides",
  liney: "Centres in a row",
  linex: "Centres in a column",
  gapx: "Equal gaps across",
  gapy: "Equal gaps down",
  spreadx: "Equal centre steps across",
  spready: "Equal centre steps down",
};
export function layoutControls(selection: Part[], board: Board) {
  const a = selection[0],
    multi = selection.length > 1;
  const span = (axis: "x" | "y") =>
    Math.max(...selection.map((q) => q[axis])) -
    Math.min(...selection.map((q) => q[axis]));
  const initial = span("x") >= span("y") ? "maxy" : "minx";
  const options = Object.entries(styles)
    .filter(([key]) => selection.length >= 3 || !/^(gap|spread)/.test(key))
    .map(
      ([key, label]) =>
        `<option value="${key}" ${key === initial ? "selected" : ""}>${label}</option>`,
    )
    .join("");
  return `<section class="layoutTools" data-mode="${multi ? "line" : "repeat"}">
  ${
    multi
      ? `<div class="layoutTabs" role="group" aria-label="Choose a tool">
    <button data-tool="line">Line up</button><button data-tool="turn">Turn & size</button><button data-tool="repeat">Repeat</button></div>`
      : ""
  }
  <img class="layoutPreview" alt="Board preview with selected parts outlined">
  ${
    multi
      ? `<div data-pane="line"><select id="alignment" aria-label="How to line up parts">${options}</select>
  ${selection.length === 2 ? "<small>Select three or more parts to space them evenly.</small>" : ""}</div>
  <div data-pane="turn">
  <div class="layoutTurns"><button data-turn="-90" aria-label="Turn left 90 degrees">${icon("RotateCcw")}90° left</button><button data-turn="90" aria-label="Turn right 90 degrees">${icon("RotateCw")}90° right</button></div>
  <label>Turn °<input type="number" id="turn" value="0" step="any" required></label>
  <small>Smallest whole size for these parts · ${minPercent(selection)}%</small>
  <label>Size %<input type="number" id="percent" value="100" min="10" max="400" step="any" required></label></div>`
      : ""
  }
  <div data-pane="repeat">
    <label>Total sets<input id="copies" type="number" min="2" max="100" value="${a.kind === "domino" ? 12 : 4}" required></label>
    <label>Spacing<input id="gap" type="number" min="1" max="1600" step="any" value="${a.kind === "domino" ? 36 : Math.round(a.w + 8)}" required></label>
    <label>Direction °<input id="heading" type="number" step="any" value="${a.x > board.width / 2 ? 180 : 0}" required></label>
    <label>Turn per copy °<input id="bend" type="number" step="any" value="0" required></label>
  </div>
  <p id="fit" role="status"></p>
  ${btn("applyLayout", "Grid2x2", "Apply", "wide mint", true)}
  ${btn("pattern", "Repeat", "Place copies", "wide mint", true)}</section>`;
}

// Preview and Apply use the same proposal. Keep original graph indices while
// making changes only to selection copies. Repeats use subset via pattern.
export function proposeLayout(
  modal: HTMLDialogElement,
  d: Design,
  ids: number[],
  board: Board,
): { parts?: Part[]; message: string } {
  const root = modal.querySelector<HTMLElement>(".layoutTools")!;
  const mode = root.dataset.mode;
  const value = (key: string) =>
    root.querySelector<HTMLInputElement>("#" + key)!.valueAsNumber;
  const invalid = root.querySelector<HTMLInputElement>(
    `[data-pane="${mode}"] input:invalid`,
  );
  if (invalid)
    return {
      message: invalid.min
        ? "Choose a number from " + invalid.min + " to " + invalid.max + "."
        : "Enter an angle to try.",
    };
  if (mode === "repeat") {
    const limit =
      1 + Math.floor((maxProjectParts - d.parts.length) / ids.length);
    if (limit < 2)
      return {
        message: "Your project is full. Remove some parts to fit another set.",
      };
    const copies = pattern(
      d.parts,
      ids,
      board,
      Math.min(value("copies"), limit),
      value("gap"),
      value("heading") % 360,
      value("bend") % 360,
    );
    if (!copies.length)
      return { message: "No room. Try a smaller spacing or a new direction." };
    const sets = 1 + copies.length / ids.length;
    return {
      parts: [...d.parts, ...copies],
      message:
        sets + " of " + value("copies") + " sets fit, including the original.",
    };
  }
  const parts = d.parts.slice();
  const selected = ids.map((i) => (parts[i] = { ...parts[i] }));
  if (selected.some((q) => q.locked || q.frozen))
    return { message: "Unlock the parts before moving them." };
  if (mode === "turn") {
    const angle = value("turn") % 360,
      size = value("percent");
    if (!angle && size === 100)
      return { message: "Choose a turn or change the size." };
    const small = selected.find(
      (p) => Math.min(p.w, p.h) * (size / 100) < vesselMinimum(p.kind),
    );
    if (small)
      return {
        message:
          defs[small.kind].name +
          " would be too small. Try " +
          minPercent(selected) +
          "% or more.",
      };
    if (!transform(parts, ids, size / 100, angle, board))
      return {
        message: "That won't fit. Try a smaller turn or size.",
      };
    return {
      parts,
      message: "Turn and resize " + ids.length + " parts together.",
    };
  }
  const how = root.querySelector<HTMLSelectElement>("#alignment")!.value;
  if (!arrange(selected, how, board))
    return {
      message: how.startsWith("gap")
        ? "Too tight. Move the outside parts farther apart."
        : "Move the first part away from the edge.",
    };
  const same = ids.every(
    (i) =>
      Math.hypot(parts[i].x - d.parts[i].x, parts[i].y - d.parts[i].y) <
      0.00001,
  );
  if (same) return { message: "Already lined up. Try another option." };
  const centres = new Set(
    selected.map((p) => p.x.toFixed(3) + "," + p.y.toFixed(3)),
  );
  if (centres.size < selected.length)
    return {
      parts,
      message:
        "Some parts will sit on top of each other. Try the other direction.",
    };
  if (how.startsWith("line"))
    return { parts, message: "The first part you picked stays in place." };
  if (how.startsWith("gap"))
    return { parts, message: "The empty spaces between the edges will match." };
  if (how.startsWith("spread"))
    return { parts, message: "The centres will be the same distance apart." };
  return {
    parts,
    message: "Match the outside edges of " + ids.length + " parts.",
  };
}

export function bindLayout(
  modal: HTMLDialogElement,
  d: Design,
  ids: number[],
  board: Board,
) {
  const root = modal.querySelector<HTMLElement>(".layoutTools")!;
  const tools = root.querySelectorAll<HTMLButtonElement>("[data-tool]");
  const preview = () => {
    const mode = root.dataset.mode;
    tools.forEach((t) =>
      t.setAttribute("aria-pressed", String(t.dataset.tool === mode)),
    );
    root
      .querySelectorAll<HTMLElement>("[data-pane]")
      .forEach((p) => (p.hidden = p.dataset.pane !== mode));
    const result = proposeLayout(modal, d, ids, board);
    root.querySelector<HTMLImageElement>(".layoutPreview")!.src = thumbnail(
      result.parts ?? d.parts,
      false,
      d.portrait,
      undefined,
      d.scale,
      d.frame,
      ids,
    );
    root.querySelector("#fit")!.textContent = result.message;
    root.querySelectorAll<HTMLButtonElement>("[data-act]").forEach((b) => {
      b.hidden = (b.dataset.act === "pattern") !== (mode === "repeat");
      b.disabled = !result.parts;
    });
  };
  tools.forEach(
    (t) =>
      (t.onclick = () => {
        root.dataset.mode = t.dataset.tool;
        preview();
      }),
  );
  root.querySelectorAll<HTMLButtonElement>("[data-turn]").forEach(
    (t) =>
      (t.onclick = () => {
        const turn = root.querySelector<HTMLInputElement>("#turn")!;
        turn.value = String(
          ((Number(turn.value) || 0) + Number(t.dataset.turn)) % 360,
        );
        preview();
      }),
  );
  root.addEventListener("input", preview);
  preview();
}
