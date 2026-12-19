import { vesselMinimum } from "./water-links.ts";
import { manualControl, part, defs, type Part } from "./registry.ts";
import { controls, update } from "./inspector.ts";
import { clamp } from "./builder.ts";
import { Run } from "./physics.ts";
import { toy, drawBeams } from "./art.ts";

export function dimensionsControls(p: Part) {
  const round = defs[p.kind].round;
  function size(
    key: "width" | "height",
    title: string,
    value: number,
    max: number,
  ) {
    return `<div class="partSize"><label for="${key}">${title}</label><input type="range" aria-label="${title} slider" data-size="${key}" min="${vesselMinimum(p.kind)}" max="${max}" value="${value}"><input id="${key}" type="number" min="${vesselMinimum(p.kind)}" max="${max}" value="${value}"></div>`;
  }
  return (
    size(
      "width",
      round ? "Diameter" : "Width",
      p.w,
      round ? 200 : Math.max(500, p.w),
    ) + (round ? "" : size("height", "Height", p.h, Math.max(260, p.h)))
  );
}
export function readSize(p: Part) {
  const read = (key: string) => {
    const input = document.getElementById(key) as HTMLInputElement;
    return clamp(+input.value, +input.min, +input.max);
  };
  p.w = read("width");
  p.h = defs[p.kind].round ? p.w : read("height");
  p.fixed = (document.getElementById("fixed") as HTMLInputElement).checked;
}

function previewScale(p: Part) {
  const a = (p.a * Math.PI) / 180,
    cos = Math.abs(Math.cos(a)),
    sin = Math.abs(Math.sin(a));
  return defs[p.kind].round
    ? Math.max(1, p.w / 110)
    : Math.max(1, (p.w * cos + p.h * sin) / 300, (p.w * sin + p.h * cos) / 110);
}

// Run a small, silent scene, isolated from board links, history and replay.
export function sampleScene(source: Part) {
  const p = { ...source, links: undefined, motion: undefined, x: 200, y: 75 };
  const scale = previewScale(p);
  const width = 400 * scale,
    height = 150 * scale;
  p.x = width / 2;
  p.y = height / 2;
  const parts: Part[] = [p];
  const ball = defs[p.kind].group === "Balls";
  const ground = ["robot", "train", "toy", "car", "mouse", "cat"].includes(
    p.kind,
  );
  if (ball && !p.fixed)
    p.y = p.kind === "balloon" ? height - p.h / 2 : p.h / 2 + 2;
  if (ground) p.y = height - p.h / 2 - 1;
  if (p.kind === "laser" || p.kind === "flashlight") p.x = width * 0.24;
  if (p.kind === "windturbine")
    parts.push(part("wind", p.x, p.y, 0, width, height));
  if (p.kind === "motor") {
    parts.push(
      {
        ...part("switch", width - 44, 35),
        reverse: true,
        links: [{ type: "wire", to: 0 }],
      },
      {
        ...part("battery", width - 44, height - 46),
        links: [{ type: "wire", to: 1 }],
      },
    );
  }
  if (p.kind === "spring" || p.kind === "belt") {
    p.y = height - p.h / 2 - 5;
    parts.push(part("marble", p.x, 22));
  }
  if (p.kind === "magnet") parts.push(part("steel", p.x + 125, p.y));
  if (p.kind === "fan") {
    p.y = height - p.h / 2;
    parts.push(part("beach", p.x, p.y - p.h / 2 - 24, 0, 42, 42));
  }
  return new Run(
    parts,
    ball || ground || parts[1]?.kind === "marble" || p.kind === "fan" ? 1 : 0,
    undefined,
    { width, height },
  );
}

export function propertyPreview(modal: HTMLDialogElement, source: Part) {
  const panel = modal.querySelector<HTMLElement>(".properties")!;
  const canvas = panel.querySelector("canvas")!,
    c = canvas.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let run: Run,
    changed = true,
    last = 0;
  const read = () => {
    const p = { ...source };
    readSize(p);
    update(p);
    p.a =
      Number((panel.querySelector("#angle") as HTMLInputElement).value) % 360;
    run = sampleScene(p);
    const zoom = 2 / previewScale(p);
    c.setTransform(zoom, 0, 0, zoom, 0, 0);
  };
  function paint(now: number) {
    if (!canvas.isConnected || !modal.open) return;
    if (changed || (!still && now - last >= 33)) {
      if (changed || run.ticks >= 240) read();
      changed = false;
      last = now;
      for (let i = 0; i < (still ? 1 : 4); i++) {
        if (run.ticks === 155 && source.kind === "motor")
          run.circuit.toggles.add(1);
        run.step();
      }
      c.save();
      c.resetTransform();
      c.clearRect(0, 0, canvas.width, canvas.height);
      c.restore();
      drawBeams(c, run);
      run.parts.forEach((q, i) => {
        if (
          run.gone.has(i) ||
          (i > 0 && (source.kind === "motor" || source.kind === "windturbine"))
        )
          return;
        toy(
          c,
          q,
          run.ticks * 0.65,
          manualControl(q.kind)
            ? run.circuit.closed.has(i)
            : run.circuit.active[i],
          run.circuit.count[i],
          run.hydraulics.cylinders.get(i)?.travel ??
            run.reservoirs.level(i) ??
            run.actions.visual.get(i),
          run.distance[i],
          run.currentNote(i),
          run.living.poses.get(i),
          run.animation.get(i),
        );
      });
      if (source.kind === "motor") {
        c.save();
        c.resetTransform();
        c.scale(2, 2);
        c.fillStyle = "#ffedbc";
        c.font = "bold 17px Nunito";
        c.fillText(run.ticks <= 155 ? "Power on" : "Power off", 14, 24);
        c.restore();
      }
    }
    if (!still) requestAnimationFrame(paint);
  }
  panel.addEventListener("input", (e) => {
    const input = e.target as HTMLInputElement;
    if (input.id === "startAt" || input.id === "stopAt") {
      const start = panel.querySelector<HTMLInputElement>("#startAt")!;
      const stop = panel.querySelector<HTMLInputElement>("#stopAt")!;
      if (+start.value >= +stop.value) {
        const adjust = input === start ? stop : start;
        adjust.value = String(+input.value + (input === start ? 5 : -5));
        adjust.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
    if (input.dataset.size) {
      const field = panel.querySelector<HTMLInputElement>(
        "#" + input.dataset.size,
      )!;
      field.value = input.value;
      field.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
    if (input.id === "width" || input.id === "height")
      panel.querySelector<HTMLInputElement>(
        '[data-size="' + input.id + '"]',
      )!.value = input.value;
    changed = true;
    if (still) requestAnimationFrame(paint);
  });
  panel.querySelector("#defaults")!.addEventListener("click", () => {
    const fresh = part(source.kind, source.x, source.y, source.a);
    const templates = document.createElement("div");
    templates.innerHTML = dimensionsControls(fresh) + controls(fresh);
    for (const el of panel.querySelectorAll<HTMLInputElement>(
      ".partSettings input,.partSettings select",
    )) {
      const value =
        el.id && templates.querySelector<HTMLInputElement>("#" + el.id);
      if (el.id === "rest") {
        el.checked = true;
        continue;
      }
      if (!value || el.id === "angle") continue;
      if (el.type === "checkbox") el.checked = value.checked;
      else el.value = value.value;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    modal.scrollTop = 0;
  });
  modal.addEventListener("close", () => canvas.remove(), { once: true });
  requestAnimationFrame(paint);
}
