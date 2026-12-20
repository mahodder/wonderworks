import { adjustTurn, dragSize, pivot, angleDisplay } from "./adjust.ts";
import { lineHits, type Edge } from "./link-path.ts";
import { partsHere } from "./part-selection.ts";
import { fluidLink } from "./water-links.ts";
import { editorFx } from "./editor-fx.ts";
import { snapSocket, handle } from "./sockets.ts";
import { align } from "./placement.ts";
import {
  selection as pick,
  clearSelection,
  toggleMembers,
  members,
  hitList,
  hit,
} from "./assembly.ts";
import { blocked, translate, targets, rotateGroup } from "./graph.ts";
import { tappable, defs, part, type Part } from "./registry.ts";
import { bound, clamp, local } from "./builder.ts";
import {
  gripRadius,
  resizeWidth,
  turnDelta,
  type Point,
} from "./edit-geometry.ts";
import { canvas, view, point, boardGrips } from "./render.ts";
import { unlock, feedback, placeSound } from "./audio.ts";
import { data } from "./storage.ts";
import type { Run } from "./physics.ts";
import type { Recording } from "./replay.ts";
export type PointerState = {
  run: Run | undefined;
  record: Recording;
  board: { width: number; height: number };
  repeat: boolean;
  angleOffset: number;
  kind: string;
  sel: number;
  ghost: Part | undefined;
  dirty: boolean;
  scroll: number;
  hitPoint?: { x: number; y: number; part: Part };
};
export function stopPlacement(state: PointerState) {
  state.kind = "";
  state.repeat = false;
  state.angleOffset = 0;
  state.ghost = undefined;
}
export function bindPointer(
  state: PointerState,
  {
    $,
    game,
    tray,
    modal,
    held,
    parts,
    selected,
    ids,
    isPuzzle,
    connect,
    smart,
    chooseHits,
    chooseMember,
    inspectLines,
    traceAt,
    place,
    commit,
    restore,
    refresh,
    toast,
  }: {
    $: (q: string) => HTMLElement;
    game: HTMLElement;
    tray: HTMLElement;
    modal: HTMLDialogElement;
    held: Map<number, number>;
    chooseMember: (hits: number[]) => void;
    parts: () => Part[];
    selected: () => Part;
    ids: () => number[];
    isPuzzle: () => boolean;
    inspectLines: (edges: Edge[]) => void;
    traceAt: (i: number) => void;
    smart: (id: number) => void;
    chooseHits: (ids: number[], x: number, y: number, from?: number) => void;
    connect: (id: number, from?: number, end?: number) => void;
    place: (p: Part) => void;
    commit: (before: string) => void;
    restore: (parts: Part[]) => void;
    refresh: () => void;
    toast: (s: string) => void;
  },
) {
  function miss(x: number, y: number) {
    const k = pick.link!,
      ps = parts(),
      id = hit(ps, x, y, view.z);
    toast(
      id >= 0
        ? blocked(ps, selected(), ps[id], k)
        : k === "air"
          ? "Tap an air inlet or drag from violet to green."
          : fluidLink(k)
            ? "Tap a water inlet or drag from blue to green."
            : "Tap a highlighted part or open Targets.",
    );
  }
  let lastRim = -1,
    drag = "",
    before = "",
    sx = 0,
    sy = 0,
    ox = 0,
    oy = 0,
    pointer = -1,
    chosen = "",
    moved = false;
  const fingers = new Map<number, [number, number]>();
  const cancelButton = $("#cancelDrag");
  cancelButton.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    end(true);
  });
  let previous: { x: number; y: number; rim: number } | undefined;
  let heightGrip = false;
  let taps: number[] = [];
  let grab: Point,
    sides: number[] = [];
  function aligned(
    p: Part,
    x: number,
    y: number,
    ignore: number[],
    bypass: boolean,
  ) {
    const opt =
      drag === "move" && pick.adjust?.mode === "move" ? pick.adjust : undefined;
    const grid = data.snap && !bypass && !opt?.release ? data.grid || 20 : 0;
    if (opt?.axis === "x") y = p.y;
    if (opt?.axis === "y") x = p.x;
    const result = align(
      p,
      x,
      y,
      parts(),
      ignore,
      grid,
      view.z,
      state.board,
      previous,
    );
    if (opt?.axis === "x" || opt?.axis === "y") {
      const locked = opt.axis === "x" ? "y" : "x";
      if (
        result.part[locked] !== p[locked] &&
        (result.rim >= 0 || result.labelX === "Ends meet")
      ) {
        result.part.x = x;
        result.part.y = y;
        result.rim = -1;
        result.guideX = result.guideY = NaN;
        result.labelX = result.labelY = "";
      }
      result.part[locked] = p[locked];
      if (locked === "x") {
        result.guideX = NaN;
        result.labelX = "";
      } else {
        result.guideY = NaN;
        result.labelY = "";
      }
    }
    previous = grid
      ? {
          rim: result.rim,
          x: result.labelX ? result.part.x : NaN,
          y: result.labelY ? result.part.y : NaN,
        }
      : undefined;
    pick.snapLabel =
      result.labelX ||
      result.labelY ||
      (grid &&
      ((opt?.axis !== "y" && result.part.x % grid === 0) ||
        (opt?.axis !== "x" && result.part.y % grid === 0))
        ? "Grid " + grid
        : "");
    if (
      drag &&
      (result.rim === -1 || result.rim !== lastRim) &&
      ((Number.isFinite(result.guideX) && result.guideX !== pick.guideX) ||
        (Number.isFinite(result.guideY) && result.guideY !== pick.guideY))
    ) {
      feedback("snap", 0.42);
      editorFx.signal("snap", {
        ...p,
        x: Number.isFinite(result.guideX) ? result.guideX : result.part.x,
        y: Number.isFinite(result.guideY) ? result.guideY : result.part.y,
      });
    }
    lastRim = result.rim;
    pick.guideX = result.guideX;
    pick.guideY = result.guideY;
    return result.part;
  }
  function preview(k: string, x: number, y: number, e: PointerEvent) {
    const p = part(k, x, y);
    if (k === state.kind) p.a += state.angleOffset;
    return aligned(p, x, y, [], e.altKey);
  }
  function end(cancel = false) {
    if (!drag) return;
    if (cancel) editorFx.clear();
    lastRim = -1;
    previous = undefined;
    pick.snapLabel = "";
    pick.guideX = pick.guideY = NaN;
    cancelButton.hidden = true;
    const warning = pick.gesture?.warning;
    pick.gesture = undefined;
    pick.loupe = false;
    pick.readout = "";
    const mode = drag;
    drag = "";
    pointer = -1;
    const hits = taps;
    taps = [];
    const box = pick.box;
    pick.box = undefined;
    if (!cancel && !moved && hits.length) {
      if (hits.length > 1) return chooseMember(hits);
      toggleMembers(parts(), hits[0]);
      state.sel = [...pick.ids][0] ?? -1;
    }
    if (!cancel && mode === "box" && box) {
      const groups = new Set<number>();
      parts().forEach((q, i) => {
        if (
          q.x < box.x ||
          q.x > box.x + box.w ||
          q.y < box.y ||
          q.y > box.y + box.h ||
          pick.ids.has(i)
        )
          return;
        if (q.group && groups.has(q.group)) return;
        if (q.group) groups.add(q.group);
        toggleMembers(parts(), i);
      });
      state.sel = [...pick.ids][0] ?? -1;
    }
    if (mode === "connect" && pick.cord) {
      const { x, y, from } = pick.cord;
      pick.cord = undefined;
      state.dirty = true;
      if (!cancel && moved && pick.link) {
        const hits = hitList(
          parts(),
          x,
          y,
          view.z,
          targets(parts(), selected(), pick.link),
        );
        if (hits.length > 1) return chooseHits(hits, x, y, from);
        const id = hits[0] ?? -1;
        if (id >= 0)
          return connect(id, from, snapSocket(parts()[id], pick.link, x, y));
        miss(x, y);
      }
      return;
    }
    if (
      mode === "length" ||
      mode === "move" ||
      mode === "rotate" ||
      mode === "size"
    ) {
      if (cancel && before) restore(JSON.parse(before));
      else if (moved) {
        if (warning) toast(warning);
        if (before === JSON.stringify(parts())) return refresh();
        if (mode === "move" && selected()) {
          placeSound(selected().kind);
          editorFx.signal("place", selected());
        }
        if (mode === "rotate" && selected())
          editorFx.signal("turn", selected());
        if (mode === "length") feedback("rope");
        return commit(before);
      }
    }
    if (!cancel && mode === "scroll") state.scroll = $("#tray").scrollLeft;
    if (!cancel && mode === "tray" && !moved) {
      clearSelection();
      state.repeat = false;
      state.angleOffset = 0;
      state.kind = chosen === state.kind ? "" : chosen;
      if (state.kind) feedback("pickup");
      state.sel = -1;
    }
    if (!cancel && mode === "place" && state.ghost) return place(state.ghost);
    if (!cancel && mode === "tray" && state.ghost && moved) {
      const dropped = state.ghost;
      clearSelection();
      if (state.kind !== chosen) stopPlacement(state);
      return place(dropped);
    }
    refresh();
  }
  window.addEventListener("blur", () => {
    if (state.run)
      for (const i of held.values()) state.record.input(state.run, i, false);
    held.clear();
    fingers.clear();
    end(true);
  });
  document.addEventListener("pointerdown", (e) => {
    const target = e.target as HTMLElement;
    const item = target.closest<HTMLButtonElement>(".part");
    if (
      e.button !== 0 ||
      (modal.open && !pick.smart) ||
      game.hidden ||
      (!item && target !== canvas) ||
      item?.disabled
    )
      return;
    if (pick.smart) {
      if (target === canvas) {
        const [x, y] = point(e);
        const ids = hitList(parts(), x, y, view.z, (_, i) =>
          pick.replacing ? pick.smart!.has(i) : i !== state.sel,
        );
        if (ids.length > 1) chooseHits(ids, x, y);
        else if (ids.length) smart(ids[0]);
        else
          toast(
            pick.replacing
              ? "Choose a highlighted replacement."
              : "Tap another part or choose a link.",
          );
      }
      return;
    }
    unlock();
    if (target === canvas) fingers.set(e.pointerId, [e.clientX, e.clientY]);
    if (fingers.size > 1) {
      end(true);
      return;
    }
    if (drag) return;
    pointer = e.pointerId;
    sx = e.clientX;
    sy = e.clientY;
    moved = false;
    before = "";
    if (item) {
      state.ghost = undefined;
      drag = "tray";
      chosen = item.dataset.kind!;
      state.scroll = $("#tray").scrollLeft;
      return;
    }
    const [x, y] = point(e);
    if (state.run && pick.tracing) {
      const r = state.run,
        id = hit(r.parts, x, y, view.z, (_, i) => !r.gone.has(i));
      const next =
        id >= 0 ? id : lineHits(r.parts, x, y, view.z, r)[0]?.link.to;
      if (next !== undefined) traceAt(next);
      return;
    }
    if (state.run) {
      const id = hit(
        state.run.parts.map((p, i) => {
          if (p.kind !== "inflatable") return p;
          const size = p.w * (1 + 1.1 * state.run!.air.pressure(i));
          return { ...p, w: size, h: size };
        }),
        x,
        y,
        view.z,
        (p, i) => !state.run!.gone.has(i) && tappable.includes(p.kind),
      );
      if (id >= 0) {
        feedback("click");
        state.record.input(state.run, id, true);
        held.set(e.pointerId, id);
        return;
      }
    }
    if (!state.run && pick.link) {
      const k = pick.link;
      const hits = hitList(
        parts(),
        x,
        y,
        view.z,
        targets(parts(), selected(), k),
      );
      if (hits.length > 1) return chooseHits(hits, x, y);
      const id = hits[0] ?? -1;
      if (
        id < 0 ||
        Math.hypot(x - selected().x, y - selected().y) < 12 / view.z
      ) {
        const [u, v] = local(selected(), x, y);
        if (
          Math.abs(u) <= selected().w / 2 + 15 / view.z &&
          Math.abs(v) <= selected().h / 2 + 15 / view.z
        ) {
          drag = "connect";
          pick.cord = { from: snapSocket(selected(), k, x, y), x, y };
          state.dirty = true;
          return;
        }
      }
      if (id < 0) return miss(x, y);
      return connect(id);
    }
    if (
      !state.run &&
      !state.kind &&
      selected() &&
      !selected().frozen &&
      !pick.multi
    ) {
      const index =
        selected().links?.findIndex((l) => {
          if (l.type !== "rope") return false;
          const a = handle(selected(), l, parts()[l.to]);
          return Math.hypot(a.x - x, a.y - y) < 12 / view.z;
        }) ?? -1;
      if (index >= 0) {
        drag = "length";
        ox = index;
        oy = handle(
          selected(),
          selected().links![index],
          parts()[selected().links![index].to],
        ).length;
        return;
      }
    }
    if (
      !state.run &&
      !state.kind &&
      !isPuzzle() &&
      (pick.multi || (selected() && !selected().frozen && e.shiftKey))
    ) {
      if (!pick.multi) {
        if (
          members(parts(), state.sel).some(
            (i) => parts()[i].locked || parts()[i].frozen,
          )
        )
          return toast("Unlock the group before selecting it.");
        pick.multi = true;
        pick.single = undefined;
        pick.ids = new Set(members(parts(), state.sel));
        refresh();
      }
      taps = partsHere(parts(), x, y, view.z).filter((i) => !parts()[i].frozen);
      grab = { x, y };
      if (!taps.length) drag = "box";
      else if (taps.some((i) => pick.ids.has(i)) && selected()) {
        drag = "move";
        ox = selected().x - x;
        oy = selected().y - y;
      } else drag = "toggle";
      return;
    }
    if (!state.run && state.kind) {
      if (x < 0 || x > state.board.width || y < 0 || y > state.board.height) {
        stopPlacement(state);
        refresh();
        return;
      }
      drag = "place";
      state.ghost = preview(state.kind, x, y, e);
      bound(state.ghost, state.board);
      state.dirty = true;
      return;
    }
    if (!state.run && selected() && !selected().frozen) {
      const handles = boardGrips(selected(), parts());
      const index = handles.findIndex(
        (q, i) =>
          (i !== 0 || pick.adjust?.mode !== "size") &&
          Math.hypot(q.x - (view.x + x * view.z), q.y - (view.y + y * view.z)) <
          gripRadius,
      );
      if (index >= 0) {
        heightGrip = index === 2;
        sides = handles.map((q) => q.side);
        grab = { x, y };
        drag = index ? "size" : "rotate";
        return;
      }
    }
    if (!state.run && hit(parts(), x, y, view.z) < 0) {
      const lines = lineHits(parts(), x, y, view.z);
      if (lines.length) return inspectLines(lines);
    }
    state.sel = state.run ? -1 : (partsHere(parts(), x, y, view.z)[0] ?? -1);
    const picked = selected();
    state.hitPoint = picked ? { x, y, part: picked } : undefined;
    if (picked) {
      grab = { x, y };
      ox = picked.x - x;
      oy = picked.y - y;
    } else if (
      !state.run &&
      hit(parts(), x, y, view.z, (q) => !!q.locked) >= 0
    ) {
      toast("This starting part is locked. Try a part from the tray.");
    }
    drag = state.sel < 0 || selected()?.frozen ? "pan" : "move";
    if (drag === "move") {
      feedback("pickup");
      editorFx.signal("select", selected());
    }
    if (drag === "pan") {
      ox = view.dx;
      oy = view.dy;
    }
    refresh();
  });
  document.addEventListener("pointermove", (e) => {
    const f = fingers.get(e.pointerId);
    if (f) {
      if (fingers.size >= 2) {
        view.dx += (e.clientX - f[0]) / 2;
        view.dy += (e.clientY - f[1]) / 2;
        state.dirty = true;
      }
      f[0] = e.clientX;
      f[1] = e.clientY;
    }
    const [x, y] = point(e);
    if (
      !drag &&
      state.kind &&
      !state.run &&
      e.target === canvas &&
      e.pointerType === "mouse"
    ) {
      state.ghost =
        x >= 0 && x <= state.board.width && y >= 0 && y <= state.board.height
          ? preview(state.kind, x, y, e)
          : undefined;
      if (state.ghost) bound(state.ghost, state.board);
      state.dirty = true;
      return;
    }
    if (pointer !== e.pointerId || !drag) return;
    const dx = e.clientX - sx,
      dy = e.clientY - sy,
      p = selected();
    if (!moved && Math.hypot(dx, dy) < 5) return;
    if (!moved && drag === "length") before = JSON.stringify(parts());
    if (
      !moved &&
      p &&
      (drag === "move" || drag === "rotate" || drag === "size")
    ) {
      before = JSON.stringify(parts());
      const group = ids();
      pick.gesture = {
        kind: drag,
        height: heightGrip,
        origin: { ...p },
        start: group.map((i) => ({ ...parts()[i] })),
        ids: group,
        sides: drag === "move" ? [] : sides,
        pointer: { x, y },
        warning: "",
      };
      if (e.pointerType === "touch") {
        cancelButton.style.left = sx < canvas.clientWidth / 2 ? "auto" : "10px";
        cancelButton.style.right =
          sx < canvas.clientWidth / 2 ? "10px" : "auto";
        cancelButton.hidden = false;
      }
    }
    moved = true;
    if (drag === "box" || drag === "toggle") {
      if (drag === "box") {
        pick.box = {
          x: Math.min(x, grab.x),
          y: Math.min(y, grab.y),
          w: Math.abs(x - grab.x),
          h: Math.abs(y - grab.y),
        };
        state.dirty = true;
      }
      return;
    }
    pick.loupe =
      e.pointerType === "touch" &&
      !state.run &&
      drag !== "pan" &&
      fingers.size < 2;
    state.dirty = true;
    if (
      drag === "tray" &&
      Math.abs(dx) > Math.abs(dy) * 1.5 &&
      e.pointerType === "touch" &&
      !state.ghost
    )
      drag = "scroll";
    if (drag === "connect" && pick.cord) {
      pick.cord.x = x;
      pick.cord.y = y;
      return;
    }
    if (drag === "length") {
      const l = p.links![ox];
      l.length = clamp(Math.round(oy + dy / view.z), 1, 3200);
      pick.readout = "Rope " + l.length;
      return;
    }
    if (drag === "scroll") {
      $("#tray").scrollLeft = state.scroll - dx;
      return;
    }
    if (drag === "tray" || drag === "place") {
      if (
        drag === "tray" &&
        !state.ghost &&
        x >= 0 &&
        x <= state.board.width &&
        y >= 0 &&
        y <= state.board.height
      )
        feedback("pickup");
      state.ghost =
        x >= 0 && x <= state.board.width && y >= 0 && y <= state.board.height
          ? preview(drag === "tray" ? chosen : state.kind, x, y, e)
          : undefined;
      if (state.ghost) bound(state.ghost, state.board);
    } else if (drag === "pan") {
      view.dx = ox + dx;
      view.dy = oy + dy;
    } else if (p && pick.gesture) {
      const g = pick.gesture;
      g.pointer = { x, y };
      g.warning = "";
      if (Math.hypot(dx, dy) < 5) {
        g.ids.forEach((id, i) => Object.assign(parts()[id], g.start[i]));
        pick.guideX = pick.guideY = NaN;
        pick.snapLabel = "";
      } else if (drag === "move") {
        const { x: tx, y: ty } = aligned(
          g.origin,
          x + ox,
          y + oy,
          g.ids,
          e.altKey,
        );
        const proposal = g.start.map((q) => ({ ...q }));
        translate(proposal, tx - g.origin.x, ty - g.origin.y, state.board);
        g.ids.forEach((id, i) => Object.assign(parts()[id], proposal[i]));
        if (Math.hypot(tx - p.x, ty - p.y) > 0.001) {
          pick.snapLabel = "";
          pick.guideX = pick.guideY = NaN;
        }
      } else if (drag === "rotate") {
        const opt = pick.adjust?.mode === "turn" ? pick.adjust : undefined;
        const centre = opt ? pivot(g.origin, opt.anchor, g.start) : g.origin;
        const delta = turnDelta(g.origin, grab, { x, y }, centre, opt ? 1 : 5);
        const old = p.a;
        if (
          !(opt
            ? adjustTurn(
                parts(),
                g.ids,
                g.origin,
                delta,
                opt,
                state.board,
                g.start,
              )
            : rotateGroup(
                parts(),
                g.ids,
                g.origin,
                delta,
                state.board,
                g.start,
              ))
        )
          g.warning = "No room. Try a smaller turn.";
        else if (p.a !== old) feedback("turn", 0.32);
      } else if (drag === "size") {
        const next =
          pick.adjust?.mode === "size"
            ? dragSize(
                g.origin,
                g.height ? "h" : "w",
                x - grab.x,
                y - grab.y,
                g.sides[g.height ? 2 : 1],
                pick.adjust,
                state.board,
              )
            : resizeWidth(
                g.origin,
                x - grab.x,
                y - grab.y,
                g.sides[1],
                state.board,
              );
        if (next) {
          bound(next, state.board);
          Object.assign(p, next);
        } else g.warning = "No room. Try a smaller size.";
      }
      const format = (v: number) => +v.toFixed(2);
      const step = (v: number, pos: string, neg: string) =>
        format(v) ? (v > 0 ? pos : neg) + " " + Math.abs(format(v)) : "";
      const distance =
        [
          step(p.x - g.origin.x, "Right", "Left"),
          step(p.y - g.origin.y, "Down", "Up"),
        ]
          .filter(Boolean)
          .join(" · ") || "Start";
      pick.readout =
        drag === "rotate"
          ? angleDisplay(p.a) +
            "°" +
            (angleDisplay(p.a) === 0 ? " · Level" : "")
          : drag === "size"
            ? defs[p.kind].round
              ? "Diameter " + format(p.w)
              : format(p.w) + " × " + format(p.h)
            : (pick.adjust?.mode === "move"
                ? distance
                : format(p.x) + ", " + format(p.y)) +
              (pick.snapLabel ? " · " + pick.snapLabel : "");
    }
  });
  for (const event of ["pointerup", "pointercancel"] as const)
    document.addEventListener(event, (e) => {
      if (state.run && held.has(e.pointerId))
        state.record.input(state.run, held.get(e.pointerId)!, false);
      held.delete(e.pointerId);
      fingers.delete(e.pointerId);
      if (pointer === e.pointerId) end(event === "pointercancel");
    });
  canvas.onpointerleave = () => {
    if (!drag) {
      state.ghost = undefined;
      pick.guideX = pick.guideY = NaN;
      state.dirty = true;
    }
  };
  canvas.onwheel = (e) => {
    e.preventDefault();
    if (!e.ctrlKey) {
      view.zoom = clamp(view.zoom * Math.exp(-e.deltaY * 0.0015), 1, 3);
      state.dirty = true;
    }
  };
  tray.onwheel = (e) => {
    if ($("#tray")) $("#tray").scrollLeft += e.deltaY;
  };
  return {
    get active() {
      return !!drag;
    },
    cancel: () => end(true),
  };
}
