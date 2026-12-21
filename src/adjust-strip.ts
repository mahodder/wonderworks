import { defs, type Part } from "./registry.ts";
import {
  adjustMove,
  adjustTurn,
  angleDisplay,
  resizeAt,
  type Adjust,
  type Mode,
  type Anchor,
  type Axis,
} from "./adjust.ts";
import { selection } from "./assembly.ts";
import type { BoardSize } from "./property-draft.ts";
import "./adjust.css";

const fmt = (n: number) => +n.toFixed(4);
function control(
  key: string,
  label: string,
  on?: boolean,
  name = label,
  disabled = false,
) {
  return `<button ${disabled ? "disabled" : ""} type="button" data-adjust="${key}" aria-label="${name}" ${on === undefined ? "" : 'aria-pressed="' + on + '"'}>${label}</button>`;
}
function field(key: string, label: string, value: number, disabled = false) {
  return `<label>${label}<input data-value="${key}" type="number" required step="any" value="${fmt(value)}" ${disabled ? "disabled" : ""}></label>`;
}
export function strip(opt: Adjust, count: number, snap: boolean) {
  const p = opt.part,
    round = defs[p.kind].round,
    move = opt.mode === "move",
    size = opt.mode === "size";
  const modes =
    control("move", "Move", move) +
    control("size", "Size", size) +
    control("turn", "Turn", !move && !size);
  const anchors = [
    ["centre", count > 1 && !size ? "Part centre" : "Centre"],
    ...(round
      ? []
      : [
          ["left", "Left end"],
          ["right", "Right end"],
          ["top", "Top"],
          ["bottom", "Bottom"],
        ]),
    ...(!size && count > 1 ? [["group", "Group centre"]] : []),
  ];
  const pivot =
    anchors.length < 2
      ? ""
      : `<label>${size ? "Keep" : "Pivot"}<select data-option="anchor">${anchors.map(([key, text]) => `<option value="${key}" ${opt.anchor === key ? "selected" : ""}>${text}</option>`).join("")}</select></label>`;
  const constraints = move
    ? `<select aria-label="Move along" data-option="axis">${[
        ["free", "Free move"],
        ["x", "Horizontal"],
        ["y", "Vertical"],
      ]
        .map(
          ([v, label]) =>
            `<option value="${v}" ${v === opt.axis ? "selected" : ""}>${label}</option>`,
        )
        .join("")}</select>` +
      control(
        "step",
        opt.step + " unit" + (opt.step === 1 ? "" : "s"),
        undefined,
        "Switch between steps of 1 and 10",
      ) +
      (snap ? control("release", "Skip snap", opt.release) : "")
    : pivot +
      (size && !round ? control("lock", "Keep proportions", opt.lock) : "");
  const actions = move
    ? [
        ["west", "←", "Move left"],
        ["north", "↑", "Move up"],
        ["south", "↓", "Move down"],
        ["east", "→", "Move right"],
      ]
        .map(([k, v, n]) =>
          control(
            k,
            v,
            undefined,
            n,
            opt.axis === (["west", "east"].includes(k) ? "y" : "x"),
          ),
        )
        .join("") +
      field("x", "X", p.x, opt.axis === "y") +
      field("y", "Y", p.y, opt.axis === "x")
    : size
      ? control("shorter", "−", undefined, "Decrease width") +
        field("w", round ? "Diameter" : "Width", p.w) +
        control("longer", "+", undefined, "Increase width") +
        (round
          ? ""
          : control("lower", "−", undefined, "Decrease height") +
            field("h", "Height", p.h) +
            control("higher", "+", undefined, "Increase height"))
      : [-90, -15, -1, 1, 15, 90]
          .map((d) => control("turn" + d, (d > 0 ? "+" : "") + d + "°"))
          .join("") +
        control("level", "Level", angleDisplay(p.a) === 0) +
        field("a", "Angle °", angleDisplay(p.a));
  return `<div class="adjustRow">${modes}<span class="adjustDivider"></span>${constraints}${control("done", "Done")}</div><form class="adjustRow">${actions}<button class="mint">Set</button></form>`;
}

export function bindAdjust(
  root: HTMLElement,
  ctx: {
    parts: () => Part[];
    ids: () => number[];
    board: () => BoardSize;
    refresh: () => void;
    dirty: () => void;
    commit: (before: string) => void;
    toast: (s: string) => void;
    busy: () => boolean;
  },
) {
  let held:
    | {
        pointer: number;
        before: string;
        group: Part[];
        original: Part[];
        timer: number;
      }
    | undefined;
  function apply(opt: Adjust, op: string, v?: number) {
    const p = opt.part,
      ps = ctx.parts(),
      ids = ctx.ids(),
      board = ctx.board(),
      group = ids.map((i) => ps[i]);
    if (!group.includes(p) || group.some((q) => q.frozen || q.locked))
      return false;
    if (opt.mode === "move") {
      const n = opt.step;
      const dx = op === "west" ? -n : op === "east" ? n : 0;
      const dy = op === "north" ? -n : op === "south" ? n : 0;
      return adjustMove(group, dx, dy, opt.axis, board);
    }
    if (opt.mode === "turn") {
      const delta =
        v !== undefined ? v - p.a : op === "level" ? -p.a : Number(op.slice(4));
      return adjustTurn(ps, ids, p, delta, opt, board);
    }
    const axis = op === "higher" || op === "lower" ? "h" : "w";
    const next = resizeAt(
      p,
      axis,
      p[axis] + (["shorter", "lower"].includes(op) ? -1 : 1),
      opt,
      board,
    );
    if (!next) return false;
    Object.assign(p, next);
    return true;
  }
  function fail(opt: Adjust) {
    ctx.toast(
      opt.mode === "move"
        ? "Try a point inside the board."
        : opt.mode === "size"
          ? "Try a smaller size or move the part away from the wall."
          : "Try a smaller turn or another pivot.",
    );
  }
  function end(cancel = false) {
    if (!held) return;
    const { timer, before, group, original } = held;
    held = undefined;
    clearTimeout(timer);
    if (cancel) {
      group.forEach((p, i) => Object.assign(p, original[i]));
      ctx.refresh();
    } else if (before !== JSON.stringify(ctx.parts())) ctx.commit(before);
  }
  root.addEventListener("pointerdown", (e) => {
    const el = (e.target as Element).closest<HTMLButtonElement>(
      "[data-adjust]",
    );
    const opt = selection.adjust,
      op = el?.dataset.adjust;
    if (
      !opt ||
      !op ||
      !el ||
      held ||
      e.button !== 0 ||
      ctx.busy() ||
      ![
        "west",
        "north",
        "east",
        "south",
        "shorter",
        "longer",
        "lower",
        "higher",
      ].includes(op)
    )
      return;
    const group = ctx.ids().map((i) => ctx.parts()[i]);
    const repeat = () => {
      if (!held || selection.adjust !== opt) return;
      if (!apply(opt, op)) {
        fail(opt);
        return;
      }
      ctx.dirty();
      for (const input of root.querySelectorAll<HTMLInputElement>(
        "[data-value]",
      )) {
        input.value = String(
          fmt(opt.part[input.dataset.value as "x" | "y" | "w" | "h"]),
        );
      }
      held.timer = window.setTimeout(repeat, 85);
    };
    held = {
      pointer: e.pointerId,
      before: JSON.stringify(ctx.parts()),
      group,
      original: group.map((p) => ({ ...p })),
      timer: 0,
    };
    el.setPointerCapture(e.pointerId);
    repeat();
    if (held.timer) {
      clearTimeout(held.timer);
      held.timer = window.setTimeout(repeat, 400);
    }
  });
  root.addEventListener("pointerup", (e) => {
    if (held?.pointer === e.pointerId) end();
  });
  root.addEventListener("pointercancel", (e) => {
    if (held?.pointer === e.pointerId) end(true);
  });
  window.addEventListener("blur", () => end(true));
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (held && e.pointerId !== held.pointer) end(true);
    },
    true,
  );
  root.addEventListener("click", (e) => {
    const op = (e.target as Element).closest<HTMLButtonElement>("[data-adjust]")
      ?.dataset.adjust;
    const opt = selection.adjust;
    if (!opt || !op || ctx.busy() || held) return;
    if (op === "done") selection.adjust = undefined;
    else if (["move", "size", "turn"].includes(op)) {
      opt.mode = op as Mode;
      if (op === "size" && opt.anchor === "group") opt.anchor = "centre";
    } else if (op === "lock" || op === "release") opt[op] = !opt[op];
    else if (op === "step") opt.step = opt.step === 1 ? 10 : 1;
    else {
      if (
        e.detail &&
        [
          "west",
          "north",
          "east",
          "south",
          "shorter",
          "longer",
          "lower",
          "higher",
        ].includes(op)
      )
        return;
      const before = JSON.stringify(ctx.parts());
      if (!apply(opt, op)) return fail(opt);
      if (before !== JSON.stringify(ctx.parts())) ctx.commit(before);
      root
        .querySelector<HTMLButtonElement>('[data-adjust="' + op + '"]')
        ?.focus({ preventScroll: true });
      return;
    }
    ctx.refresh();
    root
      .querySelector<HTMLButtonElement>('[data-adjust="' + op + '"]')
      ?.focus({ preventScroll: true });
  });
  root.addEventListener("change", (e) => {
    const el = e.target as HTMLSelectElement,
      opt = selection.adjust;
    if (!opt || !el.dataset.option) return;
    if (el.dataset.option === "anchor") opt.anchor = el.value as Anchor;
    else opt.axis = el.value as Axis;
    ctx.refresh();
    root
      .querySelector<HTMLSelectElement>(
        '[data-option="' + el.dataset.option + '"]',
      )
      ?.focus({ preventScroll: true });
  });
  root.addEventListener("input", (e) => {
    const el = e.target as HTMLInputElement,
      opt = selection.adjust;
    if (!opt?.lock || opt.mode !== "size" || !el.dataset.value) return;
    const other = root.querySelector<HTMLInputElement>(
      "input:not([data-value=" + el.dataset.value + "])",
    );
    if (!other) return;
    const ratio = opt.part.w / opt.part.h;
    const v = el.valueAsNumber * (el.dataset.value === "w" ? 1 / ratio : ratio);
    other.value = Number.isFinite(v) ? String(fmt(v)) : "";
    other.removeAttribute("data-last");
    el.dataset.last = "true";
  });
  root.addEventListener("submit", (e) => {
    e.preventDefault();
    const opt = selection.adjust;
    if (!opt || held || ctx.busy()) return;
    const before = JSON.stringify(ctx.parts());
    const fields = Array.from(
      root.querySelectorAll<HTMLInputElement>("input[data-value]:enabled"),
    );
    const changed = fields.filter(
      (el) => el.valueAsNumber !== Number(el.defaultValue),
    );
    if (!changed.length) return;
    const p = opt.part,
      group = ctx.ids().map((i) => ctx.parts()[i]);
    if (!group.includes(p) || group.some((q) => q.frozen || q.locked)) return;
    let ok;
    if (opt.mode === "move") {
      const delta = (key: "x" | "y") =>
        (changed.find((el) => el.dataset.value === key)?.valueAsNumber ??
          p[key]) - p[key];
      ok = adjustMove(
        group,
        delta("x"),
        delta("y"),
        opt.axis,
        ctx.board(),
        true,
      );
    } else if (opt.mode === "size") {
      const field = fields.find((el) => el.dataset.last) || changed[0];
      const next = resizeAt(
        p,
        field.dataset.value as "w" | "h",
        field.valueAsNumber,
        opt,
        ctx.board(),
        changed.find((el) => el.dataset.value === "h")?.valueAsNumber,
      );
      if (next) Object.assign(p, next);
      ok = !!next;
    } else ok = apply(opt, "", changed[0].valueAsNumber);
    if (!ok) {
      fail(opt);
      changed[0].focus();
      return;
    }
    if (before !== JSON.stringify(ctx.parts())) ctx.commit(before);
  });
  return {
    get active() {
      return !!held;
    },
    cancel: () => end(true),
  };
}
