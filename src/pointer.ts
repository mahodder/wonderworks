import { partsHere } from "./part-selection.ts";
import { vesselMinimum, fluidLink } from "./water-links.ts";
import { editorFx } from "./editor-fx.ts";
import { snapSocket, handle } from "./sockets.ts";
import { align } from "./placement.ts";
import { selection as pick, clearSelection, members, hit } from "./assembly.ts";
import { translate, targets, rotateGroup } from "./graph.ts";
import { tappable, defs, part, type Part } from "./registry.ts";
import { bound, clamp, handles, local } from "./builder.ts";
import { canvas, view, point } from "./render.ts";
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
    parts: () => Part[];
    selected: () => Part;
    ids: () => number[];
    isPuzzle: () => boolean;
    connect: (id: number, from?: number, end?: number) => void;
    place: (p: Part) => void;
    commit: (before: string) => void;
    restore: (parts: Part[]) => void;
    refresh: () => void;
    toast: (s: string) => void;
  },
) {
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
  function aligned(
    p: Part,
    x: number,
    y: number,
    ignore: number[],
    bypass: boolean,
  ) {
    const result = align(
      p,
      x,
      y,
      parts(),
      ignore,
      data.snap && !bypass ? data.grid || 20 : 0,
      view.z,
      state.board,
    );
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
    pick.guideX = pick.guideY = NaN;
    pick.loupe = false;
    pick.readout = "";
    const mode = drag;
    drag = "";
    pointer = -1;
    if (mode === "connect" && pick.cord) {
      const { x, y, from } = pick.cord;
      pick.cord = undefined;
      state.dirty = true;
      if (!cancel && moved && pick.link) {
        const id = hit(
          parts(),
          x,
          y,
          view.z,
          targets(parts(), selected(), pick.link),
        );
        if (id >= 0)
          return connect(id, from, snapSocket(parts()[id], pick.link, x, y));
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
      modal.open ||
      game.hidden ||
      (!item && target !== canvas) ||
      item?.disabled
    )
      return;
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
      const id = hit(parts(), x, y, view.z, targets(parts(), selected(), k));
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
      if (id < 0)
        return toast(
          fluidLink(k)
            ? "Drag from the blue outlet to a green inlet"
            : "Drag from a gold socket to a green one",
        );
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
    if (!state.run && !isPuzzle() && selected() && (pick.multi || e.shiftKey)) {
      if (!pick.multi) {
        pick.multi = true;
        pick.ids = new Set(members(parts(), state.sel));
      }
      const id = hit(parts(), x, y, view.z, (q) => !q.locked && !q.frozen);
      if (id < 0) {
        clearSelection();
        state.sel = -1;
      } else {
        const remove = pick.ids.has(id);
        for (const i of members(parts(), id)) {
          if (remove) pick.ids.delete(i);
          else pick.ids.add(i);
        }
        state.sel = [...pick.ids][0] ?? -1;
      }
      refresh();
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
      const index = handles(selected(), view.z).findIndex(
        ([a, b]) => Math.hypot(a - x, b - y) * view.z < 17,
      );
      if (index >= 0) {
        ox = selected().w - 2 * Math.hypot(x - selected().x, y - selected().y);
        drag = index ? "size" : "rotate";
        return;
      }
    }
    state.sel = state.run ? -1 : (partsHere(parts(), x, y, view.z)[0] ?? -1);
    const picked = selected();
    state.hitPoint = picked ? { x, y, part: picked } : undefined;
    if (picked) {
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
    if (!moved && ["length", "move", "rotate", "size"].includes(drag))
      before = JSON.stringify(parts());
    moved = true;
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
    } else if (p) {
      if (drag === "move") {
        const group = ids(),
          { x: tx, y: ty } = aligned(p, x + ox, y + oy, group, e.altKey);
        translate(
          group.map((i) => parts()[i]),
          tx - p.x,
          ty - p.y,
          state.board,
        );
      }
      if (drag === "rotate") {
        const next =
          Math.round(
            ((Math.atan2(y - p.y, x - p.x) * 180) / Math.PI + 90) / 5,
          ) * 5;
        if (next !== p.a) feedback("turn", 0.32);
        rotateGroup(parts(), ids(), p, next - p.a, state.board);
      }
      if (drag === "size") {
        p.w = clamp(
          Math.round(ox + 2 * Math.hypot(x - p.x, y - p.y)),
          vesselMinimum(p.kind),
          defs[p.kind].round ? 200 : 500,
        );
        if (defs[p.kind].round) p.h = p.w;
      }
      bound(p, state.board);
      pick.readout =
        drag === "rotate"
          ? Math.round(p.a) + "°"
          : drag === "size"
            ? Math.round(p.w) + " × " + Math.round(p.h)
            : Math.round(p.x) + ", " + Math.round(p.y);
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
