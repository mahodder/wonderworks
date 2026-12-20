import { btn, esc, icon } from "./icons.ts";
import type { Level } from "./levels.ts";

type BoardControls = {
  title: string;
  goal?: string;
  puzzle?: Level;
  paused: boolean;
  running: boolean;
  copy: boolean;
  canCopy: boolean;
  timelineHidden: boolean;
  trails: boolean;
  blueprint: boolean;
  grid: boolean;
  snap: boolean;
  speedOptions: string;
};

function disclosure(
  action: string,
  symbol: Parameters<typeof icon>[0],
  label: string,
  content: string,
) {
  return `<div class="boardDisclosure">
    <button data-act="${action}" aria-controls="${action}Panel" aria-expanded="false">${icon(symbol)}<span>${label}</span></button>
    <div id="${action}Panel" class="boardPanel" hidden>${content}</div>
  </div>`;
}

function more(s: BoardControls) {
  // A hidden timeline must never take away the player's stepping controls.
  const compact = s.paused && s.timelineHidden;
  return disclosure(
    "more",
    "Ellipsis",
    "More",
    (compact
      ? btn("timeline", "Clock", "Show timeline", "paper", true) +
        btn("backstep", "StepBack", "Back one step", "", true) +
        btn("step", "StepForward", "Forward one step", "", true)
      : "") +
      btn("traceLive", "Route", "Trace connections", "", true) +
      btn("replay", "RefreshCw", "Replay", "", true) +
      btn("watch", "Clapperboard", "Cinematic replay", "", true) +
      btn(
        "trails",
        "Route",
        s.trails ? "Hide motion trails" : "Show motion trails",
        s.trails ? "on" : "",
        true,
      ) +
      (s.paused
        ? btn("analysis", "SlidersHorizontal", "Motion analysis", "", true)
        : btn("step", "StepForward", "Pause and step", "", true)) +
      (s.paused && s.canCopy
        ? btn("branch", "Pencil", "Edit a paused copy", "", true)
        : ""),
  );
}

export function boardHeader(s: BoardControls) {
  const play = !s.running ? "Play" : s.paused ? "Resume" : "Pause";
  const edit =
    btn("undo", "Undo2", "Undo") +
    btn("redo", "Redo2", "Redo") +
    (s.puzzle
      ? btn("retry", "Eraser", "Start over", "startOver", true)
      : btn("save", "Save", "Save creation") +
        (s.copy
          ? btn("reset", "RotateCcw", "Restore original", "restore", true)
          : ""));
  const goal = s.goal
    ? disclosure(
        "goal",
        "Target",
        "Goal",
        `<p>${esc(s.goal)}</p>` +
          (s.puzzle
            ? `<small>${icon("Star")} Add up to ${s.puzzle.par} ${s.puzzle.par === 1 ? "part" : "parts"}</small><small>${icon("Star")} Finish within ${s.puzzle.bonus} ${s.puzzle.bonus === 1 ? "second" : "seconds"}</small>`
            : ""),
      )
    : "";
  return (
    btn("home", "House", "Main menu") +
    (s.running ? "" : edit) +
    `<div class="boardName"><strong>${esc(s.title)}</strong></div>` +
    (s.running && s.paused
      ? '<span class="pauseBadge" role="status">Paused</span>'
      : "") +
    (s.running
      ? goal
      : btn("blueprint", "Pencil", "Blueprint", s.blueprint ? "on" : "") +
        btn("grid", "Grid2x2", "Grid", s.grid ? "on" : "") +
        btn("snap", "Magnet", "Snap", s.snap ? "on" : "")) +
    btn("config", "Settings", "Settings") +
    `<select id="speed" aria-label="Speed">${s.speedOptions}</select>` +
    (s.running
      ? more(s) + btn("reset", "RotateCcw", "Reset", "paper", true)
      : "") +
    btn("play", play === "Pause" ? "Pause" : "Play", play, "mint", true)
  );
}

export function timeControls(tick: number, furthest: number) {
  return (
    btn("backstep", "StepBack", "Back one step") +
    `<input aria-label="Simulation time" type="range" id="seek" min="0" max="${furthest}" value="${tick}">
    <span id="clock">${(tick / 120).toFixed(2)}s</span>` +
    btn("step", "StepForward", "Forward one step") +
    btn("timeline", "X", "Hide timeline")
  );
}

export function closeBoardPanel(focus = false) {
  const button = document.querySelector<HTMLButtonElement>(
    'header [aria-expanded="true"]',
  );
  if (!button) return false;
  button.setAttribute("aria-expanded", "false");
  document.getElementById(button.getAttribute("aria-controls")!)!.hidden = true;
  if (focus) button.focus({ preventScroll: true });
  return true;
}

export function toggleBoardPanel(action: string) {
  const button = document.querySelector<HTMLButtonElement>(
    `header [data-act="${action}"]`,
  );
  if (!button) return;
  const open = button.getAttribute("aria-expanded") === "true";
  closeBoardPanel();
  if (open) return;
  button.setAttribute("aria-expanded", "true");
  document.getElementById(action + "Panel")!.hidden = false;
}
