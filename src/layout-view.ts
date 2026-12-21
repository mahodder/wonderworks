import { layoutPicture } from "./layout-preview.ts";
import { units, lineUp, interval } from "./arrangement.ts";
import { miniView } from "./board.ts";
import { partBounds } from "./builder.ts";
import "./layout.css";
import { icon, btn } from "./icons.ts";
import { pattern } from "./precision.ts";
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
  const box = partBounds(selection);
  const groupCount = units(selection).length;
  const space = [
    board.width - box.x - box.w,
    box.x,
    board.height - box.y - box.h,
    box.y,
  ];
  const directions = [0, 180, 90, 270];
  const horizontal = space[0] >= space[1] ? 0 : 1;
  const vertical = space[2] >= space[3] ? 2 : 3;
  const preferred = [horizontal, vertical].find(
    (i) => space[i] >= interval(selection, directions[i]),
  );
  const heading = directions[preferred ?? space.indexOf(Math.max(...space))];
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
  return `<section class="layoutTools" data-mode="${!multi ? "repeat" : groupCount === 1 ? "turn" : "line"}">
  ${
    multi
      ? `<div class="layoutTabs" role="group" aria-label="Choose a tool">
    <button data-tool="line">Line up</button><button data-tool="turn">Turn & size</button><button data-tool="repeat">Repeat</button></div>`
      : ""
  }
  <div class="layoutStage"><img class="layoutPreview" draggable="false" alt="Board preview with selected parts outlined"><small class="dragHint">Drag in the preview to move the second set. Watch the other copies follow.</small><div class="layoutNotes" role="status"></div></div>
  ${
    multi
      ? `<div data-pane="line">
  ${groupCount < selection.length ? `<label>Line up individual parts<input type="checkbox" id="individual"></label>` : ""}
  <select id="alignment" aria-label="How to line up parts">${options}</select>
  <div class="lineChoices">${Object.entries(styles)
    .slice(0, 6)
    .map(([key, label]) => {
      const vertical = key.endsWith("x");
      const offset = key.startsWith("min")
        ? 0
        : key.startsWith("max")
          ? 1
          : 0.5;
      return `<button data-line="${key}" aria-label="${label}" title="${label}"><svg viewBox="0 0 32 32"><g transform="${vertical ? "matrix(0 1 1 0 0 0)" : ""}"><path d="M1 ${4 + 24 * offset}H31" stroke="#ffd679" stroke-width="2"/>${[12, 20, 8].map((h, i) => `<rect x="${4 + i * 9}" y="${4 + (24 - h) * offset}" width="6" height="${h}" rx="1" fill="#98f3de"/>`).join("")}</g></svg>${({ maxy: "Bottom", miny: "Top", minx: "Left", maxx: "Right", liney: "Row", linex: "Column" } as Record<string, string>)[key]}</button>`;
    })
    .join("")}</div>
  ${selection.length >= 3 ? `<label class="alsoSpace">Then space<select id="distribution"><option value="">Keep positions</option><option value="gap">Equal gaps</option><option value="spread">Equal centre steps</option></select></label><small class="alsoSpace"><span class="spacingHelp"><svg viewBox="0 0 96 48" aria-hidden="true"><path stroke="#ffdb83" stroke-width="2" d="M14 10h18m30 0h18M9 38h72"/><g fill="#8ee8d1"><rect x="4" y="2" width="10" height="16"/><rect x="32" y="2" width="30" height="16"/><rect x="80" y="2" width="12" height="16"/><rect x="4" y="30" width="10" height="16"/><rect x="30" y="30" width="30" height="16"/><rect x="75" y="30" width="12" height="16"/></g><path stroke="#195048" stroke-width="2" d="M9 30v16M45 30v16M81 30v16"/></svg>Equal gaps leaves the same space between edges. Equal centre steps puts the centres the same distance apart.</span></small>` : ""}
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
    <label>Spacing<input id="gap" type="number" min="1" max="${Math.ceil(Math.hypot(board.width, board.height))}" step="any" value="${interval(selection, heading)}" required></label>
    <label>Direction °<input id="heading" type="number" step="any" value="${heading}" required></label>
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
  if (ids.some((i) => d.parts[i].locked || d.parts[i].frozen))
    return { message: "Unlock the parts before arranging them." };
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
      return {
        message:
          "Only the original fits. Move the copies closer together or change direction.",
      };
    const sets = 1 + copies.length / ids.length;
    return {
      parts: [...d.parts, ...copies],
      message:
        sets +
        " of " +
        value("copies") +
        " sets inside the walls, including the original." +
        (sets === limit && limit < value("copies")
          ? " The project is full."
          : ""),
    };
  }
  const parts = d.parts.slice();
  const selected = ids.map((i) => (parts[i] = { ...parts[i] }));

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
        message: "That won’t fit. Try a smaller turn or shrink the parts.",
      };
    return {
      parts,
      message: "Turn and resize " + ids.length + " parts together.",
    };
  }
  const how = root.querySelector<HTMLSelectElement>("#alignment")!.value;
  const individual =
    root.querySelector<HTMLInputElement>("#individual")?.checked;
  const spacing = root.querySelector<HTMLSelectElement>("#distribution")?.value;
  const combine = spacing && !/^(gap|spread)/.test(how);
  const ops = combine
    ? [how, spacing + (how.endsWith("x") ? "y" : "x")]
    : [how];
  const count = individual ? selected.length : units(selected).length;
  if (count < 2)
    return {
      message:
        "This group moves together. Pick one part at a time to change the shape.",
    };
  if (count < 3 && ops.some((op) => /^(gap|spread)/.test(op)))
    return {
      message:
        "Choose at least three groups or individual parts to space them.",
    };
  if (!lineUp(selected, ops, board, individual))
    return {
      message: ops.some((op) => op.startsWith("gap"))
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
  if (combine)
    return {
      parts,
      message:
        spacing === "gap"
          ? "Line up and match the empty gaps."
          : "Line up the parts and space their centres evenly.",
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
  const number = (key: string) =>
    root.querySelector<HTMLInputElement>("#" + key)!;
  const img = root.querySelector<HTMLImageElement>(".layoutPreview")!;
  const chosen = ids.map((i) => d.parts[i]);
  const preview = () => {
    const mode = root.dataset.mode;
    tools.forEach((t) =>
      t.setAttribute("aria-pressed", String(t.dataset.tool === mode)),
    );
    root
      .querySelectorAll<HTMLElement>("[data-pane]")
      .forEach((p) => (p.hidden = p.dataset.pane !== mode));
    const result = proposeLayout(modal, d, ids, board);
    const how =
      root.querySelector<HTMLSelectElement>("#alignment")?.value ?? "";
    root
      .querySelectorAll<HTMLElement>(".alsoSpace")
      .forEach((el) => (el.hidden = /^(gap|spread)/.test(how)));
    root
      .querySelectorAll<HTMLElement>("[data-line]")
      .forEach((el) =>
        el.setAttribute("aria-pressed", String(el.dataset.line === how)),
      );
    layoutPicture(
      root,
      d,
      ids,
      result.parts ?? d.parts,
      mode!,
      how,
      number("heading").valueAsNumber,
      number("gap").valueAsNumber,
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
  root.querySelectorAll<HTMLButtonElement>("[data-line]").forEach(
    (el) =>
      (el.onclick = () => {
        root.querySelector<HTMLSelectElement>("#alignment")!.value =
          el.dataset.line!;
        preview();
      }),
  );
  let automatic = true;
  root.addEventListener("input", (e) => {
    if (e.target === number("gap")) automatic = false;
    if (
      e.target === number("heading") &&
      automatic &&
      number("heading").validity.valid
    )
      number("gap").value = String(
        interval(chosen, number("heading").valueAsNumber % 360),
      );
    preview();
  });
  let dragRect: DOMRect;
  function aim(e: PointerEvent) {
    if (!img.hasPointerCapture(e.pointerId)) return;
    const rect = dragRect,
      v = miniView(d.portrait, d.scale, d.frame);
    const dx =
      (((e.clientX - rect.left) * 360) / rect.width - v.x) / v.z - chosen[0].x;
    const dy =
      (((e.clientY - rect.top) * 216) / rect.height - v.y) / v.z - chosen[0].y;
    automatic = false;
    number("heading").value = String(
      Math.round((Math.atan2(dy, dx) * 180) / Math.PI),
    );
    number("gap").value = String(Math.max(1, Math.round(Math.hypot(dx, dy))));
    preview();
  }
  img.onpointerdown = (e) => {
    if (root.dataset.mode !== "repeat" || e.button !== 0 || !e.isPrimary)
      return;
    dragRect = img.getBoundingClientRect();
    img.setPointerCapture(e.pointerId);
    aim(e);
  };
  img.onpointermove = aim;
  img.onpointerup = aim;
  preview();
}
