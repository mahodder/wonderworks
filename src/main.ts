import { settings, adjustTurn } from "./adjust.ts";
import { strip, bindAdjust } from "./adjust-strip.ts";
import { fluidLink, port, lines } from "./water-links.ts";
import { Theatre } from "./theatre.ts";
import { menuMechanism } from "./title.ts";
import { editGallery, type GalleryAction } from "./gallery.ts";
import { galleryView, manageView, filterGallery } from "./gallery-view.ts";
import { idleParts } from "./living.ts";
import { onBoard, propose } from "./guide-board.ts";
import { partGuide } from "./part-guide.ts";
import { anchor, adjustable, snapSocket } from "./sockets.ts";
import { previewRun } from "./preview.ts";
import { clip, supported } from "./clips.ts";
import { objectives, custom, rules, type Rules } from "./custom.ts";
import type { Level } from "./levels.ts";
import {
  chapterFor,
  puzzleShelf,
  challengeShelf,
  puzzleResult,
} from "./awards.ts";
import { analysisView, reconstruct } from "./timeline.ts";
import { layoutControls, bindLayout, proposeLayout } from "./layout-view.ts";
import { captureMotion } from "./motion.ts";
import { editorFx } from "./editor-fx.ts";
import { copySelection, deleteSelection, stampBlock } from "./editor.ts";
import { stopPlacement, bindPointer, type PointerState } from "./pointer.ts";
import { partsHere, selectionName, suggestions } from "./part-selection.ts";
import { bindSupplies, supplies } from "./supplies.ts";
import { groups, categoryParts, namedCategory } from "./part-search.ts";
import { trayItems, bindPaging, pageParts } from "./quick-tray.ts";
import { catalogue, newSearch, toggleFavorite } from "./catalogue.ts";
import { lesson } from "./guidance.ts";
import {
  selection as pick,
  clearSelection,
  members,
  toggleMembers,
  linkName,
  linkMenu,
  names,
} from "./assembly.ts";
import {
  subset,
  translate,
  moveLink,
  replacements,
  blocked,
  editable,
  reverseRope,
  flipRope,
  partLabel,
  targets,
  pairOptions,
  routeThrough,
  rotateGroup,
} from "./graph.ts";
import { tappable, type LinkType } from "./registry.ts";
import { editProperties } from "./properties.ts";
import { challenges, Score } from "./challenges.ts";
import { player, profiles, current } from "./storage.ts";
import { download, maxProjectParts } from "./share.ts";
import { component, remix, readCover } from "./inventions.ts";
import {
  nameEditor,
  bindCover,
  coverImage,
  named,
  pictureChoice,
  importView,
  bindImport,
  shareView,
} from "./invention-view.ts";
import { environments } from "./animation.ts";
import { Recording } from "./replay.ts";
import "./style.css";
import "./workshop.css";
import "./awards.css";
import "./board-controls.css";
import "./quick-tray.css";
import "./connect.css";
import { traceLinks, traceAdvice, status as linkStatus } from "./trace.ts";
import type { Edge } from "./link-path.ts";
import {
  adjustments,
  adjusted,
  pairSheet,
  choices,
  partnerList,
  targetButton,
  positionTip,
} from "./connect-ui.ts";
import {
  boardHeader,
  closeBoardPanel,
  timeControls,
  toggleBoardPanel,
} from "./board-controls.ts";
import { btn as b, icon, home, esc } from "./icons.ts";
import {
  data,
  commitLibrary as writeLibrary,
  checkpoint,
  type Design,
} from "./storage.ts";
import { defs, part, type Part } from "./registry.ts";
import { levels, examples } from "./levels.ts";
import { experiments, miloExperiment } from "./machines-examples.ts";
import { programEditor, ProgramMonitor } from "./program-view.ts";
import { HintView } from "./hint-view.ts";
import { discoveries, type Discovery } from "./discoveries.ts";
import {
  discoveryBook,
  discoveryHelp,
  discoveryStamp,
} from "./discovery-view.ts";
import { exampleList, exampleHelp } from "./example-view.ts";
import { fitsBoard, History, bound, clamp } from "./builder.ts";
import { Run, dt } from "./physics.ts";
import { canvas, view, draw, acquireFocus, focusing } from "./render.ts";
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
  notice = $("#toast"),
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
let startingBest = 0;
let score = new Score(),
  branch: Design | undefined,
  originalHistory: History | undefined;
const held = new Map<number, number>();
const guide = new HintView();
const monitor = new ProgramMonitor();
function ids() {
  return pick.multi
    ? [...pick.ids]
    : pick.single && pick.single === selected()
      ? [editor.sel]
      : members(parts(), editor.sel);
}
function previewExample(block: Part[]) {
  const proposed = propose(parts(), block, editor.board);
  if (!proposed) return;
  const selection = parts().length;
  const picture = thumbnail(
    proposed,
    false,
    design.portrait,
    undefined,
    design.scale,
    design.frame,
    block.map((_, i) => selection + i),
  );
  return {
    picture,
    apply() {
      if (
        editor.run ||
        level() ||
        branch ||
        activeDiscovery ||
        design.challenge !== undefined ||
        game.hidden
      )
        return;
      modal.close();
      pairing = undefined;
      change(() => {
        clearSelection();
        stopPlacement(editor);
        editor.sel = selection;
        design.parts = proposed;
        for (const item of proposed.slice(selection))
          editorFx.signal("place", item);
      });
    },
  };
}
function stamp(block: Part[], center = false) {
  if (!block.length) return;
  if (center && parts().length + block.length > maxProjectParts)
    return toast("Not enough room. Try a smaller component or a new board.");
  const result = stampBlock(
    parts(),
    block,
    editor.board,
    center,
    level()?.stock,
    Date.now(),
  );
  if (!result)
    return toast(
      level()
        ? "You’ve used all of these. Move one or try Undo."
        : "These parts won’t fit. Try a larger board or a smaller set.",
    );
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
let incoming: Design | undefined;
modal.addEventListener("cancel", () => {
  incoming = undefined;
});
function share(d: Design) {
  show("Share creation", shareView(d));
  modal
    .querySelector("[data-act=export]")
    ?.addEventListener("click", () => download(d));
}
function storageError(message: string) {
  if (!modal.open) modal.showModal();
  modal.querySelector("[role=alert]")?.remove();
  const alert = document.createElement("p");
  alert.role = "alert";
  alert.textContent = message + " Storage is full or unavailable.";
  modal.prepend(alert);
  modal.scrollTop = 0;
}
function selectionKit() {
  return {
    ...component(design, ids()),
    title: "Assembly " + (data.kits.length + 1),
  };
}
function keepKit(d: Design) {
  if (!d.parts.length) return toast("Select at least one part");
  if (!commitLibrary({ kits: [...data.kits, d] }))
    return storageError("Component not saved.");
  toast("Saved to components. Open the library in the parts tray to add it.");
}
function components() {
  show(
    "Saved components",
    data.kits
      .map(
        (kit, i) =>
          '<div class="row">' +
          `<button class="wide kitItem" data-act="insert:${i}"><img src="${coverImage(kit)}" alt=""><span>${esc(kit.title)}</span></button>` +
          b("shareKit:" + i, "Share2", "Share component") +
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
  notice.textContent = s;
  clearTimeout(timer);
  timer = window.setTimeout(() => (notice.textContent = ""), 2300);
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
let theatre: Theatre | undefined;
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
  finishScore();
  editor.run = restored.r;
  if (activeDiscovery) {
    $("#stamp").replaceChildren();
    won = false;
  }
  editor.run.sound = sound;
  score = restored.score;
  showScore();
  editor.record = restored.rec;
  carry = 0;
  held.clear();
  refresh();
}
function editorFrame() {
  return frameRatio(canvas.clientWidth, canvas.clientHeight);
}
let freshBoard = false;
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
  freshBoard = !!options.fresh;
  activeExample = options.example;
  activeDiscovery = options.discovery;
  $("#draftStatus").hidden = true;
  analysisView.ghost = [];
  analysisView.follow = -1;
  analysisView.diagnostics = false;
  analysisView.vectors = false;
  notice.textContent = "";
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
  library = newSearch();
  pairing = undefined;
  editor.hitPoint = undefined;
  positions.clear();
  tray.replaceChildren();
  editor.repeat = false;
  editor.angleOffset = 0;
  editor.scroll = 0;
  collapsed = false;
  speed = 1;
  menu.hidden = true;
  menu.querySelector(".mechanism")?.remove();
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
  notice.textContent = "";
  editorFx.clear();
  if (editor.run && !branch && !reduceMotion.matches) {
    editorFx.rewind(editor.run.parts, parts(), editor.run.gone);
  }
  analysisView.follow = -1;
  editor.record = new Recording();
  finishScore();
  score = new Score();
  held.clear();
  clearSelection();
  if (branch && !editor.run) {
    design = branch;
    branch = undefined;
    history = originalHistory ?? new History();
    originalHistory = undefined;
    editor.sel = -1;
  }
  $("#score").textContent = "";
  $("#score").classList.remove("record");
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
  traceBox.hidden = !editor.run || !pick.tracing;
  editor.dirty = true;
  if (!editor.run || !won) $("#stamp").replaceChildren();
  if (!editor.run) {
    guide.clear();
    monitor.clear();
  }
  game.classList.toggle("focusMode", collapsed && !editor.run);
  $("#scenery").dataset.scene = String(environments.indexOf(data.environment));
  editor.ghost = undefined;
  // Rebuilding the toolbar should not interrupt a sequence of keyboard steps.
  const focus = document.activeElement;
  const keep = focus instanceof HTMLElement && focus.matches(":focus-visible");
  const action = keep ? focus.dataset.act : undefined;
  renderControls();
  if (keep && focus.id === "seek") $("#seek")?.focus({ preventScroll: true });
  if (action === "step" || action === "backstep" || action === "play")
    game.querySelector<HTMLElement>(`[data-act="${action}"]`)?.focus({ preventScroll: true });
}
let traySignature = "";
let library = newSearch();
let pairing: { source: Part; kind: string; placed?: Part } | undefined;
function overlapping() {
  const point = editor.hitPoint;
  return point && selected() === point.part
    ? partsHere(parts(), point.x, point.y, view.z)
    : [];
}
const positions = new Map<string, number>();
function switchTray(next: string) {
  positions.set(category, $("#tray")?.scrollLeft ?? editor.scroll);
  category = next;
  editor.scroll = positions.get(next) ?? 0;
  traySignature = "";
  tray.replaceChildren();
}
new ResizeObserver(() => bindPaging(tray)).observe(tray);

function renderControls() {
  if (!menu.hidden) {
    menu.innerHTML = home(
      !(data.volume || data.music || data.ambience || data.interfaceVolume),
    );
    return;
  }
  game.classList.toggle("running", !!editor.run && !paused);
  const p = selected(),
    l = level(),
    challenge = challenges[design.challenge ?? -1];
  if (pick.single !== p || pick.multi || editor.run) pick.single = undefined;
  if (!p && !editor.run && !pick.smart && !pick.multi) clearSelection();

  const experiment = activeExperiment();
  const goal =
    l?.goal ??
    challenge?.goal ??
    (!branch ? activeDiscovery?.goal : undefined) ??
    experiment?.question;
  $("header").innerHTML = boardHeader({
    title: design.title,
    goal,
    puzzle: l,
    running: !!editor.run,
    paused,
    copy: !!branch,
    canCopy: !l && !challenge && !branch,
    timelineHidden: !!data.timelineHidden,
    trails: !!data.trails,
    blueprint: !!data.blueprint,
    grid: !!data.grid,
    snap: !!data.snap,
    speedOptions: options([0.1, 0.25, 0.5, 1, 1.5, 2, 3, 4], speed, "×"),
  });
  if (p && !editor.run && !editor.kind) {
    if (pick.multi)
      $(".boardName strong").textContent = pick.ids.size + " selected";
    else {
      $(".boardName").innerHTML = selectionName(p, images);
      if (!l) {
        const starred = data.favorites.includes(p.kind);
        $(".boardName").insertAdjacentHTML(
          "beforeend",
          b(
            "starPart",
            "Star",
            starred ? "Remove from Favorites" : "Add to Favorites",
            starred ? "yellow" : "",
          ),
        );
        $("[data-act=starPart]").setAttribute("aria-pressed", String(starred));
      }
    }
  }
  $(".boardName").append(notice);
  if (!editor.run) {
    ($("[data-act=undo]") as HTMLButtonElement).disabled = !history.back.length;
    ($("[data-act=redo]") as HTMLButtonElement).disabled =
      !history.forward.length;
  }
  $("#tools").classList.toggle("low", !editor.run && !!p && p.y < 220);
  $("#tools").classList.toggle("timeBar", !!editor.run && paused);
  $("#tools").setAttribute("aria-label", editor.run ? "Timeline" : "Part tools");
  $("#tools").innerHTML =
    editor.run && paused
      ? data.timelineHidden
        ? ""
        : timeControls(editor.run.ticks, furthest)
      : editor.kind && !editor.run
        ? '<span class="armed">Place ' +
          defs[editor.kind].name +
          "</span>" +
          b("turnPreview", "RotateCw", "Rotate preview") +
          b("repeat", "Repeat", "Repeat", editor.repeat ? "on" : "", true) +
          b("deselect", "X", "Done", "", true)
        : pick.link
          ? '<span class="armed connectPrompt">' +
            linkName(p, pick.link) +
            " · Tap a highlighted part</span>" +
            b("ends", "Link", "Targets", "mint", true) +
            b("cancel", "X", "Cancel " + names[pick.link], "paper", true)
          : pick.multi
            ? (pick.ids.size
                ? `<span class="setCount">${pick.ids.size} selected</span>` +
                  b("group", "Group", "Group", "mint", true) +
                  b("copy", "Copy", "Duplicate", "", true) +
                  b("layout", "Grid2x2", "Arrange", "", true) +
                  (pick.ids.size === 2
                    ? b("pair", "Cable", "Connect pair", "mint", true)
                    : "") +
                  b("kit", "Save", "Save component", "", true) +
                  b("delete", "Trash2", "Delete")
                : "<span class=armed>Tap parts or drag a box</span>") +
              b("deselect", "X", "Done", "paper", true)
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
                  (left(p.kind) > 0
                    ? b("copy", "Copy", "Duplicate", "", true)
                    : "") +
                  b("adjust", "Move", "Adjust", "", true) +
                  b("props", "SlidersHorizontal", "Properties", "", true) +
                  (!l || design.level === -2 || design.level >= 5
                    ? b("connections", "Cable", "Connect parts", "mint", true)
                    : "") +
                  (!l
                    ? b("multi", "Layers", "Select multiple") +
                      b(
                        "arrangeBoard",
                        p.group && !pick.single ? "Grid2x2" : "Repeat",
                        p.group && !pick.single ? "Arrange" : "Repeat",
                        "",
                        true,
                      ) +
                      (p.group
                        ? b(
                            "scope",
                            "Move",
                            pick.single ? "Move together" : "Edit one part",
                            "",
                            true,
                          ) + b("ungroup", "Ungroup", "Ungroup", "", true)
                        : "")
                    : "") +
                  b("delete", "Trash2", "Delete") +
                  b("deselect", "X", "Done")
                : "";
  if (
    !editor.run &&
    !pick.multi &&
    !pick.link &&
    !p?.frozen &&
    !p?.locked &&
    p?.kind === "controller"
  ) {
    $("#tools").insertAdjacentHTML(
      "afterbegin",
      b("program:" + editor.sel, "Layers", "Program", "yellow", true),
    );
    $("#tools").scrollLeft = 0;
  }
  if (p && !editor.run && !pick.multi && !pick.link && !editor.kind) {
    const hits = overlapping();
    const tools = $("#tools");
    if (hits.length > 1)
      tools.insertAdjacentHTML(
        "afterbegin",
        b("overlap", "Layers", hits.length + " here", "yellow", true),
      );
    if (!p.frozen)
      tools
        .querySelector('[data-act="delete"]')!
        .insertAdjacentHTML(
          "beforebegin",
          b("partners", "Plus", "Try with", "paper", true),
        );
    if (pairing?.placed === p && parts().includes(pairing.source)) {
      const tip = positionTip(p, pairing.source);
      if (tip)
        tools.insertAdjacentHTML(
          "afterbegin",
          b("suggestPair", "Cable", "Connect pair", "mint", true),
        );
      if (!l) {
        const pair = pairOptions(parts(), [
          parts().indexOf(pairing.source),
          editor.sel,
        ]).find((o) => ["wire", "air", "tube", "drive"].includes(o.type));
        if (pair)
          tools.insertAdjacentHTML(
            "afterbegin",
            b("suggestPair", "Cable", "Connect pair", "mint", true),
          );
      }
    }
  }
  if (
    pick.adjust &&
    (!p ||
      p !== pick.adjust.part ||
      p.locked ||
      p.frozen ||
      editor.run ||
      pick.multi ||
      pick.link ||
      editor.kind)
  )
    pick.adjust = undefined;
  $("#tools").classList.toggle("adjusting", !!pick.adjust);
  if (pick.adjust) {
    $("#tools").classList.toggle("low", p.y < editor.board.height / 2);
    $("#tools").setAttribute("aria-label", "Adjust " + defs[p.kind].name);
    $("#tools").innerHTML = strip(pick.adjust, ids().length, data.snap);
  }
  const prompt = $("#hint");
  prompt.classList.toggle(
    "experimentPrompt",
    !!experiment || !!activeDiscovery,
  );
  prompt.textContent =
    p || editor.run || editor.kind
      ? ""
      : (goal ??
        (parts().length
          ? ""
          : "Drag a part here or tap a part, then tap the board"));
  if (prompt.textContent && (l || challenge)) {
    const tag = document.createElement("strong");
    tag.className = "missionTag";
    tag.innerHTML = challenge
      ? icon("Trophy") + " Challenge"
      : icon("Puzzle") +
        (design.level >= 0 ? " Puzzle " + (design.level + 1) : " Goal");
    prompt.prepend(tag);
  }
  if (pick.link && design.level !== 5)
    toast(pick.link === "air" ? "Drag violet to green or tap an air part" : fluidLink(pick.link) ? "Drag blue to green or tap a fitting" : "Drag gold to green or tap a target");
  if (design.level === 5)
    $("#score").textContent = editor.run ? "" : lesson(parts(), p, !!pick.link);
  if (!editor.run && branch)
    $("#score").textContent = "Paused copy · Save to keep this version";
  if (tray.hidden && !editor.run) revealTray();
  tray.hidden = !!editor.run;
  if (editor.run) {
    tray.innerHTML = "";
    return;
  }
  editor.scroll = $("#tray")?.scrollLeft ?? editor.scroll;
  const keys = l
    ? Object.keys(l.stock)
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
      : categoryParts(category, data);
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
    (!l || !collapsed
      ? b("browse", "Search", "Find", l ? "yellow stockFind" : "yellow", true)
      : "") +
    (collapsed
      ? ""
      : (!l
          ? `<select id="group" aria-label="Parts category">${options(groups, category)}</select>`
          : "") +
        b("prev", "ChevronLeft", "Previous parts", "scroll") +
        '<div id="tray">' +
        trayItems(keys, stock, editor.kind, images) +
        "</div>" +
        b("next", "ChevronRight", "More parts", "scroll")) +
    (!l ? b("kits", "Library", "Saved components") : "") +
    b("help", "CircleHelp", "How to play");
  if (!collapsed) {
    bindPaging(tray);
    $("#tray").scrollLeft = editor.scroll;
  }
}
let pairIds: number[] = [];
const traceBox = document.createElement("aside");
traceBox.id = "traceBox";
traceBox.hidden = true;
game.append(traceBox);
let traceTick = -1,
  traceRun: Run | undefined;
function traceAt(id: number) {
  const r = editor.run;
  if (!r) return;
  pick.tracing = true;
  pick.traceId = id;
  traceRun = r;
  traceTick = -1;
  pick.highlight = traceLinks(r.parts, id);
  traceBox.hidden = false;
  traceBox.classList.toggle("right", r.parts[id]?.x < editor.board.width / 2);
  traceBox.innerHTML =
    '<div class="row"><strong>Trace · ' +
    (r.parts[id] ? partLabel(r.parts, id) : "Tap a part") +
    "</strong>" +
    b("swapTrace", "RefreshCw", "Move Trace to other side") +
    b("traceOff", "X", "Close Trace") +
    "</div><p></p><section></section>";
  editor.dirty = true;
}
function updateTrace(r: Run) {
  if (traceRun !== r) traceAt(pick.traceId);
  if (traceTick >= 0 && Math.abs(r.ticks - traceTick) < 20 && !paused) return;
  traceTick = r.ticks;
  const id = pick.traceId;
  traceBox.querySelector("p")!.textContent =
    id < 0
      ? "Tap a part or line to follow it. Close Trace to use the machine."
      : traceAdvice(r, id, pick.highlight);
  const list = traceBox.querySelector("section")!;
  const rows = pick.highlight
    .map(
      (e) =>
        "<div>" +
        partLabel(r.parts, e.source) +
        " → " +
        partLabel(r.parts, e.link.to) +
        "<small>" +
        linkName(r.parts[e.source], e.link.type) +
        " · " +
        linkStatus(r, e) +
        "</small></div>",
    )
    .join("");
  if (list.innerHTML !== rows) list.innerHTML = rows;
}
function inspectLines(edges: Edge[]) {
  const [edge] = edges;
  if (edges.length === 1)
    return act("inspect:" + edge.source + ":" + edge.index);
  panel(
    "Choose a line",
    edges
      .map(({ source, index, link }) =>
        b(
          "inspect:" + source + ":" + index,
          "Route",
          linkName(parts()[source], link.type) +
            " · " +
            partLabel(parts(), source) +
            " → " +
            partLabel(parts(), link.to),
          "wide",
          true,
        ),
      )
      .join(""),
  );
}
let hitDrop: { x: number; y: number; from?: number } | undefined;
function chooseHits(ids: number[], x: number, y: number, from?: number) {
  hitDrop = { x, y, from };
  pick.smart = undefined;
  panel(
    "Choose a part",
    ids
      .map((i) =>
        targetButton(
          parts(),
          i,
          (pick.replacing || (pick.link ? "drop:" : "smart:")) + i,
        ),
      )
      .join(""),
  );
}
function panel(
  title: string,
  body: string,
  ref = selected(),
  interactive = false,
) {
  modal.close();
  const side = ref && ref.x < editor.board.width / 2 ? "" : "right";
  const low = ref && ref.y < editor.board.height * 0.52 ? " below" : "";
  modal.innerHTML =
    '<div class="row"><h2>' +
    title +
    "</h2>" +
    b("swapPanel", "RefreshCw", "Move panel to other side") +
    b("close", "X", "Close") +
    '</div><div class="connectPanel ' +
    side +
    low +
    '">' +
    body +
    "</div>";
  if (interactive) modal.show();
  else modal.showModal();
  modal.scrollTop = 0;
  editor.dirty = true;
}
function previewTarget(e: Event) {
  const item = (e.target as HTMLElement).closest<HTMLElement>("[data-preview]");
  const button = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
  const op = button?.dataset.act ?? "";
  if (item) {
    pick.preview = Number(item.dataset.preview);
    if (op.startsWith("smart:"))
      pick.suggestion = choices(
        parts(),
        editor.sel,
        pick.preview,
        allowedLink,
      )[0];
    editor.dirty = true;
  }
  if (op.startsWith("join:")) {
    pick.suggestion = choices(parts(), pairIds[0], pairIds[1], allowedLink)[
      Number(op.split(":")[1])
    ];
    editor.dirty = true;
  }
}
modal.addEventListener("focusin", previewTarget);
modal.addEventListener("pointerover", previewTarget);
modal.addEventListener("keydown", (e) => {
  const list = Array.from(
    modal.querySelectorAll<HTMLButtonElement>(
      ".connectPanel [data-preview] button",
    ),
  );
  if (list.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
    e.preventDefault();
    const current = list.indexOf(document.activeElement as HTMLButtonElement);
    list[
      current < 0
        ? 0
        : (current + (e.key === "ArrowDown" ? 1 : -1) + list.length) %
          list.length
    ].focus();
  }
});
modal.addEventListener("cancel", () => {
  if (!pick.tracing) pick.highlight = [];
  pick.suggestion = undefined;
  pick.replacing = "";
  pick.preview = -1;
  editor.dirty = true;
});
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
  if (mode === "puzzles") {
    show("Puzzle Workshop", puzzleShelf(data.stars, images));
    const jump = modal.querySelector<HTMLSelectElement>("#chapterJump")!;
    const jumpTo = (start: number) => {
      modal
        .querySelector<HTMLButtonElement>('[data-act="level:' + start + '"]')!
        .focus({ preventScroll: true });
      modal
        .querySelector("#chapter-" + start)!
        .scrollIntoView({ block: "start" });
    };
    jump.onchange = () => {
      if (jump.value !== "") jumpTo(Number(jump.value));
      jump.value = "";
    };
    const currentChapter = chapterFor(design.level);
    if (!game.hidden && currentChapter) jumpTo(currentChapter.start);
  } else if (mode === "examples") show("Example Machines", exampleList());
  else show("My Creations", galleryView(data));
}
function config() {
  show(
    "Settings",
    `<label>Workshop<select id="environment">${options(environments, data.environment)}</select></label>
 ${reduceMotion.matches ? "" : "<small>Put a marble above a bell. Press Play and watch the bottom edge for a visitor!</small>"}
 ${game.hidden ? b("players", "UserRound", esc(profiles[current]), "wide", true) : ""}
 ${!game.hidden && !editor.run && !level() && design.challenge === undefined && !branch ? `<label>Board size<select id="boardSize">${["Standard", "Large", "Extra large"].map((name, i) => '<option value="' + (1 + i * 0.5) + '" ' + ((design.scale ?? 1) === 1 + i * 0.5 ? "selected" : "") + ">" + name + "</option>").join("")}</select></label>${b("fitFrame", "Maximize", "Resize walls to fit", "wide", true)}<small>The view fits automatically. This moves the walls and floor. You can undo it.</small>` : ""}
 <label>Blueprint<input id="blueSetting" type="checkbox" ${data.blueprint ? "checked" : ""}></label>
 <label>Music<input type="range" id="music" min="0" max="1" step=".05" value="${data.music}"></label>
 <label>Ambience<input type="range" id="ambience" min="0" max="1" step=".05" value="${data.ambience}"></label>
 <label>Machine sounds<input type="range" id="volume" min="0" max="1" step=".05" value="${data.volume}"></label>
 <label>Interface sounds<input type="range" id="interfaceVolume" min="0" max="1" step=".05" value="${data.interfaceVolume}"></label>
 <details class="soundBench"><summary>Try the sounds</summary><p id="volumeHint" role="status" ${data.volume ? "hidden" : ""}>Turn up Machine sounds to listen.</p>
 <div>${["plank", "steel", "rubber", "spring", "drum", "snare", "gong", "cymbal", "chimes", "bell", "bubble", "balloon", "rocket", "glove", "cannon", "popgun", "dynamite", "laser", "cat", "mouse", "duck", "robot", "gear", "winch"].map((k) => '<button class="paper" data-act="listen:' + k + '"><img alt="" src="' + images[k] + '">' + defs[k].name + "</button>").join("")}</div>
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
function properties() {
  if (editor.run || !selected() || selected().locked || selected().frozen)
    return;
  editProperties(
    modal,
    design,
    editor.sel,
    ids(),
    editor.board,
    level() || activeDiscovery || design.challenge !== undefined
      ? 1
      : data.gravity,
    !!level(),
    allowedLink,
    (next, repeat) =>
      change(() => {
        design.parts = next;
        if (repeat) {
          clearSelection();
          editor.sel = -1;
        }
      }),
  );
}
function transition(el: Element, frames: Keyframe[], duration = 185) {
  if (reduceMotion.matches) return;
  for (const anim of el.getAnimations())
    if (anim.id === "workshop") anim.cancel();
  el.animate(frames, {
    duration,
    easing: "cubic-bezier(.2,.8,.3,1)",
    id: "workshop",
  });
}
function revealTray() {
  transition(tray, [
    { translate: "0 14px", opacity: 0.45 },
    { translate: "0 0", opacity: 1 },
  ]);
}
function simulate() {
  feedback(editor.run && !paused ? "reset" : "start");
  if (!editor.run) {
    if (!editor.record.playing) {
      editor.record = new Recording();
      furthest = 0;
      analysisView.follow = -1;
    }
    startingBest = data.best[design.challenge ?? -1] || 0;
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
    notice.textContent = "";
    if (editor.record.playing) toast("Replaying your machine");
    else if (parts().some((p) => p.kind === "tank" || p.kind === "basin"))
      toast("Tap a tank or fillable pool to open or close its drain");
    else if (parts().some((p) => p.kind === "diverter"))
      toast("Tap a diverter to change the arrow. Match each parcel to its bin.");
    else if (parts().some((p) => p.kind === "airvalve" || p.kind === "inflatable"))
      toast("Tap a valve to change the flow or a balloon to vent it");
    else if (parts().some((p) => p.kind === "tap"))
      toast("Tap a water tap to start or stop its stream");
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
  transition($("header [data-act=play] svg"), [
    { scale: ".9" },
    { scale: "1.045", offset: 0.7 },
    { scale: "1" },
  ]);
  if (paused && $("#seek"))
    transition($("#tools"), [{ opacity: 0.25 }, { opacity: 1 }]);
  else transition(canvas, [{ opacity: 0.76 }, { opacity: 1 }], 145);
}
function showScore() {
  const id = design.challenge;
  if (id === undefined) return;
  const meter = $("#score");
  const record = score.best > startingBest;
  const text = score.text(id, data.best[id] || 0, startingBest);
  if (meter.textContent !== text) {
    if (!meter.firstElementChild)
      meter.innerHTML = icon("Trophy") + "<span></span>";
    meter.lastElementChild!.textContent = text;
    meter.classList.toggle("record", record);
  }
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
    score.step(design.challenge, editor.run);
    if (paused || editor.run.ticks === 1 || editor.run.ticks % 12 === 0)
      showScore();
    if (editor.run.ticks % 120 === 0) finishScore();
  }
  const l = level();
  if (l && !won && l.win(editor.run)) {
    won = true;
    paused = true;
    const count = parts().length - l.setup.length,
      time = editor.run.ticks / 120;
    const { score, body, chapter } = puzzleResult(
      l,
      design.level,
      count,
      time,
      data.stars,
    );
    if (design.level >= 0)
      data.stars[design.level] = Math.max(score, data.stars[design.level] || 0);
    save();
    celebrate(score, chapter);
    refresh();
    show(chapter ? "Chapter complete!" : "It works!", body);
  }
}
function allowedLink(k: LinkType) {
  return (
    !level() ||
    design.level === -2 ||
    design.level >= 13 ||
    (design.level >= 5 && k === "wire")
  );
}
function connect(
  id: number,
  from?: number,
  end?: number,
  source = editor.sel,
  k = pick.link,
  tether = false,
) {
  const ps = parts();
  if (
    !k ||
    editor.run ||
    !ps[source] ||
    !ps[id] ||
    !editable(ps[source]) ||
    !allowedLink(k)
  )
    return;
  if (!tether && k === "rope" && reverseRope(ps, source, { type: k, to: id })) {
    [source, id] = [id, source];
    [from, end] = [end, from];
  }
  const p = ps[source];
  if (!targets(ps, p, k)(ps[id])) return toast(blocked(ps, p, ps[id], k));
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
    const link = p.links[p.links.length - 1],
      q = parts()[id];
    const start = fluidLink(k) ? port(p, true, lines(p).length - 1, k) : anchor(p, link.from);
    const finish = fluidLink(k) ? port(q, false) : anchor(q, link.end);
    editorFx.signal("connect", { ...p, ...start });
    editorFx.signal("connect", { ...q, ...finish });
    clearSelection();
    editor.sel = -1;
    feedback(
      k === "wire" ? "wire" : k === "rope" || k === "coil" ? "rope" : "snap",
    );
    toast(
      linkName(p, k) +
        " · " +
        partLabel(ps, source) +
        " → " +
        partLabel(ps, id),
    );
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
      if (pairing && !pairing.placed && pairing.kind === p.kind)
        pairing.placed = p;
      else pairing = undefined;
      editor.sel = parts().push(p) - 1;
      editorFx.signal("place", p);
      if (level() && left(p.kind) === 0)
        toast("Last " + defs[p.kind].name + " placed. Move it or use Undo.");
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
  if (op === "swapTrace") {
    traceBox.classList.toggle("right");
    return;
  }
  if (op === "swapPanel") {
    modal.querySelector(".connectPanel")?.classList.toggle("right");
    return;
  }
  if (pick.smart && modal.open && (op === "more" || op === "goal"))
    act("close");
  if (op === "more" || op === "goal") return toggleBoardPanel(op);
  closeBoardPanel();
  if (op === "guide" && p) {
    const board = onBoard(parts(), editor.sel);
    return partGuide(p.kind, images, {
      origin: "On your board",
      board,
      stock: level() ? left : undefined,
      partner:
        !editor.run && !level() && !p.locked && !p.frozen
          ? (k) => act("partner:" + k)
          : undefined,
    });
  }
  if (op === "info") {
    const filter =
      modal.querySelector<HTMLElement>(".filters .on")?.dataset.filter;
    const origin =
      filter === "All"
        ? (namedCategory(
            modal.querySelector<HTMLInputElement>(".find input")?.value ?? "",
          ) ?? filter)
        : filter;
    const find =
      modal.querySelector(".canChoose") &&
      !level() &&
      !editor.run &&
      !game.hidden;
    return partGuide(arg, images, {
      origin:
        origin ??
        (modal.querySelector(".shelf") ? "Part guides" : "Properties"),
      stock: level() ? left : undefined,
      choose: find ? (k) => act("choose:" + k) : undefined,
      preview:
        find && !branch && !activeDiscovery && design.challenge === undefined
          ? previewExample
          : undefined,
    });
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
  if (
    op === "adjustLine" &&
    !modal.querySelector<HTMLInputElement>("#lineLength")?.checkValidity() &&
    modal.querySelector("#lineLength")
  ) {
    modal.querySelector<HTMLInputElement>("#lineLength")!.reportValidity();
    return;
  }
  if (op === "watch" && recording) return toast("Finish recording first.");
  if (!pick.tracing) pick.highlight = [];
  pick.smart = undefined;
  pick.replacing = "";
  pick.suggestion = undefined;
  pick.preview = -1;
  editor.dirty = true;
  const fromWin = modal.open && !!modal.querySelector(".award");
  modal.close();
  switch (op) {
    case "program": {
      const board = parts()[i];
      if (
        board?.kind !== "controller" ||
        board.frozen ||
        board.locked ||
        (editor.run && (branch || level() || design.challenge !== undefined))
      )
        return;
      const running = !!editor.run;
      show("Program board", '<section class="programEditor"></section>');
      programEditor(modal, parts(), i, images, running, (program) => {
        if (running) reset();
        change(() => (board.program = program));
        if (running) simulate();
      });
      return;
    }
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
      incoming = undefined;
      return;
    case "home":
      traceBox.hidden = true;
      analysisView.ghost = [];
      notice.textContent = "";
      finishScore();
      branch = undefined;
      score = new Score();
      clearSelection();
      document.body.append(notice);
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
      return show("Invention Challenges", challengeShelf(data.best, images));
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
      incoming = undefined;
      show("Import a creation", importView());
      bindImport(modal, (d) => (incoming = d));
      return;
    case "receive":
    case "keepRemix": {
      if (!incoming) return;
      const original = incoming;
      if (
        op === "keepRemix" &&
        !commitLibrary({
          saves: [{ ...original, id: Date.now() }, ...data.saves],
        })
      )
        return storageError("Original not saved. Your draft is unchanged.");
      incoming = undefined;
      start(op === "receive" ? original : remix(original));
      toast(
        op === "receive"
          ? "Opened " + original.title
          : "Original saved. Try changing one part in your copy.",
      );
      return;
    }
    case "keepKit": {
      const d = i >= 0 ? named(modal, data.saves[i]) : incoming;
      if (d) keepKit(component(d));
      if (!modal.open) incoming = undefined;
      return;
    }
    case "export":
      return;
    case "share":
      return share(named(modal, i >= 0 ? data.saves[i] : design));
    case "shareKit":
      return share(i >= 0 ? data.kits[i] : named(modal, selectionKit()));
    case "favSave":
      return gallery(i, { type: "favorite" });
    case "folder":
      return gallery(i, {
        type: "folder",
        value: ($("#folderName") as HTMLInputElement).value,
      });
    case "remix":
      start(remix(data.saves[i]));
      toast("Your original is safe. Save this copy to keep both.");
      return;
    case "previewSave": {
      const d = data.saves[i];
      show(
        esc(d.title),
        '<img class="layoutPreview" alt="Motion preview"><p>Five seconds of automatic motion.</p>' +
          b("manage:" + i, "ChevronLeft", "Back", "wide", true),
      );
      previewRun(
        d,
        d.puzzle || d.challenge !== undefined ? 1 : data.gravity,
        dimensions(d.portrait, d.scale, d.frame),
        modal.querySelector("img")!,
      );
      return;
    }
    case "manage":
      show("Manage creation", manageView(data.saves[i], i));
      return bindCover(modal, data.saves[i]);
    case "rename":
      return gallery(i, {
        type: "rename",
        cover: pictureChoice(modal),
        value: modal.querySelector("input")!.value,
      });
    case "clone":
      return gallery(i, { type: "duplicate", id: Date.now() });
    case "timeline":
      data.timelineHidden = !data.timelineHidden;
      save();
      refresh();
      $(
        data.timelineHidden
          ? "header [data-act=more]"
          : "#tools [data-act=timeline]",
      ).focus({ preventScroll: true });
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
      if (!level() && library.group !== category)
        library = { ...newSearch(), group: category, details: library.details };
      show("Parts library", "");
      catalogue(
        modal,
        images,
        () => {
          save();
          refresh();
        },
        false,
        library,
        level() ? Object.keys(level().stock) : undefined,
        left,
      );
      return;
    case "starPart":
      if (!p || level() || editor.run) return;
      toggleFavorite(p.kind);
      save();
      break;
    case "overlap":
      return show(
        "Choose a part",
        overlapping()
          .map((j) => {
            const q = parts()[j];
            return `<button class="pairing" data-act="pickHere:${j}"><img src="${images[q.kind]}" alt=""><span>${defs[q.kind].name} · ${j + 1}${q.frozen ? " · Locked" : ""}</span></button>`;
          })
          .join(""),
      );
    case "pickHere":
      if (!overlapping().includes(i)) return;
      notice.textContent = "";
      editor.sel = i;
      editor.hitPoint!.part = parts()[i];
      editorFx.signal("select", selected());
      break;
    case "partners":
      return show(
        "Try with " + defs[p.kind].name,
        suggestions(p.kind, images, left),
      );
    case "positionHelp":
      if (p && pairing)
        return panel(
          "Try this",
          "<p>" + positionTip(p, pairing.source) + "</p>",
        );
      return;
    case "suggestPair":
      if (
        level() ||
        !pairing ||
        pairing.placed !== p ||
        !parts().includes(pairing.source)
      )
        return;
      pick.multi = true;
      pick.ids = new Set([parts().indexOf(pairing.source), editor.sel]);
      refresh();
      return act("pair");
    case "partner":
    case "choose":
      if (!Object.hasOwn(defs, arg) || !(left(arg) > 0)) return;
      pairing = op === "partner" ? { source: p, kind: arg } : undefined;
      feedback("pickup");
      clearSelection();
      editor.sel = -1;
      editor.kind = arg;
      editor.angleOffset = 0;
      editor.repeat = false;
      if (!level()) {
        const fromFind =
          library.group === "All"
            ? (namedCategory(library.query) ?? "All")
            : library.group;
        const target = op === "choose" ? fromFind : category;
        const next = categoryParts(target, data).includes(arg)
          ? target
          : defs[arg].group;
        if (next !== category) switchTray(next);
        if (op === "choose") {
          if (next !== fromFind)
            library = { ...newSearch(), details: library.details };
          library.group = next;
        }
      }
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
    case "traceLive":
      return traceAt(-1);
    case "traceOff":
      pick.tracing = false;
      pick.traceId = -1;
      pick.highlight = [];
      traceBox.hidden = true;
      traceRun = undefined;
      editor.dirty = true;
      return;
    case "tracePath":
    case "moveStart":
    case "moveEnd":
    case "replaceStart":
    case "replaceEnd":
    case "adjustLine":
    case "inspect":
    case "wind":
    case "detach": {
      const index = Number(key.split(":")[2]),
        ps = parts(),
        l = ps[i]?.links?.[index];
      if (!l || editor.run) return;
      const title = linkName(ps[i], l.type);
      const can = editable(ps[i]) && allowedLink(l.type);
      const code = i + ":" + index;
      if (op === "adjustLine" && can) {
        const result = adjusted(modal, l);
        if (!result)
          return panel(title, adjustments(ps, i, l, "adjustLine:" + code));
        return change(() => {
          ps[i].links![index] = result;
          toast("Connection updated");
        });
      }
      if (op === "tracePath") {
        pick.highlight = traceLinks(ps, l.to);
        return panel(
          "Trace",
          pick.highlight
            .map((e) =>
              b(
                "inspect:" + e.source + ":" + e.index,
                "Route",
                linkName(ps[e.source], e.link.type) +
                  " · " +
                  partLabel(ps, e.source) +
                  " → " +
                  partLabel(ps, e.link.to),
                "wide",
                true,
              ),
            )
            .join("") +
            b("inspect:" + code, "ChevronLeft", "Back", "wide paper", true),
          ps[l.to],
        );
      }
      const start = op === "moveStart" || op === "replaceStart";
      if (can && (op === "replaceStart" || op === "replaceEnd")) {
        const id = Number(key.split(":")[3]);
        if (!replacements(ps, i, index, start).includes(id)) return;
        return change(() => {
          moveLink(ps, i, index, start, id);
          toast("Connection moved · Undo to restore");
        });
      }
      if (can && (op === "moveStart" || op === "moveEnd")) {
        const options = replacements(ps, i, index, start);
        pick.smart = new Map(options.map((id) => [id, "Move here"]));
        pick.replacing = (start ? "replaceStart:" : "replaceEnd:") + code + ":";
        pick.highlight = [{ source: i, index, link: l }];
        return panel(
          start ? "Move start" : "Move end",
          "<p>Tap a highlighted part or pick one below. The old line stays until you choose.</p>" +
            (options
              .map((id) =>
                targetButton(
                  ps,
                  id,
                  (start ? "replaceStart:" : "replaceEnd:") + code + ":" + id,
                ),
              )
              .join("") ||
              "<p>No other compatible part. Add one and try again.</p>") +
            b("inspect:" + code, "ChevronLeft", "Cancel", "wide paper", true),
          ps[start ? i : l.to],
          true,
        );
      }
      if (op === "wind" && can && reverseRope(ps, i, l))
        return change(() => {
          flipRope(ps, i, index);
          toast("Rope starts at " + partLabel(ps, l.to));
        });
      if (op === "detach" && can)
        return change(() => {
          ps[i].links!.splice(index, 1);
          toast(title + " removed · Undo to restore");
        });
      pick.highlight = [{ source: i, index, link: l }];
      return panel(
        title,
        "<p>" +
          partLabel(ps, i) +
          " → " +
          partLabel(ps, l.to) +
          "</p>" +
          b("tracePath:" + code, "Route", "Trace", "wide mint", true) +
          (can
            ? (reverseRope(ps, i, l)
                ? b(
                    "wind:" + code,
                    "RefreshCw",
                    "Use winding end",
                    "wide mint",
                    true,
                  )
                : "") +
              b(
                "moveStart:" + code,
                "ChevronLeft",
                "Move start",
                "wide",
                true,
              ) +
              b("moveEnd:" + code, "ChevronRight", "Move end", "wide", true) +
              adjustments(ps, i, l, "adjustLine:" + code) +
              b("detach:" + code, "X", "Disconnect", "wide paper", true)
            : "<p>This connection is locked.</p>"),
        ps[i],
      );
    }
    case "drop": {
      if (!hitDrop || !pick.link) return;
      const { from, x, y } = hitDrop;
      return connect(
        i,
        from,
        from === undefined
          ? undefined
          : snapSocket(parts()[i], pick.link, x, y),
      );
    }
    case "smart": {
      if (!p || editor.run || !parts()[i] || i === editor.sel) return;
      pairIds = [editor.sel, i];
      pick.preview = i;
      pick.suggestion = choices(parts(), editor.sel, i, allowedLink)[0];
      return panel(
        "Connect pair",
        b("connections", "ChevronLeft", "Choose another", "wide", true) +
          pairSheet(parts(), editor.sel, i, allowedLink),
        parts()[i],
      );
    }
    case "tether": {
      const target = Number(key.split(":")[2]);
      if (pairIds.includes(i) && pairIds.includes(target))
        return connect(target, undefined, undefined, i, "rope", true);
      return;
    }
    case "ends": {
      const accepts = targets(parts(), p, pick.link!);
      return panel(
        "Connect to",
        parts()
          .map((q, j) =>
            accepts(q) ? targetButton(parts(), j, "end:" + j) : "",
          )
          .join(""),
      );
    }
    case "end":
      return connect(i);
    case "pair":
      if (level() || editor.run || ids().length !== 2) return;
      pairIds = ids();
      pick.suggestion = choices(
        parts(),
        pairIds[0],
        pairIds[1],
        allowedLink,
      )[0];
      return panel(
        "Connect pair",
        pairSheet(parts(), pairIds[0], pairIds[1], allowedLink),
      );
    case "join": {
      if (editor.run || !pairIds.includes(editor.sel)) return;
      const option = choices(parts(), pairIds[0], pairIds[1], allowedLink)[i];
      if (option)
        return connect(
          option.target,
          undefined,
          undefined,
          option.source,
          option.type,
        );
      return;
    }
    case "connections": {
      if (!p || editor.run || !editable(p)) return;
      const rows = (pick.smart = partnerList(parts(), editor.sel, allowedLink));
      const targets = Array.from(rows, ([id, caption]) =>
        targetButton(parts(), id, "smart:" + id, caption),
      );
      const head =
        "<p>Tap a partner on the board or choose a link below.</p>" +
        targets.slice(0, 3).join("") +
        (targets.length > 3
          ? "<details><summary>More partners (" +
            (targets.length - 3) +
            ")</summary>" +
            targets.slice(3).join("") +
            "</details>"
          : "");
      return panel(
        partLabel(parts(), editor.sel),
        head +
          linkMenu(p, parts(), !allowedLink("rope")) +
          b("partners", "Plus", "Try with", "wide", true),
        p,
        true,
      );
    }
    case "series":
      if (editor.run || !p || p.frozen || p.locked) return;
      return change(() => {
        if (!routeThrough(parts(),editor.sel,i)) return;
        feedback("wire");
        toast("Power now runs through the control");
      });
    case "link":
      pick.link = arg as LinkType;
      break;

    case "cancel":
      clearSelection();
      break;
    case "unlock":
      return change(() => (p.frozen = false));
    case "toggleMember":
      if (!pick.multi || !parts()[i]) return;
      toggleMembers(parts(), i);
      editor.sel = [...pick.ids][0] ?? -1;
      break;
    case "scope":
      if (!p?.group || level() || editor.run) return;
      pick.single = pick.single ? undefined : p;
      break;
    case "multi":
      pick.multi = true;
      pick.ids = new Set(members(parts(), editor.sel));
      if ([...pick.ids].some((j) => parts()[j].locked || parts()[j].frozen)) {
        clearSelection();
        return toast("Unlock the group before selecting it.");
      }
      toast("Tap parts or drag a box. Drag a selected part to move the set.");
      break;
    case "group":
      if (pick.ids.size < 2) return toast("Select at least two parts");
      return change(() => {
        let g = Date.now();
        while (parts().some((q) => q.group === g)) g++;
        ids().forEach((id) => (parts()[id].group = g));
        clearSelection();
      });
    case "ungroup":
      return change(() => {
        members(parts(), editor.sel).forEach((id) => delete parts()[id].group);
        clearSelection();
      });
    case "kit": {
      const kit = selectionKit();
      show(
        "Save component",
        nameEditor(kit, "Component name") +
          b("storekit", "Save", "Save component", "wide mint", true) +
          b("shareKit", "Share2", "Share selection", "wide", true),
      );
      bindCover(modal, kit);
      return;
    }
    case "storekit":
      keepKit(named(modal, selectionKit()));
      if (!modal.open) clearSelection();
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
      if (!level() || editor.run) return;
      return show(
        "Start this puzzle over?",
        "<p>You’ll go back to the starting board. The parts you added will go back in the tray." +
          (customStart ? "" : " You keep your stars.") +
          "</p>" +
          b("close", "ChevronLeft", "Keep building", "wide mint", true) +
          b("startOver", "Eraser", "Start over", "wide", true),
      );
    case "startOver":
      if (!level() || editor.run) return;
      if (customStart) return start(customStart);
      return act("level:" + design.level);
    case "example":
      start({ ...examples[i], level: -1 }, { example: i });
      if (examples[i].title === "Construction crane")
        toast("Press Play to lift. The top toggle changes direction. The bottom one holds the crate.");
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
        nameEditor({
          ...design,
          title:
            design.title === "Creative Workshop"
              ? "Machine " + (data.saves.length + 1)
              : design.title,
        }) +
          b("store", "Save", "Save creation", "wide mint", true) +
          b("share", "Share2", "Share file or code", "wide", true) +
          (design.challenge === undefined
            ? b("makePuzzle", "Puzzle", "Create a puzzle", "wide", true)
            : ""),
      );
      bindCover(modal, design);
      modal.querySelector("input")!.select();
      return;
    case "makePuzzle": {
      const goals = Object.keys(objectives).filter((k) =>
        parts().some((q) => q.kind === k),
      ) as (keyof typeof objectives)[];
      if (!goals.length)
        return show(
          "Add a target",
          "<p>Give your puzzle a goal. Add a bell, light bulb, balloon, glass panel, cat, bucket, basket or delivery bin.</p>",
        );
      const { title, cover } = named(modal, design);
      show(
        "Create a puzzle",
        `<input type="text" aria-label="Puzzle title" maxlength="50" id="puzzleTitle" value="${esc(title)}"><label>Goal<select id="objective">${goals.map((k) => '<option value="' + k + '">' + objectives[k] + "</option>").join("")}</select></label><label>Parts star · Most parts to add<input type="number" id="par" value="3" min="1" max="100"></label><label>Time star · Seconds to finish<input type="number" id="bonus" value="10" min="1" max="120"></label><p>The starting parts stay locked. Choose which parts players can add. Set a number to 0 to leave that part out. Can you earn both bonus stars?</p>` +
          supplies(images) +
          b("savePuzzle", "Puzzle", "Save and test", "wide mint", true),
      );
      bindSupplies(modal);
      $("#puzzleTitle").dataset.cover = JSON.stringify(cover);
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
          '<p id="ruleError" role="alert">Choose at least one part. Use whole numbers only. Allow 1 to 100 parts of each kind. Set the parts star from 1 to 100 and the time star from 1 to 120 seconds.</p>',
        );
        modal.scrollTop = modal.scrollHeight;
        return;
      }
      const d = {
        title: get("puzzleTitle").trim() || "My puzzle",
        cover: readCover(JSON.parse($("#puzzleTitle").dataset.cover!)),
        remixOf: design.remixOf,
        parts: structuredClone(parts()),
        level: -1,
        portrait: design.portrait,
        scale: design.scale,
        frame: design.frame,
        puzzle,
      };
      if (!commitLibrary({ saves: [{ ...d, id: Date.now() }, ...data.saves] }))
        return storageError("Puzzle not saved.");
      return start(d);
    }
    case "store": {
      const next = named(modal, design);
      const snapshot = { ...structuredClone(next), id: Date.now() };
      const changes = {
        saves: [snapshot, ...data.saves],
        ...(data.draft === design ? { draft: next } : {}),
      };
      if (!commitLibrary(changes)) return storageError("Creation not saved.");
      design = next;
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
    case "clue": {
      const challenge = challenges[design.challenge ?? -1];
      return show(
        "Need a hint?",
        "<p>" +
          (challenge?.goal ?? level().goal) +
          "</p><p>" +
          (challenge?.hint ??
            levels[design.level]?.hint ??
            "Press Play and watch where the machine stops. Press Reset and try moving one part.") +
          "</p>" +
          b("close", "Lightbulb", "Try it", "wide mint", true),
      );
    }
    case "help": {
      const challenge = !game.hidden && challenges[design.challenge ?? -1];
      return show(
        "How to play",
        (!game.hidden && !branch && activeExample !== undefined
          ? exampleHelp(activeExample, parts())
          : "") +
          (activeDiscovery && !branch
            ? discoveryHelp(activeDiscovery) +
              b("book", "BookOpen", "Discovery Book", "wide mint", true)
            : "") +
          (level() && !game.hidden
            ? `<p>${level().goal}</p><p>You earn one star for solving the puzzle. You can earn either bonus star or both.</p><p>Parts star · Add up to ${level().par} ${level().par === 1 ? "part" : "parts"}.<br>Time star · Finish within ${level().bonus} ${level().bonus === 1 ? "second" : "seconds"} of Play.</p><p>Press Reset to try again with your changes. Choose Start over to clear them.</p>`
            : "") +
          (challenge
            ? `<p><b>${challenge.title}</b> · ${challenge.goal}</p><p>${challenge.scoring}</p><p>Press Reset to change your design and try again. You keep your best score.</p>`
            : "") +
          (challenge || (level() && !game.hidden && design.level >= 0)
            ? b("clue", "Lightbulb", "Show me a hint", "wide", true)
            : "") +
          b("partBook", "BookOpen", "Part guides", "wide paper", true) +
          "<p>If a Hint button appears during Play, tap it to see which part to try changing. Tap × or press Escape to hide the hint.</p>" +
          `<p><b>Adjust</b> · Pick a part and tap Adjust. Hold an arrow to move it. Try Size, keep the left end still, then turn the ramp around that end. Guides help parts line up. Use Connect parts to add a wire or rope.</p><p><b>Factory Works</b> · Place a Parcel feeder above a Delivery bin and press Play. Match the label shapes. Connect the bin to a Batch counter with a Signal wire.</p><p><b>Air Works</b> · Add an Air compressor and an Inflatable balloon. Choose Connect parts → Air hose on the compressor, then tap the balloon. Press Play and tap the balloon to vent it.</p><p>1. Drag a part onto the board, or tap a part and then tap to place it. Swipe sideways to explore the tray.</p><p>2. Select a part. Drag ↻ to turn or ↔ to resize along the arrow. The handles switch sides near a wall. Press Escape or tap Cancel drag with another finger to go back. The gold pin holds the part still during Play.</p><p>3. Press Play or Space. Pause to step back or forward on the timeline. Resume keeps going. Reset returns to your build. Start over clears your puzzle attempt. Use Goal to check your task during Play. Open More for replays, motion trails and paused tools.</p><p>Try a marble above a tilted plank. Air jets blow upward, magnets pull steel, and fast impacts break glass.</p><p>4. Choose Power in the tray. Put down a battery and a bulb. Select either part, choose Connect parts, tap the other part and confirm Power wire. Tap a line to trace, move or disconnect it. During Play or Pause choose More → Trace connections, then tap a part. Close Trace before using switches. Add a blue Signal wire from a timer to make it blink. Press Play to see it glow. To control it, replace the direct wire with Battery → Toggle → Bulb. Hold a Button in the same position for a short burst. Connect a generator or solar panel to refill the battery.</p><p>Find water parts in Effects. Place a Water pump and Water nozzle. Select the pump, choose Connect parts → Water tube or Flexible hose, then tap the nozzle. Try a T-junction for two streams. Fill a Water tank from above and tap it in Play to drain it. Use Overflow tube to catch extra drops.</p><p>Try Refill station in Example Machines. Turn on Auto-fill in a pump’s Properties and run a hose straight to a tank. In Power, place a Water level sensor inside the tank and wire it to a bell. A Water contact lets battery power through when wet. Only try this in the game.</p><p>Try Freight elevator. Connect a Water pump to a Pressure gauge, then the gauge to a Hydraulic lift. Move the pump higher for more pressure. A larger Piston area under Advanced lifts more but travels more slowly. Stop the flow to lower the plate.</p><p>Try Blueprint in Settings to inspect sizes. Choose a link, then drag from gold to green to set the attachment points. Select the source and drag the gold handle vertically to change rope length. Properties also offers flexible ropes, spring damping and socket positions.</p><p>Choose Find or press / to look up parts, collections and connections. Try Robotics or Water Works. Each number counts matching parts. Choose All to search across categories. Turn on Details for short descriptions. Tap a selected part’s name for its guide or choose Try with for a partner. Choose Repeat in the tray to place parts one at a time. Choose Repeat on a board part to preview a pattern. R turns the preview. Hold Alt to bypass snapping.</p><p>Use Select multiple, then tap parts or drag a box around them. Drag a selected part to move the set. Hold Shift and press ] to add parts with the keyboard. Try Arrange to line up bottoms and match gaps together. Group keeps parts together after Done. Try Connect pair with two parts. Arrange or repeat shows you how a change will look. Save a selection as a component or share it with a friend. Find saved components with the library button. In My Creations, import a file or code and choose Keep original &amp; remix to experiment on a copy. Try touching gears to a motor or linking parts with a spring.</p><p>R rotates · Delete removes · Ctrl/⌘ Z undoes · Wheel zooms · Drag empty space to pan.</p>` +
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
    }
    case "branch":
      if (
        !paused ||
        !editor.run ||
        level() ||
        design.challenge !== undefined ||
        branch
      )
        return;
      analysisView.follow = -1;
      originalHistory = history;
      branch = design;
      editor.run!.parts.forEach((p, i) => {
        captureMotion(p, editor.run!.bodies[i]);
        // A paused copy restarts the pour cycle at its resting angle.
        const store = editor.run!.reservoirs.stores.get(i);
        if (p.kind === "tipper" && store?.cycle)
          p.a = (store.angle * 180) / Math.PI;
      });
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
    case "watch": {
      if (!editor.run || !furthest)
        return toast("Press Play to record a few moments first.");
      const award = fromWin ? modal.innerHTML : undefined;
      seekID++;
      paused = true;
      carry = 0;
      refresh();
      theatre = new Theatre(
        parts(),
        editor.run.engine.gravity.y,
        editor.board,
        editor.record.events,
        furthest,
        reduceMotion,
        () => {
          theatre = undefined;
          refresh();
          if (award) {
            modal.innerHTML = award;
            modal.showModal();
          } else $("header [data-act=more]").focus();
        },
      );
      return;
    }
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
        "Board resized · " + editor.board.width + " × " + editor.board.height,
      );
      break;
    }
    case "grid":
      data.grid = data.grid ? 0 : 20;
      if (!data.grid && data.snap)
        toast("Grid hidden. Snap is still on. Tap the magnet to turn it off.");
      save();
      break;
    case "snap":
      data.snap = !data.snap;
      if (data.snap && !data.grid) data.grid = 20;
      save();
      break;
    case "collapse":
      collapsed = !collapsed;
      revealTray();
      break;
    case "prev":
    case "next":
      pageParts($("#tray"), op === "prev" ? -1 : 1, !reduceMotion.matches);
      return;
    case "undo":
    case "redo": {
      const before = parts();
      design.parts = history.move(before, op === "redo");
      editorFx.history(before, design.parts);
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
    }
    case "deselect":
      pairing = undefined;
      clearSelection();
      editor.sel = -1;
      stopPlacement(editor);
      break;
    case "adjust":
      if (
        p &&
        !p.locked &&
        !p.frozen &&
        !editor.run &&
        !pick.multi &&
        !pick.link
      ) {
        pick.adjust = settings(p);
        refresh();
        $("#tools [data-adjust=move]").focus({ preventScroll: true });
      }
      return;
    case "rotate":
      return change(() => {
        if (
          !(pick.adjust?.mode === "turn"
            ? adjustTurn(parts(), ids(), p, 15, pick.adjust, editor.board)
            : rotateGroup(parts(), ids(), p, 15, editor.board))
        )
          return toast(
            "That turn won't fit. Try a smaller angle in Properties.",
          );
        feedback("turn");
        editorFx.signal("turn", p);
      });
    case "pin":
      return change(() => (p.fixed = !p.fixed));
    case "copy":
      return stamp(copySelection(parts(), ids()));
    case "delete":
      feedback("remove");
      return removeSelection();
    case "arrangeBoard":
    case "layout": {
      const chosen = ids();
      if (!chosen.length || level() || editor.run) return;
      show(
        "Arrange & repeat",
        layoutControls(
          chosen.map((j) => parts()[j]),
          editor.board,
        ),
      );
      bindLayout(modal, design, chosen, editor.board);
      return;
    }
    case "applyLayout":
    case "pattern": {
      if (!ids().length || level() || editor.run) return;
      const result = proposeLayout(modal, design, ids(), editor.board);
      const proposal = result.parts;
      if (!proposal) return toast(result.message);
      return change(() => {
        design.parts = proposal;
        if (op === "pattern") {
          clearSelection();
          editor.sel = -1;
        }
      });
    }
    case "props":
      return properties();
  }
  refresh();
}
for (const name of ["pointerdown", "focusin"]) {
  document.addEventListener(name, (event) => {
    if (event.target instanceof Element && !event.target.closest(".boardDisclosure"))
      closeBoardPanel();
  });
}
document.addEventListener("click", (e) => {
  const el = (e.target as HTMLElement).closest<HTMLElement>("[data-act]");
  const item = (e.target as HTMLElement).closest<HTMLElement>("[data-kind]");
  if (item && e.detail === 0) {
    if (modal.open) return;
    editor.sel = -1;
    if (editor.kind !== item.dataset.kind) stopPlacement(editor);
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
        const preview: Record<string, string> = {
          dynamite: "blast",
          cat: "mrrp",
          mouse: "squeak",
          duck: "quack",
          robot: "pip",
          gear: "gearTick",
          winch: "ratchetLoop",
        };
        if (["plank", "steel", "rubber"].includes(key))
          sound(key, 1, undefined, 2);
        else sound(preview[key] ?? key, key === "winch" ? 0.45 : 1);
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
      if (analysisView.follow >= 0) acquireFocus();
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
      switchTray(el.value);
      library = { ...newSearch(), group: category, details: library.details };
      if (category === "Recent" && !data.recent.length)
        toast("Place a part to add it to Recent");
      if (category === "Favorites" && !data.favorites.length)
        toast("Star parts in the search library");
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
  chooseMember: (hits) =>
    show(
      "Choose a part",
      hits
        .map((j) =>
          b(
            "toggleMember:" + j,
            "Layers",
            (pick.ids.has(j) ? "Remove " : "Add ") +
              defs[parts()[j].kind].name +
              " · " +
              (j + 1),
            "wide",
            true,
          ),
        )
        .join(""),
    ),
  inspectLines,
  traceAt,
  chooseHits,
  smart: (id) => act((pick.replacing || "smart:") + id),
  place,
  commit: commitEdit,
  restore: (ps) => {
    design.parts = ps;
    if (pick.single) pick.single = selected();
    if (pick.adjust) pick.adjust.part = selected();
  },
  refresh,
  toast,
});
const adjustment = bindAdjust($("#tools"), {
  parts,
  ids,
  board: () => editor.board,
  commit: commitEdit,
  refresh,
  dirty: () => (editor.dirty = true),
  toast,
  busy: () => pointerInput.active || !!editor.run,
});
window.addEventListener("keydown", (e) => {
  if (adjustment.active) {
    if (e.key === "Escape") adjustment.cancel();
    return;
  }
  if (theatre) return theatre.key(e);
  if (document.querySelector(".partGuide[open]")) return;
  if (modal.open) {
    if (e.key === "Escape" && pick.smart) return act("close");
    if (
      e.key === "Enter" &&
      e.target instanceof HTMLInputElement &&
      modal.querySelector("[data-act=store]")
    )
      act("store");
    return;
  }
  if (e.key === "Escape" && pointerInput.active) {
    e.preventDefault();
    pointerInput.cancel();
    return;
  }
  if (e.key === "Escape" && closeBoardPanel(true)) return;
  if (e.key === "Escape" && pick.adjust) {
    pick.adjust = undefined;
    refresh();
    $("#tools [data-act=adjust]").focus({ preventScroll: true });
    return;
  }
  if (
    game.hidden ||
    pointerInput.active ||
    e.target instanceof HTMLInputElement
  )
    return;
  if (
    e.target instanceof HTMLSelectElement &&
    (e.target.closest(".adjustRow") || e.key.startsWith("Arrow"))
  )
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
    if (pick.tracing) return act("traceOff");
    if (guide.target !== undefined) return act("machineHint");
    act(editor.run ? "reset" : "deselect");
    return;
  }
  if (editor.run) return;
  if (k === "/" && (!level() || Object.keys(level().stock).length > 4)) {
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
  if (
    e.shiftKey &&
    !level() &&
    p &&
    !p.frozen &&
    !pick.link &&
    (k === "[" ||
      k === "]" ||
      e.code === "BracketRight" ||
      e.code === "BracketLeft")
  ) {
    e.preventDefault();
    const direction = k === "[" || e.code === "BracketLeft" ? -1 : 1;
    const chosen = new Set(pick.multi ? ids() : members(parts(), editor.sel));
    if ([...chosen].some((i) => parts()[i].locked || parts()[i].frozen))
      return toast("Unlock the group before selecting it.");
    const ps = parts();
    const start = [...chosen].at(-1) ?? editor.sel;
    for (let step = 1; step < ps.length; step++) {
      const next = (start + step * direction + ps.length) % ps.length;
      if (chosen.has(next) || ps[next].locked || ps[next].frozen) continue;
      const block = members(ps, next);
      if (block.some((i) => ps[i].locked || ps[i].frozen)) continue;
      pick.multi = true;
      block.forEach((i) => chosen.add(i));
      pick.ids = chosen;
      toast(defs[ps[next].kind].name + " added · " + chosen.size + " selected");
      refresh();
      return;
    }
    return toast("All available parts selected");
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
        if (
          pick.adjust?.mode === "move" &&
          ((pick.adjust.axis === "x" && ["arrowup", "arrowdown"].includes(k)) ||
            (pick.adjust.axis === "y" &&
              ["arrowleft", "arrowright"].includes(k)))
        )
          return;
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
new ResizeObserver(() => {
  editor.dirty = true;
  // Only a pristine new board can change shape. Even an empty Undo state
  // can contain parts in Redo that depend on the original walls.
  if (
    !freshBoard ||
    game.hidden ||
    collapsed ||
    editor.run ||
    branch ||
    parts().length ||
    history.back.length ||
    history.forward.length ||
    !canvas.clientWidth ||
    !canvas.clientHeight
  )
    return;
  const frame = editorFrame();
  if (frame === design.frame) return;
  history.frame = design.frame = frame;
  editor.board = dimensions(design.portrait, design.scale, frame);
  editor.ghost = undefined;
  draft();
}).observe(canvas);
const paintTitle = menuMechanism(menu);
let lastIdle = 0;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
let last = performance.now();
function frame(now: number) {
  const delta = Math.min(80, now - last);
  last = now;
  if (theatre) {
    theatre.frame(delta);
    requestAnimationFrame(frame);
    return;
  }
  paintTitle(now, !modal.open && !document.hidden, reduceMotion.matches);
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
    if (editor.dirty || editorFx.pending || focusing()) {
      if (editor.run)
        monitor.update(
          editor.run,
          !branch && !level() && design.challenge === undefined,
        );
      if (editor.run)
        guide.update(editor.run, {
          paused,
          width: editor.board.width,
          keepCandleLit:
            activeExample === miloExperiment.index &&
            activeExperiment() === miloExperiment,
          canEdit: !branch && !level() && design.challenge === undefined,
        });
      if (pick.tracing && editor.run) updateTrace(editor.run);
      draw(
        parts(),
        editor.run,
        editor.sel,
        data.grid,
        editor.board,
        editor.ghost,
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
