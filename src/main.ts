import { editGallery, type GalleryAction } from "./gallery.ts";
import { galleryView, manageView, filterGallery, esc } from "./gallery-view.ts";
import { idleParts } from "./living.ts";
import { partGuide } from "./part-guide.ts";
import { transform, adjustable } from "./sockets.ts";
import { overlaps, previewRun } from "./preview.ts";
import { clip, supported } from "./clips.ts";
import { objectives, custom, rules, type Rules } from "./custom.ts";
import type { Level } from "./levels.ts";
import { chapters } from "./campaign.ts";
import { analysisView, reconstruct } from "./timeline.ts";
import { pattern, arrange } from "./precision.ts";
import { captureMotion } from "./motion.ts";
import { editorFx } from "./editor-fx.ts";
import { copySelection, deleteSelection, stampBlock } from "./editor.ts";
import { stopPlacement, bindPointer, type PointerState } from "./pointer.ts";
import { catalogue } from "./catalogue.ts";
import { tips, lesson } from "./guidance.ts";
import {
  selection as pick,
  clearSelection,
  members,
  linkMenu,
  names,
} from "./assembly.ts";
import { subset, translate, possible, rotateGroup } from "./graph.ts";
import { tappable, type LinkType } from "./registry.ts";
import {
  propertyPreview,
  dimensionsControls,
  readSize,
} from "./property-preview.ts";
import { controls, update } from "./inspector.ts";
import { challenges, Score } from "./challenges.ts";
import { player, profiles, current } from "./storage.ts";
import { download, encode, decode } from "./share.ts";
import { environments } from "./animation.ts";
import { Recording } from "./replay.ts";
import "./style.css";
import { btn as b, icon, home } from "./icons.ts";
import {
  data,
  commitLibrary as writeLibrary,
  checkpoint,
  type Design,
} from "./storage.ts";
import { defs, part, type Part } from "./registry.ts";
import { levels, examples } from "./levels.ts";
import { experiments, miloExperiment } from "./machines-examples.ts";
import { HintView } from "./hint-view.ts";
import { discoveries, type Discovery } from "./discoveries.ts";
import {
  discoveryBook,
  discoveryHelp,
  discoveryStamp,
} from "./discovery-view.ts";
import { exampleList, experimentHelp } from "./example-view.ts";
import { fitsBoard, History, bound, clamp } from "./builder.ts";
import { Run, dt } from "./physics.ts";
import { canvas, view, draw } from "./render.ts";
import {
  sound,
  unlock,
  motionAudio,
  feedback,
  placeSound,
  celebrate,
  audioView,
} from "./audio.ts";
import { thumbnail } from "./art.ts";
const $ = (q: string) => document.querySelector<HTMLElement>(q)!;
const menu = $("#menu"),
  game = $("#game"),
  modal = document.querySelector("dialog")!,
  tray = $("footer");
import { dimensions, frameRatio } from "./board.ts";
const editor: PointerState = {
  board: dimensions(),
  repeat: false,
  angleOffset: 0,
  sel: -1,
  kind: "",
  run: undefined,
  ghost: undefined,
  record: new Recording(),
  scroll: 0,
  dirty: true,
};
let design: Design = { parts: [], title: "Creative Workshop", level: -1 };
let history = new History(),
  category = "All",
  collapsed = false,
  paused = false,
  speed = 1,
  won = false,
  clipboard: Part[] | undefined;
let score = new Score(),
  branch: Design | undefined,
  originalHistory: History | undefined;
const held = new Map<number, number>();
const guide = new HintView();
function ids() {
  return pick.multi ? [...pick.ids] : members(parts(), editor.sel);
}
function stamp(block: Part[], center = false) {
  if (!block.length) return;
  const result = stampBlock(
    parts(),
    block,
    editor.board,
    center,
    level()?.stock,
    Date.now(),
  );
  if (!result) return toast("No more of this part");
  change(() => {
    clearSelection();
    stopPlacement(editor);
    editor.sel = result.selection;
    design.parts = result.parts;
    for (const p of parts().slice(result.selection, result.selection + 12))
      editorFx.signal("place", p);
  });
}
function removeSelection() {
  const selected = new Set(ids());
  if (!branch && selected.size === parts().length) checkpoint(design);
  const result = deleteSelection(parts(), selected);
  for (const i of Array.from(selected).slice(0, 12))
    editorFx.signal("remove", parts()[i]);
  change(() => {
    design.parts = result.parts;
    clearSelection();
    editor.sel = result.selection;
  });
}
function finishScore() {
  const id = design.challenge;
  if (id !== undefined && score.best > (data.best[id] || 0)) {
    data.best[id] = score.best;
    save();
  }
}
function share(d: Design) {
  show(
    "Share creation",
    '<p>Send this code or save a file. Open it from My Creations → Import.</p><textarea aria-label="Creation code" readonly>' +
      encode(d) +
      "</textarea>" +
      b("code", "Copy", "Copy code", "wide mint", true) +
      b("export", "Download", "Save file", "wide", true),
  );
  modal
    .querySelector("[data-act=export]")!
    .addEventListener("click", () => download(d));
}
function receive(text: string) {
  try {
    const imported = decode(text);
    modal.close();
    start(imported);
    toast("Opened " + imported.title);
  } catch {
    show(
      "Cannot open creation",
      "<p>Choose a WonderWorks JSON file or paste a full WW1 code.</p>" +
        b("import", "Upload", "Try again", "wide", true),
    );
  }
}
function components() {
  show(
    "Saved components",
    data.kits
      .map(
        (kit, i) =>
          '<div class="row">' +
          b("insert:" + i, "Boxes", esc(kit.title), "wide", true) +
          b("forget:" + i, "Trash2", "Delete") +
          "</div>",
      )
      .join("") ||
      "<p>Select a part, tap Layers and choose more parts. Save the set with the disk button.</p>",
  );
}
function players() {
  show(
    "Local players",
    profiles
      .map((name, i) =>
        b(
          "player:" + i,
          "UserRound",
          esc(name),
          "wide " + (i === current ? "mint" : ""),
          true,
        ),
      )
      .join("") +
      '<input type="text" maxlength="24" placeholder="New player name" aria-label="New player name">' +
      b("addplayer", "Plus", "Add player", "wide", true),
  );
}

let timer = 0,
  carry = 0;
let customStart: Design | undefined,
  userLevel: Level | undefined,
  recording = false;
const level = () => (design.level === -2 ? userLevel! : levels[design.level]),
  parts = () => design.parts,
  selected = () => parts()[editor.sel];
function toast(s: string) {
  $("#toast").textContent = s;
  clearTimeout(timer);
  timer = window.setTimeout(() => ($("#toast").textContent = ""), 2300);
}
function commitLibrary(changes: Parameters<typeof writeLibrary>[0]) {
  const ok = writeLibrary(changes);
  if (ok) $("#draftStatus").hidden = true;
  return ok;
}
function save() {
  if (!commitLibrary({}))
    toast("Storage unavailable or full. Keep this window open.");
}
function gallery(index: number, action: GalleryAction) {
  const saves = editGallery(data.saves, index, action);
  if (!saves) return list("saves");
  const saved = commitLibrary({ saves });
  list("saves");
  if (!saved)
    modal.insertAdjacentHTML(
      "afterbegin",
      '<p role="alert">Storage unavailable or full. Your gallery change was not saved.</p>',
    );
}
function draft() {
  if (!level() && !branch) {
    data.draft = design;
    $("#draftStatus").hidden = commitLibrary({});
  }
}
let furthest = 0,
  seekID = 0;
async function seek(tick: number) {
  if (!editor.run || !paused) return;
  const id = ++seekID,
    current = editor.run;
  const cancel = () => id !== seekID || !paused || current !== editor.run;
  const target = clamp(tick, 0, furthest);
  const restored = await reconstruct(
    parts(),
    current.engine.gravity.y,
    editor.board,
    editor.record.events,
    target,
    design.challenge,
    cancel,
  );
  if (!restored || cancel()) return;
  editor.run = restored.r;
  if (activeDiscovery) {
    $("#stamp").replaceChildren();
    won = false;
  }
  editor.run.sound = sound;
  score = restored.score;
  editor.record = restored.rec;
  carry = 0;
  held.clear();
  refresh();
}
function editorFrame() {
  return frameRatio(canvas.clientWidth, canvas.clientHeight);
}
let activeExample: number | undefined;
let activeDiscovery: Discovery | undefined;
const activeExperiment = () =>
  game.hidden || branch
    ? undefined
    : experiments.find((e) => e.index === activeExample && e.matches(parts()));
function start(
  d: Design,
  options: { fresh?: boolean; example?: number; discovery?: Discovery } = {},
) {
  activeExample = options.example;
  activeDiscovery = options.discovery;
  $("#draftStatus").hidden = true;
  analysisView.ghost = [];
  analysisView.follow = -1;
  analysisView.diagnostics = false;
  analysisView.vectors = false;
  $("#toast").textContent = "";
  finishScore();
  branch = undefined;
  clearSelection();
  clipboard = undefined;
  originalHistory = undefined;
  if (
    !d.puzzle &&
    d !== data.draft &&
    d.level === -1 &&
    data.draft?.parts.length
  )
    checkpoint(data.draft);
  design = structuredClone(d);
  if (d.puzzle) {
    customStart = structuredClone(d);
    userLevel = custom(customStart);
    design.level = -2;
    design.parts.forEach((p) => (p.locked = true));
  } else {
    userLevel = undefined;
    customStart = undefined;
  }
  editor.board = dimensions(d.portrait, d.scale, d.frame);
  history = new History();
  history.size = design.scale ?? 1;
  editor.sel = -1;
  stopPlacement(editor);
  category = "All";
  editor.repeat = false;
  editor.angleOffset = 0;
  editor.scroll = 0;
  collapsed = false;
  speed = 1;
  menu.hidden = true;
  game.hidden = false;
  view.zoom = 1;
  view.dx = view.dy = 0;
  reset();
  if (
    options.fresh ||
    (d === data.draft &&
      !d.parts.length &&
      !d.puzzle &&
      d.challenge === undefined)
  )
    design.frame = editorFrame();
  history.frame = design.frame;
  editor.board = dimensions(design.portrait, design.scale, design.frame);
  draft();
}
function reset() {
  editorFx.clear();
  analysisView.follow = -1;
  editor.record = new Recording();
  finishScore();
  score = new Score();
  held.clear();
  clearSelection();
  if (branch) {
    design = branch;
    branch = undefined;
    history = originalHistory ?? new History();
    originalHistory = undefined;
    editor.sel = -1;
  }
  $("#score").textContent = "";
  editor.run = undefined;
  paused = false;
  won = false;
  carry = 0;
  refresh();
}
function change(fn: () => void) {
  const before = JSON.stringify(parts());
  fn();
  commitEdit(before);
}
function commitEdit(before: string) {
  history.record(before, parts());
  draft();
  refresh();
}
function left(k: string) {
  return level()
    ? level().stock[k] - parts().filter((p) => p.kind === k && !p.locked).length
    : Infinity;
}
const images = Object.fromEntries(
  Object.keys(defs).map((k) => [k, thumbnail([part(k, 0, 0)], true)]),
);
function options(
  list: (string | number)[],
  value: string | number,
  suffix = "",
) {
  return list
    .map(
      (v) =>
        `<option value="${v}" ${v === value ? "selected" : ""}>${v}${suffix}</option>`,
    )
    .join("");
}
function refresh() {
  editor.dirty = true;
  if (!editor.run || !won) $("#stamp").replaceChildren();
  if (!editor.run) guide.clear();
  game.classList.toggle("focusMode", collapsed && !editor.run);
  $("#scenery").dataset.scene = String(environments.indexOf(data.environment));
  editor.ghost = undefined;
  renderControls();
}
let traySignature = "";
function renderControls() {
  if (!menu.hidden) {
    menu.innerHTML = home(
      !(data.volume || data.music || data.ambience || data.interfaceVolume),
    );
    return;
  }
  const p = selected(),
    l = level(),
    challenge = challenges[design.challenge ?? -1];
  if (!p) clearSelection();

  $("header").innerHTML =
    b("home", "House", "Main menu") +
    (editor.run
      ? ""
      : b("undo", "Undo2", "Undo") +
        b("redo", "Redo2", "Redo") +
        (l
          ? b("retry", "RotateCcw", "Start over")
          : b("save", "Save", "Save creation") +
            (branch ? b("reset", "RotateCcw", "Restore original") : ""))) +
    "<strong>" +
    esc(design.title) +
    '</strong><div class="spacer"></div>' +
    (!editor.run
      ? b("blueprint", "Pencil", "Blueprint", data.blueprint ? "on" : "") +
        b("grid", "Grid2x2", "Grid", data.grid ? "on" : "") +
        b("snap", "Magnet", "Snap", data.snap ? "on" : "")
      : "") +
    b("config", "Settings", "Settings") +
    `<select id="speed" aria-label="Speed">${options([0.1, 0.25, 0.5, 1, 1.5, 2, 3, 4], speed, "×")}</select>` +
    (editor.run
      ? b("trails", "Route", "Motion trails", data.trails ? "on" : "") +
        b("reset", "RotateCcw", "Reset", "paper", true) +
        b("step", "StepForward", "Step") +
        (paused && data.timelineHidden
          ? b("timeline", "Clock", "Show timeline", "paper", true)
          : "") +
        b("replay", "RefreshCw", "Replay") +
        (paused && !l && !challenge && !branch
          ? b("branch", "Pencil", "Edit a paused copy")
          : "")
      : "") +
    b(
      "play",
      editor.run && !paused ? "Pause" : "Play",
      editor.run && !paused ? "Pause" : "Play",
      "mint",
      true,
    );
  if (!editor.run) {
    ($("[data-act=undo]") as HTMLButtonElement).disabled = !history.back.length;
    ($("[data-act=redo]") as HTMLButtonElement).disabled =
      !history.forward.length;
  }
  $("#tools").classList.toggle("low", !!p && p.y < 220);
  $("#tools").innerHTML =
    editor.run && paused
      ? data.timelineHidden
        ? ""
        : b("backstep", "ChevronLeft", "Back one step") +
          `<input aria-label="Simulation time" type="range" id="seek" min="0" max="${furthest}" value="${editor.run.ticks}"><span id="clock">${(editor.run.ticks / 120).toFixed(2)}s</span>` +
          b("analysis", "Route", "Motion analysis") +
          b("timeline", "X", "Hide timeline")
      : editor.kind && !editor.run
        ? '<span class="armed">' +
          defs[editor.kind].name +
          "</span>" +
          b("turnPreview", "RotateCw", "Rotate preview") +
          b("repeat", "Repeat", "Repeat", editor.repeat ? "on" : "", true) +
          b("deselect", "X", "Done")
        : pick.link
          ? b("ends", "Link", "Targets", "mint", true) +
            b("cancel", "X", "Cancel " + names[pick.link], "paper", true)
          : pick.multi
            ? b("group", "Group", "Group", "mint", true) +
              b("copy", "Copy", "Duplicate") +
              b("layout", "Grid2x2", "Arrange or repeat") +
              b("kit", "Save", "Save component") +
              b("delete", "Trash2", "Delete") +
              b("deselect", "X", "Done")
            : p?.frozen
              ? b("unlock", "Unlock", "Unlock", "paper", true) +
                b("deselect", "X", "Done")
              : p && !editor.run
                ? b("rotate", "RotateCw", "Rotate 15°") +
                  b(
                    "pin",
                    p.fixed ? "Pin" : "PinOff",
                    p.fixed ? "Fixed • make movable" : "Movable • fix in place",
                    p.fixed ? "on" : "",
                  ) +
                  (left(p.kind) > 0 ? b("copy", "Copy", "Duplicate") : "") +
                  b("props", "SlidersHorizontal", "Properties") +
                  (!l || design.level === -2 || design.level >= 5
                    ? b("connections", "Cable", "Connect parts", "mint")
                    : "") +
                  (!l
                    ? b("multi", "Layers", "Select multiple") +
                      (p.group ? b("ungroup", "Ungroup", "Ungroup") : "")
                    : "") +
                  b("delete", "Trash2", "Delete") +
                  b("deselect", "X", "Done")
                : "";
  const prompt = $("#hint");
  const experiment = activeExperiment();
  prompt.classList.toggle(
    "experimentPrompt",
    !!experiment || !!activeDiscovery,
  );
  prompt.textContent =
    p || editor.run || editor.kind
      ? ""
      : (l?.goal ??
        challenge?.goal ??
        (!branch ? activeDiscovery?.goal : undefined) ??
        experiment?.question ??
        (parts().length
          ? ""
          : "Drag a part here or tap a part, then tap the board"));
  if (pick.link && design.level !== 5)
    toast("Drag gold to green or tap a target");
  if (design.level === 5)
    $("#score").textContent = editor.run ? "" : lesson(parts(), p, !!pick.link);
  if (!editor.run && branch)
    $("#score").textContent = "Paused copy · Reset restores original";
  tray.hidden = !!editor.run;
  if (editor.run) {
    tray.innerHTML = "";
    return;
  }
  editor.scroll = $("#tray")?.scrollLeft ?? editor.scroll;
  const keys = l
    ? Object.keys(l.stock)
    : category === "Recent"
      ? data.recent
      : category === "Favorites"
        ? data.favorites
        : category === "All"
          ? [
              ...new Set([
                ...data.favorites.filter((k) => Object.hasOwn(defs, k)),
                "marble",
                "plank",
                "crate",
                "domino",
                "spring",
                "bell",
                "belt",
                "motor",
                "gear",
                "battery",
                "lamp",
                ...Object.keys(defs),
              ]),
            ]
          : Object.keys(defs).filter(
              (k) =>
                defs[k].group === category ||
                (category === "Action" && k === "balloon"),
            );
  // Selection and pointer changes often leave the entire illustrated tray intact.
  const stock = l ? keys.map(left) : undefined;
  const signature = JSON.stringify([
    collapsed,
    category,
    editor.kind,
    keys,
    stock,
  ]);
  if (tray.firstChild && signature === traySignature) return;
  traySignature = signature;
  tray.innerHTML =
    b(
      "collapse",
      collapsed ? "ChevronUp" : "ChevronDown",
      collapsed ? "Show parts" : "Hide parts",
    ) +
    (!l ? b("browse", "Search", "Find parts", "yellow") : "") +
    (collapsed
      ? ""
      : (!l
          ? `<select id="group" aria-label="Parts category">${options(["All", "Balls", "Build", "Machines", "Power", "Effects", "Toys", "Action", "Science", "Recent", "Favorites"], category)}</select>`
          : "") +
        b("prev", "ChevronLeft", "Previous parts", "scroll") +
        '<div id="tray">' +
        keys
          .map(
            (k, i) =>
              `<button class="part paper ${editor.kind === k ? "on" : ""}" data-kind="${k}" ${stock && stock[i] <= 0 ? "disabled" : ""}><img draggable="false" src="${images[k]}" alt="">${defs[k].name}${stock ? " ×" + stock[i] : ""}</button>`,
          )
          .join("") +
        "</div>" +
        b("next", "ChevronRight", "More parts", "scroll")) +
    (!l ? b("kits", "Library", "Saved components") : "") +
    b("help", "CircleHelp", "How to play");
  if (!collapsed) $("#tray").scrollLeft = editor.scroll;
}
function show(title: string, body: string) {
  modal.innerHTML =
    '<div class="row"><h2>' +
    title +
    "</h2>" +
    b("close", "X", "Close") +
    "</div>" +
    body;
  modal.showModal();
  modal.scrollTop = 0;
}
function list(mode: string) {
  if (mode === "puzzles")
    show(
      "Puzzle Workshop",
      levels
        .map(
          (l, i) =>
            (chapters[i] ? `<h3>${chapters[i]}</h3>` : "") +
            `<button class="wide" data-act="level:${i}">${i + 1}. ${l.title}<span class="stars">${[1, 2, 3].map((n) => icon("Star").replace("none", (data.stars[i] || 0) >= n ? "currentColor" : "none")).join("")}</span></button>`,
        )
        .join(""),
    );
  else if (mode === "examples") show("Example Machines", exampleList());
  else show("My Creations", galleryView(data));
}
function config() {
  show(
    "Settings",
    `<label>Workshop<select id="environment">${options(environments, data.environment)}</select></label>
 ${game.hidden ? b("players", "UserRound", esc(profiles[current]), "wide", true) : ""}
 ${!game.hidden && !editor.run && !level() && design.challenge === undefined && !branch ? `<label>Board size<select id="boardSize">${["Standard", "Large", "Extra large"].map((name, i) => '<option value="' + (1 + i * 0.5) + '" ' + ((design.scale ?? 1) === 1 + i * 0.5 ? "selected" : "") + ">" + name + "</option>").join("")}</select></label>${b("fitFrame", "Maximize", "Fit board to frame", "wide", true)}` : ""}
 <label>Blueprint<input id="blueSetting" type="checkbox" ${data.blueprint ? "checked" : ""}></label>
 <label>Music<input type="range" id="music" min="0" max="1" step=".05" value="${data.music}"></label>
 <label>Ambience<input type="range" id="ambience" min="0" max="1" step=".05" value="${data.ambience}"></label>
 <label>Machine sounds<input type="range" id="volume" min="0" max="1" step=".05" value="${data.volume}"></label>
 <label>Interface sounds<input type="range" id="interfaceVolume" min="0" max="1" step=".05" value="${data.interfaceVolume}"></label>
 <details class="soundBench"><summary>Try the sounds</summary><p id="volumeHint" role="status" ${data.volume ? "hidden" : ""}>Turn up Machine sounds to listen.</p>
 <div>${["plank", "steel", "rubber", "spring", "drum", "snare", "gong", "cymbal", "chimes", "bell", "bubble", "balloon", "rocket", "glove", "cannon", "popgun", "dynamite", "laser"].map((k) => '<button class="paper" data-act="listen:' + k + '"><img alt="" src="' + images[k] + '">' + defs[k].name + "</button>").join("")}</div>
 </details>
 <label>Preview beams<input id="beamPreview" type="checkbox" ${data.beamPreview ? "checked" : ""}></label>
 <label>Motion trails<input id="trailSetting" type="checkbox" ${data.trails ? "checked" : ""}></label>
 <label>Grid spacing<select id="spacing">${options([0, 10, 20, 25, 50], data.grid).replace(">0<", ">Off<")}</select></label>
 <label>Snap to grid<input type="checkbox" id="snap" ${data.snap ? "checked" : ""}></label>
 ${game.hidden || (!level() && !activeDiscovery && design.challenge === undefined && !editor.run) ? '<label>Gravity<select id="gravity">' + options([0, 0.25, 0.5, 1, 1.5, 2], data.gravity, "×") + "</select></label>" : ""}
 ${document.fullscreenEnabled ? b("full", document.fullscreenElement ? "Minimize" : "Maximize", document.fullscreenElement ? "Exit fullscreen" : "Fullscreen", "wide", true) : ""}
 ${!game.hidden && !editor.run && !level() && design.challenge === undefined ? b("clear", "Trash2", "Clear board", "wide", true) : ""}
 ${b("help", "CircleHelp", "How to play", "wide", true)}`,
  );
}
function buildPattern() {
  const n = (key: string) => Number(($("#" + key) as HTMLInputElement).value);
  return pattern(
    parts(),
    ids(),
    editor.board,
    clamp(Math.round(n("copies")), 2, 100),
    clamp(n("gap"), 1, 1600),
    n("heading") % 360,
    n("bend") % 360,
  );
}
function properties() {
  const p = selected();
  show(
    defs[p.kind].name,
    '<section class="properties"><canvas class="tryPart" width="800" height="300" aria-label="Part preview"></canvas><div class="partSettings">' +
      dimensionsControls(p) +
      controls(p) +
      "</div>" +
      (p.links ?? [])
        .map((l, i) => {
          const target = parts()[l.to];
          const title = names[l.type] + " · " + defs[target.kind].name;
          if (l.type === "drive") {
            return `<label>${title}<select id="belt${i}">
            <option value="open" ${l.belt === "open" ? "selected" : ""}>Open</option>
            <option value="crossed" ${l.belt === "crossed" ? "selected" : ""}>Crossed</option>
            <option value="direct" ${!l.belt ? "selected" : ""}>Direct · 1×</option></select></label>`;
          }
          if (!adjustable(l.type)) return "";
          const crank =
            l.type === "rod" && (p.kind === "motor" || target.kind === "motor");
          return `<details ${crank ? "open" : ""}><summary>${title} · ${crank ? "Crank" : "Sockets"}</summary>${(
            ["from", "end"] as const
          )
            .map((key) => {
              const start = key === "from",
                pin = crank && (start ? p : target).kind === "motor";
              return `<label>${start ? "Start" : "End"}${pin ? " crank" : ""} %<input id="${key}${i}" type="number" min="-100" max="100" placeholder="Auto" value="${l[key] === undefined ? "" : Math.round(l[key]! * 100)}"></label>`;
            })
            .join(
              "",
            )}<p>${crank ? "100 reaches the rim. Negative values put the pin on the opposite side." : "Use −100 to 100 along the long axis."} Zero is the center.</p></details>`;
        })
        .join("") +
      (p.links ?? [])
        .map((l, i) =>
          l.type === "rope" || l.type === "coil"
            ? `<p>${names[l.type]} → ${defs[parts()[l.to].kind].name}</p><label>Length<input id="len${i}" type="number" placeholder="Auto" min="1" max="3200" value="${l.length ?? ""}"></label><label>Tension<output>${l.tension ?? 1}</output><input id="ten${i}" type="range" min=".05" max="1" step=".05" value="${l.tension ?? 1}"></label>`
            : "",
        )
        .join("") +
      (p.links ?? [])
        .map((l, i) =>
          l.type === "coil"
            ? `<label>Spring damping<output>${l.damping ?? 0.035}</output><input type="range" id="damp${i}" min="0" max=".5" step=".005" value="${l.damping ?? 0.035}"></label>`
            : l.type === "rope" && !["winch", "pulley"].includes(p.kind)
              ? `<label>Flexible rope · ${i + 1}<input id="flex${i}" type="checkbox" ${l.flex ? "checked" : ""}></label>`
              : "",
        )
        .join("") +
      (overlaps(parts(), editor.sel)
        ? "<p>This part overlaps another. They may jump apart on Play.</p>"
        : "") +
      b(
        "info:" + p.kind,
        "BookOpen",
        "How to use & examples",
        "wide paper",
        true,
      ) +
      (!p.fixed ? b("path", "Route", "Preview motion", "wide", true) : "") +
      (tips[p.kind] ? "<p>" + tips[p.kind] + "</p>" : "") +
      (!level()
        ? b(
            "layout",
            "Grid2x2",
            p.kind === "domino" ? "Build a domino run" : "Arrange or repeat",
            "wide",
            true,
          )
        : "") +
      '<div class="propertyActions"><button id="defaults">Restore defaults</button>' +
      b("apply", "SlidersHorizontal", "Apply", "mint", true) +
      "</div></section>",
  );
  propertyPreview(modal, p);
  const width = $("#width") as HTMLInputElement;
  const updateRatios = () => {
    const size = clamp(
      +width.value,
      12,
      defs[p.kind].round ? 200 : Math.max(500, p.w),
    );
    p.links?.forEach((l, i) => {
      if (l.type !== "drive") return;
      const options = ($("#belt" + i) as HTMLSelectElement).options;
      const ratio = +(size / parts()[l.to].w).toFixed(2);
      options[0].text = "Open · " + ratio + "×";
      options[1].text = "Crossed · −" + ratio + "×";
    });
  };
  width.addEventListener("input", updateRatios);
  updateRatios();
}
function simulate() {
  feedback(editor.run && !paused ? "reset" : "start");
  if (!editor.run) {
    if (!editor.record.playing) {
      editor.record = new Recording();
      furthest = 0;
      analysisView.follow = -1;
    }
    score = new Score();
    editor.run = new Run(
      parts(),
      level() || activeDiscovery || design.challenge !== undefined
        ? 1
        : data.gravity,
      sound,
      editor.board,
    );
    clearSelection();
    if (editor.record.playing) toast("Replaying your machine");
    else if (
      !activeDiscovery &&
      activeExample === undefined &&
      parts().some((p) => tappable.includes(p.kind))
    )
      toast("Tap action toys or switches, or hold a button");

    editor.sel = -1;
    stopPlacement(editor);
    paused = false;
  } else paused = !paused;
  refresh();
}
function step() {
  if (!editor.run) return;
  seekID++;
  if (
    editor.record.playing &&
    editor.run.ticks >= furthest &&
    editor.record.cursor >= editor.record.events.length
  )
    editor.record.playing = false;
  editor.record.step(editor.run);
  editor.run.step();
  furthest = Math.max(furthest, editor.run.ticks);
  if (
    activeDiscovery &&
    !branch &&
    !won &&
    activeDiscovery.solved(editor.run, parts())
  ) {
    won = true;
    const id = activeDiscovery.id;
    const saved =
      data.discoveries.includes(id) ||
      commitLibrary({ discoveries: [...data.discoveries, id] });
    $("#stamp").innerHTML = discoveryStamp(activeDiscovery, saved);
    if (!editor.record.playing) feedback("snap");
  }
  if (design.challenge !== undefined) {
    const id = design.challenge;
    score.step(id, editor.run);
    if (editor.run.ticks % 12 === 0) {
      $("#score").textContent =
        score.best +
        challenges[id].unit +
        " · Best " +
        Math.max(data.best[id] || 0, score.best);
      if (editor.run.ticks % 120 === 0) finishScore();
    }
  }
  const l = level();
  if (l && !won && l.win(editor.run)) {
    won = true;
    paused = true;
    const count = parts().length - l.setup.length,
      time = editor.run.ticks / 120;
    const score = 1 + Number(count <= l.par) + Number(time <= l.bonus);
    let chapter = false;
    if (design.level >= 0 && !data.stars[design.level]) {
      let start = design.level,
        end = start + 1;
      while (start > 0 && !chapters[start]) start--;
      while (end < levels.length && !chapters[end]) end++;
      chapter = levels
        .slice(start, end)
        .every(
          (_, i) => start + i === design.level || data.stars[start + i] > 0,
        );
    }
    if (design.level >= 0)
      data.stars[design.level] = Math.max(score, data.stars[design.level] || 0);
    save();
    celebrate(score, chapter);
    refresh();
    show(
      chapter ? "Chapter complete!" : "It works!",
      `<div class="stars earned">${icon("Star").replace("none", "currentColor").repeat(score)}</div><p>${count} parts · ${time.toFixed(2)} seconds</p>Bonus stars for ≤ ${l.par} parts and ≤ ${l.bonus} seconds.${b("puzzles", "Puzzle", "More puzzles", "wide mint", true)}${b("reset", "RotateCcw", "Improve it", "wide", true)}`,
    );
  }
}
function connect(id: number, from?: number, end?: number) {
  const k = pick.link,
    p = selected();
  if (
    !k ||
    !p ||
    id === editor.sel ||
    !parts()[id] ||
    !possible(p, parts()[id], k)
  )
    return;
  if (p.links?.some((l) => l.type === k && l.to === id))
    return toast("Already connected");
  change(() => {
    p.links ??= [];
    p.links.push({
      type: k,
      to: id,
      ...(k === "drive" ? { belt: "open" as const } : {}),
      ...(from !== undefined && adjustable(k)
        ? { from, end }
        : k === "rod"
          ? {
              ...(p.kind === "motor" ? { from: 0.75 } : {}),
              ...(parts()[id].kind === "motor" ? { end: 0.75 } : {}),
            }
          : {}),
    });
    clearSelection();
    editor.sel = -1;
    feedback(
      k === "wire" ? "wire" : k === "rope" || k === "coil" ? "rope" : "snap",
    );
    toast(names[k] + " connected");
  });
}
function place(p: Part) {
  if (design.level === 2 && p.kind === "spring") p.powered = true;
  if (left(p.kind) > 0)
    change(() => {
      placeSound(p.kind);
      bound(p, editor.board);
      if (!level())
        data.recent = [
          p.kind,
          ...data.recent.filter((k) => k !== p.kind),
        ].slice(0, 18);
      editor.sel = parts().push(p) - 1;
      editorFx.signal("place", p);
      if (editor.repeat && left(p.kind) > 0) {
        editor.sel = -1;
        editor.kind = p.kind;
      } else stopPlacement(editor);
    });
}
function act(key: string) {
  pointerInput.cancel();
  const [op, arg] = key.split(":"),
    i = Number(arg),
    p = selected();
  if (op === "info") {
    partGuide(
      arg,
      images,
      modal.querySelector(".canChoose") &&
        !level() &&
        !editor.run &&
        !game.hidden
        ? (k) => act("choose:" + k)
        : undefined,
    );
    return;
  }
  if (op === "code") {
    const area = modal.querySelector("textarea")!;
    area.focus();
    area.select();
    if (document.execCommand("copy")) {
      modal.close();
      toast("Code copied");
    } else {
      area.insertAdjacentHTML(
        "beforebegin",
        "<p>Copy the selected text with your keyboard or copy menu.</p>",
      );
      area.select();
    }
    return;
  }
  modal.close();
  switch (op) {
    case "machineHint":
      guide.toggle();
      editor.dirty = true;
      return;
    case "editSpool": {
      const target = guide.winch;
      if (
        target === undefined ||
        !editor.run ||
        branch ||
        parts()[target]?.kind !== "winch"
      )
        return;
      reset();
      editor.sel = target;
      refresh();
      properties();
      $("#spool").focus();
      $("#spool").scrollIntoView({ block: "center" });
      return;
    }
    case "close":
      return;
    case "home":
      analysisView.ghost = [];
      $("#toast").textContent = "";
      finishScore();
      branch = undefined;
      score = new Score();
      clearSelection();
      $("header").innerHTML = "";
      tray.innerHTML = "";
      $("#tools").innerHTML = "";
      game.hidden = true;
      activeDiscovery = undefined;
      menu.hidden = false;
      editor.run = undefined;
      break;
    case "players":
      return players();
    case "addplayer":
    case "player": {
      const name = modal.querySelector("input")?.value.trim();
      if (op === "addplayer" && !name) return players();
      const result = player(i, op === "addplayer" ? name : undefined);
      if (result !== "active") {
        players();
        const alert = document.createElement("p");
        alert.role = "alert";
        alert.textContent =
          result === "created"
            ? "Player saved. Select the new player to try switching again."
            : "Could not change players. Check local storage and try again.";
        modal.prepend(alert);
        return;
      }
      $("#draftStatus").hidden = true;
      design = { parts: [], title: "Creative Workshop", level: -1 };
      unlock();
      break;
    }
    case "book":
      return show("Discovery Book", discoveryBook(data.discoveries, images));
    case "dismissStamp":
      $("#stamp").replaceChildren();
      return;
    case "discover": {
      const discovery = discoveries.find((d) => d.id === arg);
      if (!discovery) return;
      return start(
        { level: -1, title: discovery.title, parts: discovery.start() },
        { discovery },
      );
    }
    case "challenges":
      return show(
        "Invention Challenges",
        b("book", "BookOpen", "Discovery Book", "wide paper", true) +
          challenges
            .map((ch, id) =>
              b(
                "challenge:" + id,
                "Trophy",
                ch.title + " · " + (data.best[id] || 0) + ch.unit,
                "wide",
                true,
              ),
            )
            .join(""),
      );
    case "challenge": {
      const ch = challenges[i];
      return start({
        title: ch.title,
        level: -1,
        challenge: i,
        parts: ch.setup.map((p) => ({ ...p, locked: true })),
      });
    }
    case "import":
      show(
        "Import a creation",
        '<input id="file" type="file" accept=".json,application/json"><p>Or paste a share code</p><textarea aria-label="Paste a share code"></textarea>' +
          b("receive", "Upload", "Open code", "wide mint", true),
      );
      return;
    case "receive":
      return receive(modal.querySelector("textarea")!.value);
    case "export":
      return;
    case "share":
      return share(i >= 0 ? data.saves[i] : design);
    case "favSave":
      return gallery(i, { type: "favorite" });
    case "folder":
      return gallery(i, {
        type: "folder",
        value: ($("#folderName") as HTMLInputElement).value,
      });
    case "remix": {
      const d = structuredClone(data.saves[i]);
      delete d.puzzle;
      delete d.favorite;
      delete d.folder;
      return start(d);
    }
    case "path":
    case "previewSave": {
      const d = op === "path" ? design : data.saves[i];
      show(
        esc(d.title),
        '<img class="layoutPreview" alt="Motion preview"><p>' +
          (op === "path"
            ? "The gold dots trace up to three seconds of movement."
            : "Five seconds of automatic motion.") +
          "</p>" +
          b(
            op === "path" ? "props" : "manage:" + i,
            "ChevronLeft",
            "Back",
            "wide",
            true,
          ),
      );
      previewRun(
        d,
        d.puzzle ||
          d.challenge !== undefined ||
          (op === "path" && (level() || activeDiscovery))
          ? 1
          : data.gravity,
        dimensions(d.portrait, d.scale, d.frame),
        modal.querySelector("img")!,
        op === "path" ? editor.sel : -1,
      );
      return;
    }
    case "manage":
      return show("Manage creation", manageView(data.saves[i], i));
    case "rename":
      return gallery(i, {
        type: "rename",
        value: modal.querySelector("input")!.value,
      });
    case "clone":
      return gallery(i, { type: "duplicate", id: Date.now() });
    case "timeline":
      data.timelineHidden = !data.timelineHidden;
      save();
      refresh();
      document
        .querySelector<HTMLButtonElement>('[data-act="timeline"]')
        ?.focus({ preventScroll: true });
      return;
    case "trails":
      data.trails = !data.trails;
      save();
      break;
    case "partBook":
      show("Part guides", "");
      catalogue(modal, images, save, true);
      return;
    case "browse":
      show("Parts library", "");
      catalogue(modal, images, save);
      return;
    case "choose":
      feedback("pickup");
      clearSelection();
      editor.sel = -1;
      editor.kind = arg;
      editor.angleOffset = 0;
      editor.repeat = false;
      category = defs[arg].group;
      collapsed = false;
      refresh();
      $('[data-kind="' + editor.kind + '"]').scrollIntoView({
        block: "nearest",
        inline: "center",
      });
      canvas.focus({ preventScroll: true });
      return;
    case "turnPreview":
      feedback("turn");
      editor.angleOffset = (editor.angleOffset + 15) % 360;
      break;
    case "repeat":
      editor.repeat = !editor.repeat;
      break;
    case "ends":
      return show(
        "Connect to",
        parts()
          .map((q, j) =>
            j !== editor.sel && possible(p, q, pick.link!)
              ? b(
                  "end:" + j,
                  "Link",
                  defs[q.kind].name +
                    " · " +
                    Math.round(q.x) +
                    ", " +
                    Math.round(q.y),
                  "wide",
                  true,
                )
              : "",
          )
          .join(""),
      );
    case "end":
      return connect(i);
    case "connections":
      return show(
        "Connect parts",
        linkMenu(
          p,
          parts(),
          !!level() && design.level >= 0 && design.level < 13,
        ),
      );
    case "link":
      pick.link = arg as LinkType;
      break;
    case "cut":
      return change(() => p.links!.splice(i, 1));
    case "cancel":
      clearSelection();
      break;
    case "unlock":
      return change(() => (p.frozen = false));
    case "multi":
      pick.multi = true;
      pick.ids = new Set(members(parts(), editor.sel));
      toast("Tap more parts, then Group or Save");
      break;
    case "group":
      if (pick.ids.size < 2) return toast("Select at least two parts");
      return change(() => {
        const g = Date.now();
        ids().forEach((id) => (parts()[id].group = g));
        clearSelection();
      });
    case "ungroup":
      return change(() => {
        ids().forEach((id) => delete parts()[id].group);
        clearSelection();
      });
    case "kit":
      return show(
        "Save component",
        '<input type="text" maxlength="30" value="Assembly ' +
          (data.kits.length + 1) +
          '">' +
          b("storekit", "Save", "Save component", "wide mint", true),
      );
    case "storekit":
      if (
        !commitLibrary({
          kits: [
            ...data.kits,
            {
              title: modal.querySelector("input")!.value.trim() || "Assembly",
              level: -1,
              parts: copySelection(parts(), ids()),
            },
          ],
        })
      )
        return toast("Component could not be saved");
      toast("Saved to components");
      clearSelection();
      break;
    case "kits":
      return components();
    case "forget":
      return show(
        "Delete component?",
        b("dropkit:" + i, "Trash2", "Delete", "wide", true) +
          b("kits", "X", "Cancel", "wide", true),
      );
    case "dropkit":
      if (!commitLibrary({ kits: data.kits.filter((_, j) => j !== i) }))
        return toast("Component could not be deleted");
      return components();
    case "insert":
      return stamp(data.kits[i].parts, true);
    case "mute":
      if (data.volume || data.music || data.ambience || data.interfaceVolume) {
        data.unmute = [
          data.volume,
          data.music,
          data.ambience,
          data.interfaceVolume,
        ];
        data.volume = data.music = data.ambience = data.interfaceVolume = 0;
      } else
        [data.volume, data.music, data.ambience, data.interfaceVolume] =
          data.unmute ?? [0.6, 0, 0, 0.6];
      save();
      unlock();
      break;
    case "creative":
      if (data.draft?.parts.length)
        return show(
          "Creative Workshop",
          b("resume", "Pencil", "Continue draft", "wide mint", true) +
            b("new", "Plus", "New creation", "wide paper", true) +
            b("examples", "Lightbulb", "Example Machines", "wide", true),
        );
      return act("new");
    case "new":
      return start(
        {
          portrait: innerWidth < innerHeight * 0.82,
          parts: [],
          title: "Creative Workshop",
          level: -1,
        },
        { fresh: true },
      );
    case "recovery":
      return show(
        "Draft history",
        "<p>Most recent first. Opening a draft keeps your current build in history.</p>" +
          [data.previous!, ...data.older]
            .map(
              (d, i) =>
                `<button class="wide" data-act="restore:${i}"><img src="${thumbnail(d.parts, false, d.portrait, undefined, d.scale, d.frame)}"><span>${esc(d.title)} · ${d.parts.length} parts</span></button>`,
            )
            .join(""),
      );
    case "restore":
      return start([data.previous!, ...data.older][i]);
    case "recover":
      return start(data.previous!);
    case "resume":
      return start(data.draft!);
    case "puzzles":
    case "examples":
    case "saves":
      return list(op);
    case "level":
      return start({
        parts: levels[i].setup.map((p) => ({ ...p, locked: true })),
        title: levels[i].title,
        level: i,
      });
    case "retry":
      if (customStart) return start(customStart);
      return act("level:" + design.level);
    case "example":
      start({ ...examples[i], level: -1 }, { example: i });
      if (examples[i].title === "Construction crane")
        toast("Play to lift · Top toggle reverses · Bottom toggle holds");
      return;
    case "load":
      return start(data.saves[i]);
    case "remove":
      return show(
        "Delete this creation?",
        b("confirm:" + i, "Trash2", "Delete", "wide yellow", true) +
          b("saves", "X", "Keep it", "wide", true),
      );
    case "confirm":
      return gallery(i, { type: "delete" });
    case "save":
      show(
        "Save a copy",
        `<input type="text" maxlength="50" aria-label="Creation name" value="${esc(design.title === "Creative Workshop" ? "Machine " + (data.saves.length + 1) : design.title)}">` +
          b("store", "Save", "Save creation", "wide mint", true) +
          b("share", "Share2", "Share file or code", "wide", true) +
          (design.challenge === undefined
            ? b("makePuzzle", "Puzzle", "Create a puzzle", "wide", true)
            : ""),
      );
      modal.querySelector("input")!.select();
      return;
    case "makePuzzle": {
      const goals = Object.keys(objectives).filter((k) =>
        parts().some((q) => q.kind === k),
      ) as (keyof typeof objectives)[];
      if (!goals.length)
        return show(
          "Add a target",
          "<p>Place a bell, lamp, balloon, glass panel, cat, bucket or basket first.</p>",
        );
      const title = modal.querySelector("input")!.value;
      show(
        "Create a puzzle",
        `<input type="text" aria-label="Puzzle title" maxlength="50" id="puzzleTitle" value="${esc(title)}"><label>Goal<select id="objective">${goals.map((k) => '<option value="' + k + '">' + objectives[k] + "</option>").join("")}</select></label><label>Parts bonus<input type="number" id="par" value="3" min="1" max="100"></label><label>Seconds bonus<input type="number" id="bonus" value="10" min="1" max="120"></label><p>The board stays locked. Choose a supply for the player, then test your puzzle. Set quantities to zero to remove parts.</p><div class="stock">${Object.keys(
          defs,
        )
          .sort((a, b) => defs[a].name.localeCompare(defs[b].name))
          .map(
            (k) =>
              `<label><img src="${images[k]}" alt="">${defs[k].name}<input type="number" data-stock="${k}" min="0" max="100" value="${k === "plank" ? 3 : 0}"></label>`,
          )
          .join("")}</div>` +
          b("savePuzzle", "Puzzle", "Save and test", "wide mint", true),
      );
      return;
    }
    case "savePuzzle": {
      const stock: Rules["stock"] = {};
      modal.querySelectorAll<HTMLInputElement>("[data-stock]").forEach((el) => {
        if (+el.value > 0) stock[el.dataset.stock!] = +el.value;
      });
      const get = (id: string) => ($("#" + id) as HTMLInputElement).value;
      let puzzle: Rules;
      try {
        puzzle = rules(
          {
            goal: get("objective") as Rules["goal"],
            stock,
            par: +get("par"),
            bonus: +get("bonus"),
          },
          parts(),
        );
      } catch {
        modal.showModal();
        modal.querySelector("#ruleError")?.remove();
        modal.insertAdjacentHTML(
          "beforeend",
          '<p id="ruleError" role="alert">Choose at least one supply. Use whole numbers within the limits.</p>',
        );
        modal.scrollTop = modal.scrollHeight;
        return;
      }
      const d = {
        title: get("puzzleTitle").trim() || "My puzzle",
        parts: structuredClone(parts()),
        level: -1,
        portrait: design.portrait,
        scale: design.scale,
        frame: design.frame,
        puzzle,
      };
      if (!commitLibrary({ saves: [{ ...d, id: Date.now() }, ...data.saves] }))
        return toast("Puzzle could not be saved");
      return start(d);
    }
    case "store": {
      const title = modal.querySelector("input")!.value.trim() || "My machine";
      const snapshot = { ...structuredClone(design), title, id: Date.now() };
      const previousTitle = design.title;
      design.title = title;
      if (!commitLibrary({ saves: [snapshot, ...data.saves] })) {
        design.title = previousTitle;
        return toast("Storage unavailable or full");
      }
      toast("Saved to My Creations");
      break;
    }
    case "clear":
      return show(
        "Clear the board?",
        b("empty", "Trash2", "Clear parts", "wide yellow", true) +
          b("close", "X", "Cancel", "wide", true),
      );
    case "empty":
      if (!branch) checkpoint(design);
      return change(() => {
        design.parts = [];
        editor.sel = -1;
      });
    case "config":
      return config();
    case "full":
      void (
        document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
      ).catch(() => toast("Fullscreen unavailable"));
      return;
    case "clue":
      return show(
        "Need a hint?",
        "<p>" +
          level().goal +
          "</p><p>" +
          (levels[design.level]?.hint ?? "Try a different arrangement.") +
          "</p>" +
          b("close", "Lightbulb", "Try it", "wide mint", true),
      );
    case "help":
      return show(
        "How to play",
        experimentHelp(activeExperiment()) +
          (activeDiscovery && !branch
            ? discoveryHelp(activeDiscovery) +
              b("book", "BookOpen", "Discovery Book", "wide mint", true)
            : "") +
          (level() && !game.hidden
            ? `<p>${level().goal} Earn bonus stars with ${level().par} or fewer added parts and a time of ${level().bonus} seconds or less.</p>`
            : "") +
          (level() && !game.hidden && design.level >= 0
            ? b("clue", "Lightbulb", "Show a puzzle hint", "wide", true)
            : "") +
          b("partBook", "BookOpen", "Part guides", "wide paper", true) +
          "<p>If a Hint button appears during Play, tap it to see which part to try changing. Tap × or press Escape to hide the hint.</p>" +
          `<p>1. Drag a part onto the board, or tap a part and then tap to place it. Swipe sideways to explore the tray.</p><p>2. Select a part. Drag the top handle to rotate, the side handle to resize. The gold pin holds it still.</p><p>3. Press Play or Space. Pause to step forward. Reset brings every part back.</p><p>Try a marble above a tilted plank. Air jets blow upward, magnets pull steel, and fast impacts break glass.</p><p>4. Choose Power in the tray. Put down a battery and a bulb. Select the battery, tap the cable, choose Wire and tap the bulb. Press Play to see it glow.</p><p>Try Blueprint in Settings to inspect sizes. Choose a link, then drag from gold to green to set the attachment points. Select the source and drag the gold handle vertically to change rope length. Properties also offers flexible ropes, spring damping and socket positions.</p><p>Use the magnifier or / to find parts. Tap a part, then Repeat to place a row. R turns the preview. Hold Alt to bypass snapping.</p><p>Use Layers to select parts, then group or save them. Find saved components with the library button. Try touching gears to a motor or linking parts with a spring.</p><p>R rotates · Delete removes · Ctrl/⌘ Z undoes · Wheel zooms · Drag empty space to pan.</p>` +
          (game.hidden
            ? b(
                "level:5",
                "Cable",
                "Try the wiring lesson",
                "wide yellow",
                true,
              )
            : "") +
          b("close", "ChevronRight", "Got it", "wide mint", true),
      );
    case "branch":
      analysisView.follow = -1;
      originalHistory = history;
      branch = design;
      editor.run!.parts.forEach((p, i) =>
        captureMotion(p, editor.run!.bodies[i]),
      );
      design = {
        ...design,
        parts: subset(
          editor.run!.parts,
          editor.run!.parts.flatMap((_, id) =>
            editor.run!.gone.has(id) ? [] : [id],
          ),
        ),
      };
      history = new History();
      editor.run = undefined;
      paused = false;
      carry = 0;
      editor.record = new Recording();
      editor.sel = -1;
      break;
    case "backstep":
      return void seek(editor.run!.ticks - 1);
    case "film": {
      if (!editor.run || recording) return;
      recording = true;
      const source = editor.run;
      paused = false;
      refresh();
      toast("Recording up to six seconds · Pause to finish");
      void clip(canvas, () => editor.run === source && !paused && !game.hidden)
        .catch(() => toast("Video unavailable in this browser"))
        .finally(() => (recording = false));
      return;
    }
    case "diagnostics":
      analysisView.diagnostics = !analysisView.diagnostics;
      break;
    case "analysis":
      return show(
        "Motion analysis",
        b(
          "diagnostics",
          "Cog",
          analysisView.diagnostics
            ? "Hide physics readings"
            : "Show physics readings",
          "wide",
          true,
        ) +
          (supported() && !recording
            ? b("film", "Download", "Record six-second video", "wide", true)
            : "") +
          b(
            "vectors",
            "Route",
            analysisView.vectors
              ? "Hide velocity arrows"
              : "Show velocity arrows",
            "wide",
            true,
          ) +
          b(
            "ghost",
            "Layers",
            analysisView.ghost.length
              ? "Clear comparison"
              : "Keep this frame as a ghost",
            "wide",
            true,
          ) +
          '<p>Physics readings show rotation, kinetic energy in game units, rope span and applied forces in orange.</p><label>Follow<select id="follow"><option value="-1">Free view</option>' +
          editor
            .run!.parts.map((q, j) =>
              q.fixed || editor.run!.gone.has(j)
                ? ""
                : `<option value="${j}" ${analysisView.follow === j ? "selected" : ""}>${defs[q.kind].name} ${j + 1}</option>`,
            )
            .join("") +
          "</select></label><p>Follow pans when zoomed in. The ghost stays through Reset so you can compare another run.</p>",
      );
    case "vectors":
      analysisView.vectors = !analysisView.vectors;
      break;
    case "ghost":
      analysisView.ghost = analysisView.ghost.length
        ? []
        : structuredClone(
            editor.run!.parts.filter(
              (q, j) => !q.fixed && !editor.run!.gone.has(j),
            ),
          );
      break;
    case "replay":
      finishScore();
      editor.record.replay();
      editor.run = undefined;
      carry = 0;
      won = false;
      simulate();
      return;
    case "play":
      return simulate();
    case "step":
      paused = true;
      step();
      refresh();
      return;
    case "reset":
      feedback(
        editor.run && level() && !won && editor.run.ticks > 60
          ? "retry"
          : "reset",
      );
      editor.record = new Recording();
      return reset();
    case "blueprint":
      data.blueprint = !data.blueprint;
      save();
      break;
    case "fitFrame": {
      if (collapsed) {
        collapsed = false;
        refresh();
      }
      const frame = editorFrame();
      const next = dimensions(design.portrait, design.scale, frame);
      if (!fitsBoard(parts(), next))
        return toast("Move parts inside the new bounds first");
      history.fit(frame);
      design.frame = frame;
      editor.board = next;
      view.dx = view.dy = 0;
      view.zoom = 1;
      draft();
      toast(
        "Board fitted to editor · " +
          editor.board.width +
          " × " +
          editor.board.height,
      );
      break;
    }
    case "grid":
      data.grid = data.grid ? 0 : 20;
      save();
      break;
    case "snap":
      data.snap = !data.snap;
      if (data.snap && !data.grid) data.grid = 20;
      save();
      break;
    case "collapse":
      collapsed = !collapsed;
      break;
    case "prev":
    case "next":
      $("#tray").scrollBy({
        left: (op === "prev" ? -1 : 1) * $("#tray").clientWidth * 0.8,
        behavior: "smooth",
      });
      return;
    case "undo":
    case "redo":
      editorFx.clear();
      design.parts = history.move(parts(), op === "redo");
      if (
        !branch &&
        ((design.scale ?? 1) !== history.size || design.frame !== history.frame)
      ) {
        design.frame = history.frame;
        design.scale = history.size;
        editor.board = dimensions(design.portrait, history.size, design.frame);
        view.zoom = 1;
        view.dx = view.dy = 0;
      }
      clearSelection();
      editor.sel = -1;
      draft();
      break;
    case "deselect":
      clearSelection();
      editor.sel = -1;
      stopPlacement(editor);
      break;
    case "rotate":
      feedback("turn");
      return change(() => {
        rotateGroup(parts(), ids(), p, 15, editor.board);
        editorFx.signal("turn", p);
        bound(p, editor.board);
      });
    case "pin":
      return change(() => (p.fixed = !p.fixed));
    case "copy":
      return stamp(copySelection(parts(), ids()));
    case "delete":
      feedback("remove");
      return removeSelection();
    case "layout": {
      const chosen = ids();
      if (!chosen.length || level()) return;
      const a = parts()[chosen[0]];
      show(
        "Arrange & repeat",
        (chosen.length > 1
          ? '<label>Scale %<input type="number" id="percent" value="100" min="10" max="400"></label><label>Rotate °<input type="number" id="turn" value="0"></label>' +
            b(
              "transform",
              "RotateCw",
              "Transform selection",
              "wide mint",
              true,
            ) +
            ["linex", "liney", "spreadx", "spready"]
              .map((key, j) =>
                b(
                  "arrange:" + key,
                  "Grid2x2",
                  [
                    "Align centers vertically",
                    "Align centers horizontally",
                    "Space evenly across",
                    "Space evenly down",
                  ][j],
                  "wide",
                  true,
                ),
              )
              .join("")
          : "") +
          `<img class="layoutPreview" alt="Pattern preview"><label>Total sets<input id="copies" type="number" min="2" max="100" value="${a.kind === "domino" ? 12 : 4}"></label><label>Spacing<input id="gap" type="number" value="${a.kind === "domino" ? 36 : Math.round(a.w + 8)}"></label><label>Direction °<input id="heading" type="number" value="${a.x > editor.board.width / 2 ? 180 : 0}"></label><label>Turn per copy °<input id="bend" type="number" value="0"></label><p id="fit"></p>` +
          b("pattern", "Repeat", "Place copies", "wide mint", true),
      );
      const preview = () => {
        const block = buildPattern();
        modal.querySelector("img")!.src = thumbnail(
          [...parts(), ...block],
          false,
          design.portrait,
          undefined,
          design.scale,
          design.frame,
        );
        $("#fit").textContent = block.length
          ? block.length + " new parts fit on the board"
          : "No room. Change direction or spacing.";
      };
      modal
        .querySelectorAll("input")
        .forEach((el) => el.addEventListener("input", preview));
      preview();
      return;
    }
    case "pattern": {
      const extra = buildPattern();
      if (!extra.length) return toast("No copies fit");
      return change(() => {
        parts().push(...extra);
        clearSelection();
        editor.sel = -1;
      });
    }
    case "transform":
      return change(() => {
        if (
          !transform(
            parts(),
            ids(),
            clamp(Number(($("#percent") as HTMLInputElement).value), 10, 400) /
              100,
            Number(($("#turn") as HTMLInputElement).value) % 360,
            editor.board,
          )
        )
          toast("Check locked parts, size and board edges");
      });
    case "arrange":
      return change(() => {
        if (
          !arrange(
            ids().map((j) => parts()[j]),
            arg,
            editor.board,
          )
        )
          toast("Move the first part away from the edge");
      });
    case "props":
      return properties();
    case "apply":
      return change(() => {
        const num = (id: string) =>
          Number(($("#" + id) as HTMLInputElement).value);
        rotateGroup(
          parts(),
          ids(),
          p,
          (num("angle") % 360) - p.a,
          editor.board,
        );
        readSize(p);
        update(p);
        p.links?.forEach((l, i) => {
          if (l.type === "drive") {
            const mode = ($("#belt" + i) as HTMLSelectElement).value;
            if (mode === "open" || mode === "crossed") l.belt = mode;
            else delete l.belt;
          }
          if (adjustable(l.type))
            for (const key of ["from", "end"] as const) {
              const val = ($("#" + key + i) as HTMLInputElement).value;
              if (val === "") delete l[key];
              else l[key] = clamp(+val / 100, -1, 1);
            }
          if (l.type === "rope" || l.type === "coil") {
            if (l.type === "coil") l.damping = num("damp" + i);
            if (l.type === "rope" && $("#flex" + i))
              l.flex = ($("#flex" + i) as HTMLInputElement).checked;
            const length = num("len" + i);
            if (length > 0) l.length = clamp(length, 1, 3200);
            else delete l.length;
            l.tension = num("ten" + i);
          }
        });
        if (p.fixed || ($("#rest") as HTMLInputElement | null)?.checked)
          delete p.motion;
        bound(p, editor.board);
      });
  }
  refresh();
}
document.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
  const item = (e.target as HTMLElement).closest<HTMLElement>("[data-kind]");
  if (item && e.detail === 0) {
    editor.sel = -1;
    editor.kind = item.dataset.kind!;
    clearSelection();
    if (left(editor.kind) > 0)
      place(part(editor.kind, editor.board.width / 2, editor.board.height / 2));
    else refresh();
    return;
  }
  if (el) {
    unlock();
    if (el.dataset.act!.startsWith("listen:")) {
      if (!data.volume) $("#volume").focus();
      else {
        const key = el.dataset.act!.slice(7);
        sound(key === "dynamite" ? "blast" : key, 1);
      }
      return;
    }
    if (
      ![
        "play",
        "replay",
        "reset",
        "delete",
        "rotate",
        "turnPreview",
        "mute",
      ].includes(el.dataset.act!)
    )
      feedback("click");
    act(el.dataset.act!);
  }
});
document.addEventListener("change", (e) => {
  const el = e.target as HTMLInputElement;
  switch (el.id) {
    case "file":
      if (el.files?.[0]) {
        if (el.files[0].size > 4000000) return receive("");
        void el.files[0]
          .text()
          .then(receive)
          .catch(() => receive(""));
      }
      return;
    case "environment":
      data.environment = el.value;
      unlock();
      break;
    case "music":
    case "ambience":
      data[el.id] = Number(el.value);
      unlock();
      break;
    case "shelfFilter":
      return filterGallery(modal, data.saves, el.value);
    case "seek":
      return void seek(+el.value);
    case "follow":
      analysisView.follow = +el.value;
      editor.dirty = true;
      return;
    case "boardSize": {
      const next = dimensions(design.portrait, +el.value, design.frame);
      if (!fitsBoard(parts(), next)) {
        el.value = String(design.scale ?? 1);
        modal.close();
        toast("Move parts inside the smaller board first");
        return;
      }
      design.scale = +el.value;
      editor.board = next;
      view.dx = view.dy = 0;
      view.zoom = 1;
      history.resize(+el.value);
      draft();
      break;
    }
    case "beamPreview":
      data.beamPreview = el.checked;
      editor.dirty = true;
      break;
    case "blueSetting":
      data.blueprint = el.checked;
      break;
    case "trailSetting":
      data.trails = el.checked;
      break;
    case "speed":
      speed = Number(el.value);
      return;
    case "group":
      category = el.value;
      if (category === "Recent" && !data.recent.length)
        toast("Place a part to add it to Recent");
      if (category === "Favorites" && !data.favorites.length)
        toast("Star parts in the search library");
      $("#tray").scrollLeft = 0;
      stopPlacement(editor);
      break;
    case "interfaceVolume":
      data.interfaceVolume = Number(el.value);
      unlock();
      feedback("snap");
      break;
    case "volume":
      data.volume = Number(el.value);
      $("#volumeHint").hidden = !!data.volume;
      unlock();
      sound("click");
      break;
    case "gravity":
      data.gravity = Number(el.value);
      break;
    case "spacing":
      data.grid = Number(el.value);
      break;
    case "snap":
      data.snap = el.checked;
      break;
    default:
      return;
  }
  save();
  refresh();
});
document.addEventListener("input", (e) => {
  const el = e.target as HTMLInputElement;
  if (el.id === "seek")
    $("#clock").textContent = (+el.value / 120).toFixed(2) + "s";
  if (el.type === "range" && el.previousElementSibling?.tagName === "OUTPUT")
    el.previousElementSibling.textContent = el.value;
});
const pointerInput = bindPointer(editor, {
  $,
  game,
  tray,
  modal,
  held,
  parts,
  selected,
  ids,
  isPuzzle: () => !!level(),
  connect,
  place,
  commit: commitEdit,
  restore: (ps) => (design.parts = ps),
  refresh,
  toast,
});
window.addEventListener("keydown", (e) => {
  if (modal.open) {
    if (
      e.key === "Enter" &&
      e.target instanceof HTMLInputElement &&
      modal.querySelector("[data-act=store]")
    )
      act("store");
    return;
  }
  if (
    game.hidden ||
    pointerInput.active ||
    e.target instanceof HTMLInputElement
  )
    return;
  if (e.target instanceof HTMLSelectElement && e.key.startsWith("Arrow"))
    return;
  if (
    e.target instanceof HTMLButtonElement &&
    e.key === " " &&
    e.target.matches(":focus-visible")
  )
    return;
  const k = e.key.toLowerCase(),
    mod = e.metaKey || e.ctrlKey,
    p = selected();
  if (k === " ") {
    e.preventDefault();
    unlock();
    simulate();
    return;
  }
  if (k === "escape") {
    if (guide.target !== undefined) return act("machineHint");
    act(editor.run ? "reset" : "deselect");
    return;
  }
  if (editor.run) return;
  if (k === "/" && !level()) {
    e.preventDefault();
    act("browse");
    return;
  }
  if (editor.kind && k === "r") {
    e.preventDefault();
    act("turnPreview");
    return;
  }
  if (editor.kind && k === "enter" && e.target === canvas) {
    e.preventDefault();
    const q = part(
      editor.kind,
      editor.board.width / 2,
      editor.board.height / 2,
    );
    q.a += editor.angleOffset;
    place(q);
    return;
  }
  if (k === "[" || k === "]") {
    clearSelection();
    stopPlacement(editor);
    for (let j = 1; j <= parts().length; j++) {
      const id =
        ((editor.sel < 0 && k === "[" ? 0 : editor.sel) +
          (k === "[" ? -j : j) +
          parts().length) %
        parts().length;
      if (!parts()[id].locked) {
        editor.sel = id;
        editorFx.signal("select", selected());
        toast(defs[selected().kind].name + " · " + (editor.sel + 1));
        refresh();
        break;
      }
    }
    return;
  }
  if (mod && (k === "z" || k === "y")) {
    e.preventDefault();
    act(e.shiftKey || k === "y" ? "redo" : "undo");
  } else if (mod && k === "v" && clipboard && clipboard.length)
    stamp(clipboard);
  else if (p && !p.frozen) {
    if (mod && k === "c") clipboard = copySelection(parts(), ids());
    if (mod && k === "d") {
      e.preventDefault();
      act("copy");
    }
    if (k === "r" && !mod) act("rotate");
    if (k === "delete" || k === "backspace") act("delete");
    if (k.startsWith("arrow"))
      change(() => {
        const d = e.shiftKey ? 10 : 1;
        translate(
          ids().map((i) => parts()[i]),
          k === "arrowright" ? d : k === "arrowleft" ? -d : 0,
          k === "arrowdown" ? d : k === "arrowup" ? -d : 0,
          editor.board,
        );
        bound(p, editor.board);
      });
  }
});
new ResizeObserver(() => (editor.dirty = true)).observe(canvas);
let lastIdle = 0;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let last = performance.now();
function frame(now: number) {
  const delta = Math.min(80, now - last);
  last = now;
  if (!game.hidden) {
    if (editor.run && !paused && !modal.open) {
      carry += delta * speed;
      while (carry >= dt && !paused) {
        step();
        carry -= dt;
      }
      editor.dirty = true;
    }
    if (
      !editor.run &&
      !modal.open &&
      !pointerInput.active &&
      !data.blueprint &&
      now - lastIdle > 90 &&
      !reduceMotion.matches
    ) {
      lastIdle = now;
      if (parts().length < 100 && parts().some((p) => idleParts.has(p.kind)))
        editor.dirty = true;
    }
    if (editor.dirty || editorFx.pending) {
      if (editor.run)
        guide.update(editor.run, {
          paused,
          width: editor.board.width,
          keepCandleLit:
            activeExample === miloExperiment.index &&
            activeExperiment() === miloExperiment,
          canEdit: !branch && !level() && design.challenge === undefined,
        });
      draw(
        parts(),
        editor.run,
        editor.sel,
        data.grid,
        editor.board,
        editor.ghost,
        !!design.frame,
        guide.target,
      );
      audioView(view.x, view.z, canvas.clientWidth);
      editor.dirty = false;
    }
  }
  motionAudio(!game.hidden && !paused && !modal.open ? editor.run : undefined);
  requestAnimationFrame(frame);
}
refresh();
requestAnimationFrame(frame);
if (
  "serviceWorker" in navigator &&
  location.protocol !== "file:" &&
  import.meta.env.PROD
)
  void navigator.serviceWorker.register("./sw.js");
