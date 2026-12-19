import { toy } from "./art.ts";
import { part, rad } from "./registry.ts";
import { sampleScene } from "./property-preview.ts";

// One small silent scene at a time. Never run the whole shelf.
export function shelfPreview(shelf: HTMLElement) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current: HTMLElement | undefined,
    frame = 0,
    delay = 0;
  const stop = () => {
    cancelAnimationFrame(frame);
    clearTimeout(delay);
    current?.querySelector("canvas")?.remove();
    current = undefined;
  };
  function start(e: Event) {
    const tile = (e.target as HTMLElement).closest<HTMLElement>(
      "[data-sample]",
    );
    if (!tile || tile === current || reduced.matches) return;
    stop();
    current = tile;
    delay = window.setTimeout(() => {
      if (!tile.isConnected || !tile.closest("dialog[open]")) return stop();
      const p = part(tile.dataset.sample!, 0, 0);
      const run = sampleScene(p);
      const canvas = document.createElement("canvas");
      canvas.width = 336;
      canvas.height = 192;
      canvas.setAttribute("aria-hidden", "true");
      const c = canvas.getContext("2d")!;
      const co = Math.abs(Math.cos(rad(p.a))),
        si = Math.abs(Math.sin(rad(p.a)));
      const scale = Math.min(
        296 / (p.w * co + p.h * si),
        168 / (p.h * co + p.w * si),
      );
      tile.querySelector(".exhibit")!.append(canvas);
      let last = 0;
      const paint = (now: number) => {
        if (
          !canvas.isConnected ||
          !canvas.closest("dialog[open]") ||
          reduced.matches ||
          !tile.matches(":hover,:focus-visible,:active") ||
          run.ticks >= 288
        )
          return stop();
        if (now - last >= 32) {
          last = now;
          for (let i = 0; i < 4; i++) run.step();
          if (run.gone.has(0)) return stop();
          c.resetTransform();
          c.clearRect(0, 0, 336, 192);
          c.translate(168, 96);
          c.scale(scale, scale);
          const k = p.kind,
            t = run.ticks;
          const shown =
            k === "gear" || k === "wheel" ? { ...p, a: p.a + t * 0.68 } : p;
          toy(
            c,
            shown,
            t * 0.65,
            run.circuit.active[0],
            run.circuit.count[0],
            run.hydraulics.cylinders.get(0)?.travel ??
              run.reservoirs.level(0) ??
              run.actions.visual.get(0),
            run.distance[0],
            run.currentNote(0),
            run.living.poses.get(0),
            run.animation.get(0),
          );
        }
        frame = requestAnimationFrame(paint);
      };
      frame = requestAnimationFrame(paint);
    }, 120);
  }
  shelf.onpointerover = start;
  shelf.addEventListener("focusin", start);
  shelf.onpointerdown = start;
  shelf.onscroll = stop;
}
