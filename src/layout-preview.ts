import { paintScene } from "./art.ts";
import { edges, partBounds } from "./builder.ts";
import { rad, type Part } from "./registry.ts";
import { subset } from "./graph.ts";
import { miniView } from "./board.ts";
import type { Design } from "./storage.ts";
import { copyOverlaps, linkChanges } from "./arrangement.ts";

export function layoutPicture(
  root: HTMLElement,
  d: Design,
  ids: number[],
  ps: Part[],
  mode: string,
  how: string,
  heading: number,
  gap: number,
) {
  const img = root.querySelector<HTMLImageElement>(".layoutPreview")!;
  const view = miniView(d.portrait, d.scale, d.frame);
  const { z, x, y } = view;
  const el = document.createElement("canvas");
  el.width = 1080;
  el.height = 648;
  const c = el.getContext("2d")!;
  c.scale(3, 3);
  c.fillStyle = "#102d30";
  c.fillRect(0, 0, 360, 216);
  c.fillStyle = "#16483f";
  c.fillRect(x, y, 360 - 2 * x, 216 - 2 * y);
  c.translate(x, y);
  c.scale(z, z);
  const repeat = mode === "repeat",
    n = d.parts.length;
  paintScene(c, repeat ? d.parts : ps);
  const { marks, notes } = linkChanges(d.parts, ps, ids, repeat);
  const selected = ids.map((i) => ps[i]);
  const a = selected[0];
  const badge = (p: Part, text: string) => {
    c.beginPath();
    c.arc(p.x, p.y, 7 / z, 0, 7);
    c.fillStyle = "#132e35";
    c.fill();
    c.fillStyle = "#fff7d0";
    c.textAlign = "center";
    c.font = "bold " + 9 / z + "px sans-serif";
    c.fillText(text, p.x, p.y + 3 / z);
  };
  if (repeat) {
    if (ps.length > n) {
      c.save();
      c.globalAlpha = 0.55;
      paintScene(
        c,
        subset(
          ps,
          Array.from({ length: ps.length - n }, (_, i) => i + n),
          0,
        ),
      );
      c.restore();
      const { collisions, example } = copyOverlaps(ps, n, ids.length);
      for (const i of collisions) marks.add(i);
      if (example)
        notes.unshift(example + ". Increase spacing or keep the overlap.");
    }
    if (Number.isFinite(gap + heading)) {
      const dx = Math.cos(rad(heading)),
        dy = Math.sin(rad(heading));
      const end = Math.min(
        gap,
        Math.abs(dx) < 1e-7
          ? Infinity
          : (dx < 0 ? a.x : (360 - 2 * x) / z - a.x) / Math.abs(dx),
        Math.abs(dy) < 1e-7
          ? Infinity
          : (dy < 0 ? a.y : (216 - 2 * y) / z - a.y) / Math.abs(dy),
      );
      c.strokeStyle = "#ffd46e";
      c.lineWidth = 2 / z;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(a.x + dx * end, a.y + dy * end);
      c.stroke();
      c.save();
      c.translate(a.x + dx * end, a.y + dy * end);
      c.rotate(rad(heading));
      c.fillStyle = "#ffd46e";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(-12 / z, -6 / z);
      c.lineTo(-12 / z, 6 / z);
      c.fill();
      c.restore();
    }
    for (let i = n; i < ps.length; i += ids.length)
      badge(ps[i], String(2 + (i - n) / ids.length));
    badge(a, "1");
  } else if (mode === "line") {
    const b = partBounds(selected);
    c.strokeStyle = "#ffdd85";
    c.lineWidth = 1 / z;
    c.setLineDash([4 / z, 2 / z]);
    const vertical = how.endsWith("x");
    const line = (v: number) => {
      c.beginPath();
      if (vertical) {
        c.moveTo(v, b.y - 14 / z);
        c.lineTo(v, b.y + b.h + 14 / z);
      } else {
        c.moveTo(b.x - 14 / z, v);
        c.lineTo(b.x + b.w + 14 / z, v);
      }
      c.stroke();
    };
    if (how.startsWith("line")) {
      const first =
        a.group && !root.querySelector<HTMLInputElement>("#individual")?.checked
          ? partBounds(selected.filter((q) => q.group === a.group))
          : undefined;
      const centre = first
        ? { ...a, x: first.x + first.w / 2, y: first.y + first.h / 2 }
        : a;
      line(vertical ? centre.x : centre.y);
      badge(centre, "1");
    } else {
      if (!how.startsWith("max")) line(vertical ? b.x : b.y);
      if (!how.startsWith("min")) line(vertical ? b.x + b.w : b.y + b.h);
    }
  }
  c.lineWidth = 1.25 / z;
  for (const i of new Set([...ids, ...marks])) {
    const p = ps[i],
      [w, h] = edges(p),
      pad = 3 / z;
    c.setLineDash(marks.has(i) ? [] : [3 / z, 2 / z]);
    c.strokeStyle = marks.has(i) ? "#ff9874" : "#89ffdf";
    c.strokeRect(p.x - w - pad, p.y - h - pad, 2 * (w + pad), 2 * (h + pad));
  }
  img.src = el.toDataURL();
  const warnings = root.querySelector(".layoutNotes")!;
  warnings.replaceChildren(
    ...notes.map((note) => {
      const row = document.createElement("div");
      row.textContent = note;
      return row;
    }),
  );
}
