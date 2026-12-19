import { titleArt, coverFrame } from "./title-art.ts";

// Keep the real buttons in the DOM. Remove the decorative layer while editing.
export function menuMechanism(menu: HTMLElement) {
  const cover = new Image();
  const layer = document.createElement("canvas");
  layer.className = "mechanism";
  layer.setAttribute("aria-hidden", "true");
  const c = layer.getContext("2d")!;
  let time = 0,
    previous = -100,
    hello = -5;
  const greet = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const { x, y, z } = coverFrame(menu.clientWidth, menu.clientHeight);
    if (Math.hypot((e.clientX - x) / z - 1350, (e.clientY - y) / z - 300) < 189)
      hello = time;
  };
  menu.addEventListener("pointerdown", greet);
  return (now: number, active: boolean, still: boolean) => {
    if (menu.hidden || still) {
      if (layer.isConnected) layer.remove();
      previous = -100;
      return;
    }
    if (!active || now - previous < 32) return;
    if (!cover.src) {
      const url = getComputedStyle(menu).getPropertyValue("--cover-art").trim();
      cover.src = url.slice(4, -1).replace(/^["']|["']$/g, "");
    }
    if (!cover.naturalWidth) return;
    if (!layer.isConnected) menu.prepend(layer);
    const w = menu.clientWidth,
      h = menu.clientHeight,
      d = Math.min(devicePixelRatio, 1.5);
    if (
      layer.width !== Math.round(w * d) ||
      layer.height !== Math.round(h * d)
    ) {
      layer.width = Math.round(w * d);
      layer.height = Math.round(h * d);
    }
    time += Math.min(70, now - previous) / 1000;
    previous = now;
    c.setTransform(d, 0, 0, d, 0, 0);
    c.clearRect(0, 0, w, h);
    titleArt(c, cover, w, h, time, time - hello < 1.45);
    const gear = menu.querySelector<SVGElement>("h1 svg");
    if (gear) gear.style.transform = "rotate(" + time * 22 + "deg)";
  };
}
