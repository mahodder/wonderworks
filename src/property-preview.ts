import { strokeLimit } from "./hydraulics.ts";
import { vesselMinimum } from "./water-links.ts";
import { part, defs, type Part } from "./registry.ts";
import { Run } from "./physics.ts";
import { paintScene } from "./art.ts";
import { drawTrace } from "./link-path.ts";
import { machineHint } from "./machine-hints.ts";
import type { BoardSize } from "./property-draft.ts";
import { tips } from "./guidance.ts";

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
function previewScale(p: Part) {
  if (["ram", "airpiston", "hydrolift"].includes(p.kind))
    return Math.max(1, (strokeLimit(p) + Math.max(p.w, p.h) + 50) / 180);
  const a = (p.a * Math.PI) / 180,
    cos = Math.abs(Math.cos(a)),
    sin = Math.abs(Math.sin(a));
  return defs[p.kind].round
    ? Math.max(1, p.w / 110)
    : Math.max(1, (p.w * cos + p.h * sin) / 300, (p.w * sin + p.h * cos) / 110);
}

// Run a small, silent scene, isolated from board links, history and replay.
export function sampleScene(source: Part, original?: Part, balance = false) {
  const p: Part = {
    ...source,
    links: undefined,
    motion: undefined,
    x: 200,
    y: 75,
  };
  const scale = Math.max(
    previewScale(p),
    original ? previewScale(original) : 1,
  );
  const width = 400 * scale,
    height = 188 * scale;
  p.x = width / 2;
  p.y = height / 2;
  const parts: Part[] = [p];
  const ball = defs[p.kind].group === "Balls";
  const ground = ["robot", "train", "toy", "car", "mouse", "cat"].includes(
    p.kind,
  );
  if (ball && !p.fixed)
    p.y = p.kind === "balloon" ? height - p.h / 2 : p.h / 2 + 2;
  if (p.kind === "marble" && original) {
    const other = {
      ...original,
      links: undefined,
      motion: undefined,
      x: width * 0.27,
      y: original.h / 2 + 2,
    };
    p.x = width * 0.73;
    parts.push(other);
    if (balance) {
      const beam = part("pivot", width / 2, height * 0.67, 0, width * 0.8, 16);
      parts.push(beam);
      for (const q of [other, p]) q.y = beam.y - beam.h / 2 - q.h / 2 - 1;
    }
  }
  if (ground) p.y = height - p.h / 2 - 1;
  if (p.kind === "laser" || p.kind === "flashlight") p.x = width * 0.24;
  if (p.kind === "windturbine")
    parts.push(part("wind", p.x, p.y, 0, width, height));
  if (p.kind === "motor") {
    p.x = width * 0.19;
    p.links = [{ type: "drive", to: 3, belt: "open" }];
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
      part("gear", width * 0.54, p.y),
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
  const pair = (
    helper: string,
    type: "tube" | "air" | "wire",
    incoming: boolean,
  ) => {
    p.x = width * (incoming ? 0.72 : 0.28);
    parts.push(part(helper, width - p.x, p.y));
    parts[incoming ? 1 : 0].links = [{ type, to: incoming ? 0 : 1 }];
  };
  switch (p.kind) {
    case "tnt":
      pair("switch", "wire", true);
      parts[1].y = height * 0.72;
      parts.push({
        ...part("battery", parts[1].x, height * 0.26),
        links: [{ type: "wire", to: 1 }],
      });
      break;
    case "laser":
      parts.push(part("receiver", width * 0.82, p.y));
      break;
    case "pump":
      pair("tank", "tube", false);
      break;
    case "tank":
    case "gauge":
    case "watermotor":
    case "nozzle":
      pair("pump", "tube", true);
      break;
    case "compressor":
      pair("airtank", "air", false);
      break;
    case "ram":
    case "hydrolift":
    case "airpiston": {
      const air = p.kind === "airpiston";
      pair(air ? "compressor" : "pump", air ? "air" : "tube", true);
      const a = (p.a * Math.PI) / 180;
      p.x = width * 0.63 - (Math.sin(a) * strokeLimit(p)) / 2;
      p.y = height / 2 + (Math.cos(a) * strokeLimit(p)) / 2;
      parts[1].y = p.y;
      break;
    }
    case "airtank":
    case "airmotor":
    case "airnozzle":
    case "inflatable":
    case "airlauncher":
      pair("compressor", "air", true);
      break;
    case "battery":
      pair("lamp", "wire", false);
      break;
    case "lamp":
      pair("battery", "wire", true);
      break;
    case "winch":
      p.y = height * 0.28;
      parts.push(part("crate", p.x, height * 0.82, 0, 44, 44));
      p.links = [{ type: "rope", to: 1 }];
      break;
    case "feeder":
      p.y = height * (p.flip ? 0.75 : 0.25);
      break;
  }
  return new Run(
    parts,
    ball ||
      ground ||
      p.kind === "winch" ||
      p.kind === "feeder" ||
      parts[1]?.kind === "marble" ||
      p.kind === "fan"
      ? 1
      : 0,
    undefined,
    { width, height },
  );
}

export function propertyPreview(
  modal: HTMLDialogElement,
  current: () => Part[],
  original: Part[],
  id: number,
  board: BoardSize,
  gravity: number,
) {
  const panel = modal.querySelector<HTMLElement>(".properties")!;
  const canvas = panel.querySelector("canvas")!,
    c = canvas.getContext("2d")!;
  const tip = panel.querySelector<HTMLElement>(".propTip")!;
  const button = (key: string) =>
    panel.querySelector<HTMLButtonElement>('[data-demo="' + key + '"]')!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let machine = false,
    playing = !still,
    run: Run,
    dirty = true,
    last = 0,
    request = 0;
  let route: HTMLElement | undefined;
  const kind = original[id].kind;
  const compare = kind === "marble";
  let balance = false;
  let highest = [0, 0],
    landed = [false, false];
  function exampleScale() {
    return Math.max(
      previewScale(current()[id]),
      compare ? previewScale(original[id]) : 1,
    );
  }
  function reset() {
    const ps = current();
    run = machine
      ? new Run(ps, gravity, undefined, board)
      : sampleScene(ps[id], compare ? original[id] : undefined, balance);
    highest = [0, 0];
    landed = [false, false];
    dirty = false;
  }
  function observation() {
    if (machine)
      return "Watch your draft run with the parts and connections on your board.";
    const p = run.parts[0];
    const cylinder = run.hydraulics.cylinders.get(0);
    if (cylinder)
      return `Travel ${Math.round(cylinder.travel)} of ${strokeLimit(p)}. Try changing the piston area in Advanced.`;
    switch (kind) {
      case "marble":
        if (balance)
          return "Your changes are on the right. Try increasing Weight. Which side tips down?";
        return landed.every(Boolean)
          ? `Bounce height · Original ${Math.round(highest[1])} · Draft ${Math.round(highest[0])}`
          : "Your changes are on the right. Which marble will bounce higher?";
      case "nozzle":
      case "airnozzle": {
        const up = (p.kind === "airnozzle") !== !!p.flip;
        const angle = p.a + (up ? -90 : 90);
        const arrow = ["→", "↘", "↓", "↙", "←", "↖", "↑", "↗"][
          ((Math.round(angle / 45) % 8) + 8) % 8
        ];
        return (
          "Jet direction " + arrow + "  Try rotating the nozzle in Advanced."
        );
      }
      case "feeder":
        return `Parcels released ${run.circuit.count[0]} of ${p.batchSize ?? 3}. One every ${p.delay ?? 1} s.`;
      case "airtank":
      case "compressor":
        return `Air tank pressure ${Math.round(100 * run.air.pressure(kind === "compressor" ? 1 : 0))}%. Try changing ${kind === "compressor" ? "Filling speed" : "Starting air"} in How it works.`;
      case "motor":
        return run.ticks <= 155
          ? "Power on. Watch the axle."
          : "Power off. Try Brake, Coast or Lock.";
      case "battery":
        return `One bulb connected. Charge left ${Math.ceil(run.power.charge[0] * 100)}%.`;
    }
    const helpers = run.parts
      .slice(1, 4)
      .map((p) => defs[p.kind].name)
      .join(" + ");
    return (
      (helpers ? "With " + helpers + ". " : "") +
      (tips[kind] ?? "Try changing the size or rotation.")
    );
  }
  function draw() {
    const scale = machine ? 1 : exampleScale();
    const { width, height } = machine
      ? board
      : { width: 400 * scale, height: 188 * scale };
    const z = Math.min(canvas.width / width, canvas.height / height) * 0.96;
    c.resetTransform();
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.setTransform(
      z,
      0,
      0,
      z,
      (canvas.width - width * z) / 2,
      (canvas.height - height * z) / 2,
    );
    paintScene(c, run.parts, run);
    if (machine) {
      const source = Number(route?.dataset.owner),
        index = Number(route?.dataset.index);
      const link = run.parts[source]?.links?.[index];
      drawTrace(
        c,
        run.parts,
        z,
        link ? [{ source, index, link }] : [],
        id,
        run,
      );
    }
    if (run.ticks <= 4 || !playing || run.ticks % 30 < 4) {
      const hint = machineHint(run);
      const text = hint ? hint.title + ". " + hint.advice : observation();
      if (tip.textContent !== text) tip.textContent = text;
    }
  }
  function advance(n: number) {
    if (dirty || run.ticks >= 360) reset();
    for (let i = 0; i < n; i++) {
      if (!machine && kind === "tnt" && run.ticks === 120)
        run.circuit.toggles.add(1);
      if (!machine && kind === "motor" && run.ticks === 155)
        run.circuit.toggles.add(1);
      run.step();
      if (compare && !machine && !balance)
        for (const j of [0, 1]) {
          const p = run.parts[j];
          const gap = 188 * exampleScale() - p.y - p.h / 2;
          if (gap < 2) landed[j] = true;
          if (landed[j]) highest[j] = Math.max(highest[j], gap);
        }
    }
    draw();
  }
  function schedule() {
    if (!request) request = requestAnimationFrame(frame);
  }
  function frame(now: number) {
    request = 0;
    if (
      !canvas.isConnected ||
      !modal.open ||
      panel.classList.contains("folded")
    )
      return;
    if (dirty || (playing && now - last >= 33)) {
      last = now;
      advance(playing ? 4 : 1);
    }
    if (playing) schedule();
  }
  function controls() {
    button("play").textContent = playing ? "Pause" : "Play";
    button("machine").setAttribute("aria-pressed", String(machine));
    button("example").setAttribute(
      "aria-pressed",
      String(!machine && !balance),
    );
    if (compare)
      button("balance").setAttribute(
        "aria-pressed",
        String(balance && !machine),
      );
  }
  function refresh() {
    dirty = true;
    schedule();
  }
  panel.addEventListener("click", (e) => {
    const target = (e.target as HTMLElement).closest("button");
    if (!target) return;
    if (target.hasAttribute("data-fold")) {
      schedule();
      return;
    }
    const key = target.dataset.demo;
    const edge = target.closest<HTMLElement>(".propLink");
    if (
      target.matches(".propRoute") ||
      key === "machine" ||
      key === "example" ||
      key === "balance"
    ) {
      if (panel.classList.contains("folded"))
        panel.querySelector<HTMLButtonElement>("[data-fold]")!.click();
      route?.classList.remove("traced");
      route = edge ?? undefined;
      route?.classList.add("traced");
      balance = key === "balance";
      machine = !balance && key !== "example";
      if (machine && original.length > 120) playing = false;
      refresh();
    } else if (key === "play") {
      playing = !playing;
      schedule();
    } else if (key === "step") {
      playing = false;
      advance(1);
    } else if (key === "restart") {
      playing = !still;
      refresh();
    } else return;
    controls();
  });
  controls();
  return refresh;
}
