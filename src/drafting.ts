import { fluidLink, port, lines } from "./water-links.ts";
import { rotationPreview } from "./drives.ts";
import { defs, rad, type Part } from "./registry.ts";
import { anchor, slots, handle, snapSocket } from "./sockets.ts";
import { selection, hitList } from "./assembly.ts";
import { partLabel, targets } from "./graph.ts";
type C = CanvasRenderingContext2D;
export function paper(c: C, w: number, h: number, z: number) {
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#134871");
  g.addColorStop(1, "#082749");
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  c.lineWidth = 1 / z;
  for (const step of [25, 100]) {
    c.beginPath();
    for (let x = 0; x <= w; x += step) {
      c.moveTo(x, 0);
      c.lineTo(x, h);
    }
    for (let y = 0; y <= h; y += step) {
      c.moveTo(0, y);
      c.lineTo(w, y);
    }
    c.strokeStyle = step === 25 ? "#b3e9ff19" : "#cbf6ff37";
    c.stroke();
  }
}
export function sketch(c: C, p: Part, z: number, selected: boolean) {
  c.save();
  c.translate(p.x, p.y);
  c.rotate(rad(p.a));
  const accent = selected ? "#ffe06a" : "#c6f7ff";
  c.lineWidth = 1.6 / z;
  c.strokeStyle = accent;
  c.fillStyle = p.fixed ? "#3b7597bf" : "#125482dc";
  c.beginPath();
  if (defs[p.kind].round) c.arc(0, 0, p.w / 2, 0, 7);
  else c.roundRect(-p.w / 2, -p.h / 2, p.w, p.h, 4);
  c.fill();
  c.stroke();
  c.fillStyle = accent;
  c.font = "bold " + 12 / z + "px Nunito";
  c.textAlign = "center";
  if (!selection.link && p.w * z > 46 && p.h * z > 14)
    c.fillText(defs[p.kind].name, 0, 4 / z, p.w - 10 / z);
  if (selected || p.w * z > 110) {
    const y = p.h / 2 + 8 / z;
    c.beginPath();
    for (const x of [-p.w / 2, p.w / 2]) {
      c.moveTo(x, y - 4 / z);
      c.lineTo(x, y + 4 / z);
    }
    c.moveTo(-p.w / 2, y);
    c.lineTo(p.w / 2, y);
    c.stroke();
    c.fillText(
      Math.round(p.w) + " × " + Math.round(p.h) + "  " + Math.round(p.a) + "°",
      0,
      y + 15 / z,
    );
  }
  c.restore();
}
export function sockets(
  c: C,
  ps: Part[],
  id: number,
  z: number,
  blue: boolean,
) {
  const p = ps[id],
    { link, cord } = selection;
  c.save();
  c.lineWidth = 2 / z;
  const water = link && fluidLink(link);
  const accepts = p && link ? targets(ps, p, link) : undefined;
  const proposal = selection.suggestion;
  if (proposal && ps[proposal.source] && ps[proposal.target]) {
    const { source, target, type } = proposal;
    const from = ps[source],
      to = ps[target];
    const a = fluidLink(type)
      ? port(from, true, lines(from).length, type)
      : from;
    const b = fluidLink(type) ? port(to, false) : to;
    c.save();
    c.translate(a.x, a.y);
    c.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    c.scale(1 / z, 1 / z);
    const distance = z * Math.hypot(b.x - a.x, b.y - a.y);
    c.strokeStyle = "#ffed90";
    c.lineWidth = 3;
    c.setLineDash([8, 6]);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(distance, 0);
    c.stroke();
    c.setLineDash([]);
    c.translate(distance / 2, 0);
    c.lineWidth = 5;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-7, -9);
    c.lineTo(5, 0);
    c.lineTo(-7, 9);
    c.stroke();
    c.restore();
  }
  if (p && cord) {
    const a = water
      ? port(p, true, lines(p).length, link)
      : anchor(p, cord.from);
    c.strokeStyle = link === "air" ? "#d9a4ff" : water ? "#70ebff" : "#ffda6e";
    c.setLineDash([6 / z, 4 / z]);
    c.beginPath();
    c.moveTo(a.x, a.y);
    c.lineTo(cord.x, cord.y);
    c.stroke();
    c.setLineDash([]);
  }
  // Use the release hit test so the preview always names the socket that wins.
  const over =
    link && cord && p && accepts
      ? (hitList(ps, cord.x, cord.y, z, accepts)[0] ?? -1)
      : -1;
  if (selection.smart || selection.preview >= 0 || over >= 0 || accepts) {
    ps.forEach((q, i) => {
      const hot = i === selection.preview || i === over;
      if (!hot && !selection.smart?.has(i) && !accepts?.(q)) return;
      c.save();
      c.translate(q.x, q.y);
      c.rotate(rad(q.a));
      c.strokeStyle = hot ? "#ffeb85" : "#72ffdf";
      c.lineWidth = (hot ? 4 : 2) / z;
      c.beginPath();
      c.roundRect(
        -q.w / 2 - 5 / z,
        -q.h / 2 - 5 / z,
        q.w + 10 / z,
        q.h + 10 / z,
        7 / z,
      );
      c.stroke();
      c.restore();
      if (hot) {
        c.save();
        c.translate(q.x, q.y);
        c.scale(1 / z, 1 / z);
        const label = partLabel(ps, i);
        c.font = "bold 16px Nunito";
        c.textAlign = "center";
        const w = c.measureText(label).width + 20,
          dy = q.y * z < 75 ? (q.h * z) / 2 + 26 : (-q.h * z) / 2 - 26;
        c.fillStyle = "#123639";
        c.beginPath();
        c.roundRect(-w / 2, dy - 15, w, 30, 10);
        c.fill();
        c.fillStyle = "#fff1af";
        c.fillText(label, 0, dy + 5);
        c.restore();
      }
    });
  }
  const fraction =
    over >= 0 && cord && link
      ? snapSocket(ps[over], link, cord.x, cord.y)
      : undefined;
  if ((link && p) || blue)
    ps.forEach((q, i) => {
      if (accepts && i !== id && !accepts(q)) return;
      for (const f of slots(q, link ?? "rope")) {
        if (!link && f !== -1 && f !== 1) continue;
        const a = water
          ? port(q, i === id, lines(q).length, link)
          : anchor(q, f);
        const ready = over === i && fraction === f;
        if (ready) {
          c.beginPath();
          c.arc(a.x, a.y, 14 / z, 0, 7);
          c.fillStyle = "#45ffbe55";
          c.fill();
          c.strokeStyle = "#fff8c0";
          c.stroke();
        }
        c.beginPath();
        c.arc(a.x, a.y, (ready ? 12 : link ? 8 : 3) / z, 0, 7);
        c.fillStyle =
          i === id
            ? link === "air"
              ? "#d9a4ff"
              : water
                ? "#70ebff"
                : "#ffbe3f"
            : "#45ffbe";
        c.fill();
        c.strokeStyle = "#102938";
        c.stroke();
        if (link) {
          c.beginPath();
          c.arc(a.x, a.y, (ready ? 4 : 2.5) / z, 0, 7);
          c.fillStyle = ready ? "#fffcd9" : "#143532";
          c.fill();
        }
      }
    });
  if (p && !link && !selection.multi && !p.frozen)
    for (const l of p.links ?? []) {
      if (l.type !== "rope") continue;
      const h = handle(p, l, ps[l.to]);
      c.fillStyle = "#fbbe52";
      c.strokeStyle = "#482514";
      c.beginPath();
      c.roundRect(h.x - 10 / z, h.y - 10 / z, 20 / z, 20 / z, 6 / z);
      c.fill();
      c.stroke();
      c.fillStyle = "#462910";
      c.font = "bold " + 15 / z + "px Nunito";
      c.textAlign = "center";
      c.fillText("↕", h.x, h.y + 5 / z);
    }
  c.restore();
}

export function rotationArrows(c: C, ps: Part[], id: number, z: number) {
  const preview = rotationPreview(ps, id);
  if (!preview) return;
  const { members, blocked, direction, relative } = preview;
  for (const [i, f] of members) {
    const p = ps[i];
    c.save();
    c.translate(p.x, p.y);
    const r = Math.max(8 / z, Math.min(p.w, p.h) * 0.34);
    c.scale(r * (direction * Math.sign(f) || 1), r);
    c.lineJoin = c.lineCap = "round";
    c.beginPath();
    if (blocked || !direction) {
      c.moveTo(-0.42, -0.42);
      c.lineTo(0.42, 0.42);
      c.moveTo(-0.42, 0.42);
      c.lineTo(0.42, -0.42);
    } else {
      if (relative) c.setLineDash([0.32, 0.18]);
      c.arc(0, 0, 1, -Math.PI, 0);
    }
    const ink = () => {
      c.strokeStyle = "#102938";
      c.lineWidth = 0.28;
      c.stroke();
      c.strokeStyle =
        blocked || !direction ? "#ff805c" : relative ? "#fff2b1" : "#66ffcc";
      c.lineWidth = 0.14;
      c.stroke();
    };
    ink();
    if (!blocked && direction) {
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(0.64, -0.25);
      c.lineTo(1, 0.13);
      c.lineTo(1.25, -0.31);
      ink();
    }
    c.restore();
  }
}
