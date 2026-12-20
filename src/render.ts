import type { Shot } from "./cinema.ts";
import { drawTrace } from "./link-path.ts";
import { activation } from "./link-art.ts";
import { collectLights, spill, reflections } from "./lighting.ts";
import { editorGuide, editorFx } from "./editor-fx.ts";
import { shadePart } from "./depth.ts";
import { dropArt } from "./water-art.ts";
import { labWires } from "./lab-art.ts";
import { previewLight } from "./beam-preview.ts";
import { boardLayout } from "./board.ts";
import { planetReach } from "./science.ts";
import { idleParts } from "./living.ts";
import { reach } from "./black-hole.ts";
import { materials, surface, motorBadges } from "./finish.ts";
import { analysisView } from "./timeline.ts";
import { paper, sketch, sockets, rotationArrows } from "./drafting.ts";
import { overlaps } from "./preview.ts";
import { anchor } from "./sockets.ts";
import { closeTo } from "./actions.ts";
import { data } from "./storage.ts";
import { sprite } from "./sprites.ts";
import { worldArt } from "./workshop-worlds.ts";
import { animate, environments } from "./animation.ts";
import { cables } from "./advanced-art.ts";
import { hints, selection } from "./assembly.ts";
import { drawBeams, drawCaptures, toy } from "./art.ts";
import { defs, labParts, manualControl, rad, type Part } from "./registry.ts";
import { grips, screenPoint, type Box } from "./edit-geometry.ts";
import {
  adjustGuides,
  drawGrips,
  startingOutlines,
  editFeedback,
} from "./edit-overlay.ts";
import { handle } from "./sockets.ts";
import { clamp } from "./builder.ts";
import type { Run } from "./physics.ts";
export const canvas = document.querySelector("canvas")!;
const scenery = document.querySelector<HTMLElement>("#scenery")!;
const field = canvas.parentElement!;
let railSpace = 0;
const c = canvas.getContext("2d")!;
export const view = { z: 1, x: 0, y: 0, zoom: 1, dx: 0, dy: 0 };
// Ease only the initial focus change. Tracking remains exact once acquired.
let focus: { x: number; y: number; start: number } | undefined;
export function acquireFocus() {
  focus = { x: view.dx, y: view.dy, start: performance.now() };
}
export function focusing() {
  return !!focus;
}
function toolBounds() {
  const rect = canvas.getBoundingClientRect();
  return ["tools", "cancelDrag"].flatMap((id) => {
    const el = document.getElementById(id)!;
    if (el.hidden || (id === "tools" && selection.gesture && selection.loupe))
      return [];
    const b = el.getBoundingClientRect();
    return b.width
      ? [
          {
            left: b.left - rect.left,
            right: b.right - rect.left,
            top: b.top - rect.top,
            bottom: b.bottom - rect.top,
          },
        ]
      : [];
  });
}
export function boardGrips(p: Part, ps: Part[], avoid: Box[] = toolBounds()) {
  const obstacles = avoid.slice();
  for (const l of p.links ?? [])
    if (l.type === "rope") {
      const { x, y } = screenPoint(handle(p, l, ps[l.to]), view);
      obstacles.push({
        left: x - 12,
        right: x + 12,
        top: y - 12,
        bottom: y + 12,
      });
    }
  const sides = selection.gesture?.sides;
  return grips(
    p,
    view,
    canvas.clientWidth,
    canvas.clientHeight,
    obstacles,
    sides?.length ? sides : undefined,
    selection.adjust,
  );
}
export function point(e: PointerEvent) {
  const rect = canvas.getBoundingClientRect();
  return [
    (e.clientX - rect.left - view.x) / view.z,
    (e.clientY - rect.top - view.y) / view.z,
  ];
}
export function draw(
  ps: Part[],
  run: Run | undefined,
  sel: number,
  grid: number,
  { width: W, height: H }: { width: number; height: number },
  ghost?: Part,
  hintTarget?: number,
  shot?: Shot,
) {
  const now = performance.now();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const w = canvas.clientWidth,
    h = canvas.clientHeight,
    d = Math.min(devicePixelRatio, 2);
  if (!w || !h) return;
  if (
    canvas.width !== Math.round(w * d) ||
    canvas.height !== Math.round(h * d)
  ) {
    canvas.width = Math.round(w * d);
    canvas.height = Math.round(h * d);
  }
  const layout = boardLayout(w, h, W, H);
  const sw = layout.width + "px",
    sh = layout.height + "px";
  if (scenery.style.width !== sw) scenery.style.width = sw;
  if (scenery.style.height !== sh) scenery.style.height = sh;
  const margin = Math.round((h - layout.height) / 2);
  if (margin !== railSpace) {
    railSpace = margin;
    field.classList.toggle("roomy", margin >= 90);
    field.style.setProperty("--rail-space", margin / 2 + "px");
  }
  const z = layout.z * (shot?.zoom ?? view.zoom);
  const u = Math.max(0, (W * z - layout.innerWidth) / 2),
    v = Math.max(0, (H * z - layout.innerHeight) / 2);
  const camera = shot
    ? { z, x: 0, y: 0, dx: (W / 2 - shot.x) * z, dy: (H / 2 - shot.y) * z }
    : view;
  camera.z = z;
  if (
    !shot &&
    run &&
    analysisView.follow >= 0 &&
    run.parts[analysisView.follow]
  ) {
    const target = run.parts[analysisView.follow];
    view.dx = clamp((W / 2 - target.x) * z, -u, u);
    view.dy = clamp((H / 2 - target.y) * z, -v, v);
    if (focus) {
      const remaining = reduce
        ? 0
        : Math.max(0, 1 - (now - focus.start) / 240) ** 3;
      view.dx += (focus.x - view.dx) * remaining;
      view.dy += (focus.y - view.dy) * remaining;
      if (!remaining) focus = undefined;
    }
  } else focus = undefined;
  camera.dx = clamp(camera.dx, -u, u);
  camera.dy = clamp(camera.dy, -v, v);
  camera.x = (w - W * z) / 2 + camera.dx;
  camera.y = (h - H * z) / 2 + camera.dy;
  c.setTransform(d, 0, 0, d, 0, 0);
  c.clearRect(0, 0, w, h);
  if (run || !data.blueprint) {
    c.save();
    c.translate((w - layout.width) / 2, (h - layout.height) / 2);
    worldArt(
      c,
      environments.indexOf(data.environment),
      reduce ? 0 : (run?.ticks ?? 0),
      layout.width,
      layout.height,
      reduce ? undefined : run?.animation.visit,
    );
    c.restore();
  }
  if (shot) {
    c.save();
    c.beginPath();
    c.rect(
      (w - layout.innerWidth) / 2,
      (h - layout.innerHeight) / 2,
      layout.innerWidth,
      layout.innerHeight,
    );
    c.clip();
  }
  c.translate(camera.x, camera.y);
  c.scale(z, z);
  c.lineWidth = 1 / z;
  const blue = data.blueprint && !run;
  if (blue) paper(c, W, H, z);
  else if (grid && !run) {
    c.fillStyle = "#fff6";
    for (let x = grid; x < W; x += grid)
      for (let y = grid; y < H; y += grid) c.fillRect(x, y, 1.6 / z, 1.6 / z);
  }
  if (!shot && analysisView.ghost.length) {
    c.save();
    c.globalAlpha = 0.28;
    for (const q of analysisView.ghost) toy(c, q);
    c.restore();
  }
  if (run) animate(c, run, W, H);
  const clock = reduce ? 0 : (run?.ticks ?? performance.now() * 0.12);
  const lights = blue
    ? []
    : collectLights(run?.parts ?? ps, run, reduce, clock);
  if (!blue) {
    spill(c, lights, false);
    c.save();
    for (const [i, p] of (run?.parts ?? ps).entries()) {
      if (run?.gone.has(i)) continue;
      shadePart(
        c,
        p,
        ps.length >= 48,
        !run && sel === i && !!selection.readout,
        run?.circuit.active[i],
      );
    }
    c.restore();
  }
  const shown = run?.parts ?? (ghost ? [...ps, ghost] : ps);
  const preview =
    !run && !blue && data.beamPreview ? previewLight(shown, W, H) : undefined;
  labWires(c, shown, run ?? preview, reduce);
  cables(c, run?.parts || ps, run, false, reduce);
  if (preview) {
    c.save();
    c.setLineDash([10, 5]);
    drawBeams(c, preview);
    c.restore();
  }
  if (run) {
    if (!blue) drawBeams(c, run);
    if (data.trails) run.trails.draw(c, run.ticks, z);
    for (const drop of run.machines.drops) dropArt(c, drop, reduce);
  }

  (run?.parts || ps).forEach((p, i) => {
    if (run?.gone.has(i)) return;
    if (blue) return sketch(c, p, z, i === sel);
    const dim =
      !run &&
      selection.smart?.size &&
      i !== sel &&
      !selection.smart.has(i) &&
      i !== selection.preview;
    if (dim) {
      c.save();
      c.globalAlpha *= 0.55;
    }
    const lifted = !run && sel === i && selection.readout.includes(",");
    const pop = run || reduce || !editorFx.pending ? 1 : editorFx.scale(p, now);
    const size =
      lifted && !reduce
        ? 1 + Math.min(0.06, 5 / (Math.max(p.w, p.h) * z))
        : pop;
    if (size !== 1) {
      c.save();
      c.translate(p.x, p.y);
      c.scale(size, size);
      c.translate(-p.x, -p.y);
    }
    const still = reduce && !!run;
    const motion = run?.animation.get(i);
    if (!(
      ps.length >= 24 &&
      sprite(
        c,
        p,
        ps.length,
        reduce ? undefined : motion,
        run?.circuit.active[i],
      )
    ))
      toy(
        c,
        p,
        still && run
          ? 1
          : (run?.ticks ??
              (idleParts.has(p.kind) && !reduce
                ? performance.now() * 0.12
                : 0)) *
              0.65 *
              (p.kind === "belt" && run && !run.circuit.active[i] ? 0 : 1) *
              (p.reverse ? -1 : 1),
        run && manualControl(p.kind)
          ? run.circuit.closed.has(i)
          : (run?.circuit.active[i] ??
              (["blackhole", "planet", "forcefield", "wormhole"].includes(
                p.kind,
              ) ||
                p.kind === "candle" ||
                ((p.kind === "tank" || p.kind === "basin") && p.open) ||
                ((p.kind === "tap"||p.kind==="airvalve") && !p.reverse) ||
                ((p.kind === "switch"||p.kind==="diverter") && p.reverse))),
        run?.circuit.count[i],
        p.kind === "blackhole" && run
          ? Math.max(
              run.holes.lit.has(i) ? 0.85 : 0,
              reduce
                ? 0
                : 1 - (run.ticks - (run.holes.swallowed.get(i) ?? -100)) / 36,
            )
          : run &&
              (p.kind === "battery" ||
                (labParts.has(p.kind) && defs[p.kind].group === "Power"))
            ? run.power.reading(i, p.kind)
            : run && p.kind === "spring" && !reduce
              ? run.materials.compression(i, run.ticks)
              : (run?.hydraulics.cylinders.get(i)?.travel ??
                run?.reservoirs.level(i) ??
                run?.actions.visual.get(i)),
        run?.distance[i],
        run?.currentNote(i),
        reduce ? undefined : run?.living.poses.get(i),
        reduce
          ? motion &&
            (p.kind === "motor" ||
              p.kind === "winch" ||
              p.kind === "lamp" ||
              p.kind === "windturbine")
            ? { ...motion, reduced: true }
            : undefined
          : motion,
      );
    if (size !== 1) c.restore();
    if (dim) c.restore();
    if (run && (p.kind === "battery" || p.kind === "cell")) {
      const charge = run.power.charge[i],
        flow = run.power.flow[i];
      const text =
        (flow > 0 ? "↑ " : flow < 0 ? "↓ " : "") +
        (charge === 0 ? "Empty" : Math.min(100, Math.ceil(charge * 100)) + "%");
      const colour =
        charge <= 0.2 && flow <= 0
          ? "#ffac81"
          : flow > 0
            ? "#7affca"
            : "#ffdf92";
      c.save();
      c.translate(p.x, p.y);
      const scale = Math.min(1.5, Math.max(1, 1 / z));
      c.scale(scale, scale);
      c.font = "600 14px Nunito, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      const half = c.measureText(text).width / 2 + 8;
      const edge =
        (Math.abs(Math.sin(rad(p.a))) * p.w +
          Math.abs(Math.cos(rad(p.a))) * p.h) /
        2;
      const y = (p.y + edge + 26 * scale > H ? -1 : 1) * (edge / scale + 13);
      c.beginPath();
      c.roundRect(-half, y - 10, half * 2, 20, 9);
      c.fillStyle = "#0b262bf5";
      c.fill();
      c.strokeStyle = colour;
      c.lineWidth = 1.4;
      c.stroke();
      c.fillStyle = colour;
      c.fillText(text, 0, y + 0.5);
      c.restore();
    }
    reflections(c, p, lights, clock);
    if (
      run &&
      !reduce &&
      motion?.poweredAt !== undefined &&
      run.circuit.sources[i].length &&
      run.circuit.active[i]
    )
      activation(
        c,
        p.x,
        p.y,
        Math.max(p.w, p.h) * 0.51,
        run.ticks - motion.poweredAt,
      );
    const fill = run?.fields.water.fill.get(run.bodies[i]);
    if (fill && !blue && p.w > 24 && p.h > 12) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate(rad(p.a));
      const depth = (p.h - 12) * fill;
      c.fillStyle = "#40c5f4aa";
      c.fillRect(12 - p.w / 2, p.h / 2 - 12 - depth, p.w - 24, depth);
      c.fillStyle = "#d2fbff";
      c.fillRect(12 - p.w / 2, p.h / 2 - 12 - depth, p.w - 24, 2);
      c.restore();
    }
  });
  if (run && !reduce && !blue) {
    run.animation.water.draw(c, run);
    run.animation.impacts.draw(c, run.ticks);
    drawCaptures(c, run);
  }
  if(run)for(const [body,parcel] of run.factory.loose)toy(c,{...parcel,x:body.position.x,y:body.position.y,a:body.angle*180/Math.PI});
  if (run)
    for (const { body: b } of run.actions.balls) {
      const { x, y } = b.position,
        r = b.circleRadius!;
      const g = c.createRadialGradient(x - r * 0.3, y - r * 0.4, 1, x, y, r);
      g.addColorStop(0, "#fffbe7");
      g.addColorStop(0.35, r > 10 ? "#fc6897" : "#ffbe56");
      g.addColorStop(1, r > 10 ? "#a12664" : "#a64d28");
      c.fillStyle = g;
      c.strokeStyle = "#402435";
      c.lineWidth = 2;
      c.beginPath();
      c.arc(x, y, r, 0, 7);
      c.fill();
      c.stroke();
    }
  if (!blue)
    (run?.parts ?? ps).forEach((p, i) => {
      if (!run?.gone.has(i) && (p.kind === "plank" || p.kind === "beam"))
        surface(c, p);
    });
  spill(c, lights, true, run);
  cables(c, run?.parts ?? ps, run, true);
  if (run) materials(c, run, z, !shot && analysisView.diagnostics);
  if (shot) {
    c.restore();
    return camera;
  }
  if (run && analysisView.vectors) {
    c.save();
    c.strokeStyle = "#abffcf";
    c.lineWidth = 2 / z;
    c.lineCap = "round";
    run.bodies.forEach((b, i) => {
      if (run.gone.has(i) || b.isStatic || b.speed < 0.05) return;
      c.save();
      c.translate(b.position.x, b.position.y);
      c.rotate(Math.atan2(b.velocity.y, b.velocity.x));
      const size = clamp(b.speed * 7, 12, 130);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(size, 0);
      c.lineTo(size - 8, 5);
      c.moveTo(size, 0);
      c.lineTo(size - 8, -5);
      c.stroke();
      c.restore();
    });
    c.restore();
  }
  if (run && hintTarget !== undefined && !run.gone.has(hintTarget)) {
    const p = run.parts[hintTarget];
    c.save();
    c.translate(p.x, p.y);
    c.rotate(rad(p.a));
    const pad = 8 / z;
    c.beginPath();
    c.roundRect(
      -p.w / 2 - pad,
      -p.h / 2 - pad,
      p.w + 2 * pad,
      p.h + 2 * pad,
      defs[p.kind].round ? p.w / 2 + pad : pad,
    );
    c.lineWidth = 6 / z;
    c.strokeStyle = "#173331";
    c.stroke();
    c.lineWidth = 3 / z;
    c.strokeStyle = "#ffdf68";
    c.stroke();
    // Keep the pointer legible even when a warning already rings the shaft.
    c.rotate(-rad(p.a));
    const edge = defs[p.kind].round
      ? p.w / 2
      : (Math.abs(p.w * Math.cos(rad(p.a))) +
          Math.abs(p.h * Math.sin(rad(p.a)))) /
        2;
    c.scale(p.x + edge + 34 / z < W ? 1 / z : -1 / z, 1 / z);
    c.translate(edge * z + 9, 0);
    const pointer = clamp(z * 2.2, 0.6, 1);
    c.scale(pointer, pointer);
    c.beginPath();
    c.moveTo(0, 0);
    c.lineTo(18, -10);
    c.lineTo(18, 10);
    c.closePath();
    c.lineJoin = "round";
    c.lineWidth = 3;
    c.strokeStyle = "#173331";
    c.stroke();
    c.fillStyle = "#ffdf68";
    c.fill();
    c.restore();
  }
  if (run) motorBadges(c, run, z, W, H, reduce);
  if (ghost) {
    if (!blue) shadePart(c, ghost, false, true);
    c.globalAlpha = 0.76;
    toy(c, ghost);
    c.globalAlpha = 1;
  }
  if (selection.highlight.length || selection.traceId >= 0)
    drawTrace(c, shown, z, selection.highlight, selection.traceId, run);
  const p = ps[sel];
  const cutter = ghost ?? p;
  if (run || blue || reduce) editorFx.clear();
  else editorFx.draw(c, z);
  if (!run && (cutter?.kind === "blackhole" || cutter?.kind === "planet")) {
    c.save();
    c.beginPath();
    c.arc(
      cutter.x,
      cutter.y,
      cutter.kind === "planet" ? planetReach(cutter) : reach(cutter),
      0,
      Math.PI * 2,
    );
    c.fillStyle = "#a170ff18";
    c.fill();
    c.strokeStyle = "#debaff";
    c.setLineDash([5 / z, 6 / z]);
    c.lineWidth = 2 / z;
    c.stroke();
    c.restore();
  }
  if (!run && cutter?.kind === "scissors") {
    const ready = ps.some((a) =>
      a.links?.some(
        (l) =>
          l.type === "rope" &&
          closeTo(cutter, anchor(a, l.from), anchor(ps[l.to], l.end), l.length),
      ),
    );
    c.save();
    c.beginPath();
    c.arc(cutter.x, cutter.y, Math.min(cutter.w, cutter.h) * 0.35, 0, 7);
    c.strokeStyle = ready ? "#82ffad" : "#ffeaad";
    c.lineWidth = (ready ? 4 : 2) / z;
    if (!ready) c.setLineDash([4 / z, 5 / z]);
    c.stroke();
    c.restore();
  }
  if (!run && selection.gesture) startingOutlines(c, selection.gesture, z);
  if (
    !run &&
    (selection.loupe || (ghost && selection.snapLabel)) &&
    !selection.gesture &&
    cutter
  )
    editFeedback(
      c,
      view,
      d,
      cutter,
      [],
      undefined,
      selection.loupe,
      ghost ? selection.snapLabel : selection.readout,
      toolBounds(),
    );
  if (!run) {
    if (cutter && !selection.link && !selection.multi)
      rotationArrows(c, shown, ghost ? ps.length : sel, z);
    hints(c, ps, sel, z);
    if (cutter && !selection.link && !selection.multi)
      editorGuide(
        c,
        cutter,
        z,
        !!ghost,
        selection.gesture?.kind === "rotate" &&
          selection.adjust?.mode !== "turn",
        selection.guideX,
        selection.guideY,
      );
    sockets(c, ps, sel, z, blue);
    if (
      cutter &&
      (ghost || selection.readout || selection.adjust) &&
      overlaps(ghost ? [...ps, ghost] : ps, ghost ? ps.length : sel)
    ) {
      c.save();
      c.translate(cutter.x, cutter.y);
      c.fillStyle = "#a33121";
      c.beginPath();
      c.roundRect(-40 / z, cutter.h / 2 + 7 / z, 80 / z, 22 / z, 7 / z);
      c.fill();
      c.fillStyle = "#fff";
      c.textAlign = "center";
      c.font = "bold " + 13 / z + "px Nunito";
      c.fillText("Overlap", 0, cutter.h / 2 + 23 / z);
      c.restore();
    }
  }
  if (p && !run && !selection.multi && !selection.link && !p.frozen) {
    c.save();
    c.translate(p.x, p.y);
    c.rotate(rad(p.a));
    c.lineWidth = 2 / z;
    c.strokeStyle = "#ffe26c";
    c.beginPath();
    c.roundRect(
      -p.w / 2 - 3 / z,
      -p.h / 2 - 3 / z,
      p.w + 6 / z,
      p.h + 6 / z,
      5 / z,
    );
    c.stroke();
    c.restore();
    const avoid = toolBounds();
    const points = boardGrips(p, ps, avoid);
    if (selection.gesture || (selection.readout && !selection.loupe))
      editFeedback(
        c,
        view,
        d,
        p,
        points,
        selection.gesture,
        selection.loupe,
        selection.readout,
        avoid,
      );
    if (selection.adjust)
      adjustGuides(c, view, d, p, selection.adjust, ps, selection.gesture);
    drawGrips(c, points, p, d, selection.adjust?.mode === "size");
  }
}
