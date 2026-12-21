import { paintScene } from "./art.ts";
import { Run } from "./physics.ts";
import { stage, type Lesson } from "./guide-scenes.ts";

export function demoMarkup(l: Lesson) {
  return `<div class="guideStage"><strong>${l.question}</strong><canvas width="880" height="456" aria-label="${l.question}"></canvas><p role="status"></p></div>
 ${l.keys.includes("plate") ? '<div class="guideLegend"><span>Blue · Signal from plate</span><span>Gold · Power from battery</span></div>' : ""}
 ${l.keys.includes("pump") ? '<div class="guideLegend"><span>Pump → Tank inlet</span><span>Drain ↓ bottom · Overflow ↗ top right</span></div>' : ""}
 <div class="guideButtons"><button class="mint" data-play></button><button data-step>Step</button><button data-replay>Reset</button><button data-vary></button></div>
 <details id="guideBuild"><summary>Build it step by step</summary><ol>${l.steps.map((s) => "<li>" + s + "</li>").join("")}</ol></details>`;
}
export function demo(
  dialog: HTMLDialogElement,
  l: Lesson,
  state: { changed: boolean; ticks: number },
) {
  const canvas = dialog.querySelector("canvas")!,
    c = canvas.getContext("2d")!;
  const status = dialog.querySelector<HTMLElement>(".guideStage p")!;
  const button = (key: string) =>
    dialog.querySelector<HTMLButtonElement>("[data-" + key + "]")!;
  const play = button("play"),
    vary = button("vary");
  const start = () => new Run(l.parts(state.changed), 1, undefined, stage);
  let r = start(),
    request = 0,
    last = 0;
  const end = 360;
  while (r.ticks < state.ticks) r.step();
  function draw() {
    c.setTransform(2, 0, 0, 2, 0, 0);
    c.clearRect(0, 0, stage.width, stage.height);
    c.save();
    paintScene(c, r.parts, r);
    c.restore();
    state.ticks = r.ticks;
    const text = l.result(r);
    if (status.textContent !== text) status.textContent = text;
    const label = request
      ? "Pause"
      : r.ticks === end
        ? "Replay"
        : r.ticks
          ? "Resume"
          : l.start;
    if (play.textContent !== label) play.textContent = label;
    const option = l.change[Number(state.changed)];
    if (vary.textContent !== option) vary.textContent = option;
  }
  function stop() {
    cancelAnimationFrame(request);
    request = last = 0;
  }
  function tick(now: number) {
    if (!dialog.open) return stop();
    const steps = last ? Math.min(5, Math.floor((now - last) * 0.06)) : 1;
    if (steps) last = last && steps < 5 ? last + steps / 0.06 : now;
    for (let n = 0; n < steps && r.ticks < end; n++) r.step();
    request = r.ticks < end ? requestAnimationFrame(tick) : 0;
    if (steps) draw();
  }
  function run() {
    stop();
    if (r.ticks === end) r = start();
    request = requestAnimationFrame(tick);
    draw();
  }
  play.onclick = () => {
    if (request) {
      stop();
      draw();
    } else run();
  };
  button("step").onclick = () => {
    stop();
    if (r.ticks === end) r = start();
    r.step();
    draw();
  };
  button("replay").onclick = () => {
    stop();
    r = start();
    draw();
  };
  vary.onclick = () => {
    stop();
    state.changed = !state.changed;
    r = start();
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) draw();
    else run();
  };
  draw();
  return () => {
    if (request) {
      stop();
      draw();
    }
  };
}
