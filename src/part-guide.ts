import { inlet, outlets, airInlet, airOutlets } from "./water-links.ts";
import {
  manualControl,
  carriesPower,
  electricLoad,
  defs,
  sendsPower,
  takesPower,
  drives,
} from "./registry.ts";
import { interactions } from "./examples.ts";
import { tips } from "./guidance.ts";
import { icon } from "./icons.ts";

// A second native dialog keeps the original search, scroll and inspector intact.
export function partGuide(
  first: string,
  images: Record<string, string>,
  choose?: (kind: string) => void,
) {
  const dialog = document.createElement("dialog");
  dialog.className = "partGuide";
  dialog.setAttribute("aria-labelledby", "guideName");
  const trail: string[] = [];
  let current = first;
  const draw = () => {
    const d = defs[current];
    const links = [
      airInlet(current) ? "Air inlet" : "",
      airOutlets(current) === 2
        ? "Two air outlets"
        : airOutlets(current)
          ? "Air outlet"
          : "",
      inlet(current) ? "Water inlet" : "",
      outlets(current)
        ? outlets(current) === 2
          ? "Two water outlets"
          : "Water outlet"
        : "",
      sendsPower.includes(current)
        ? carriesPower(current)
          ? "Sends power"
          : "Sends a signal"
        : "",
      takesPower.includes(current)
        ? electricLoad(current) || carriesPower(current)
          ? "Takes power"
          : "Takes a signal"
        : "",
      current === "winch"
        ? "Accepts a drive belt"
        : drives.includes(current)
          ? "Drives a belt"
          : "",
    ].filter(Boolean);
    dialog.innerHTML = `
 <div class="row">
 ${trail.length ? '<button data-back aria-label="Previous part">' + icon("ChevronLeft") + "</button>" : icon("BookOpen")}
 <h2 id="guideName" tabindex="-1">${d.name}</h2>
 <button data-dismiss aria-label="Close guide">${icon("X")}</button></div>
 <div class="guideHero"><img src="${images[current]}" alt="">
 <div><strong>${d.group}</strong>${links.map((s) => "<span>" + s + "</span>").join("")}</div></div>
 <h3>How to use it</h3><p>${tips[current]}</p>
 ${!manualControl(current) && interactions[current].some(([k]) => manualControl(k)) ? "<p>Using a toggle or button? Wire a battery to it first.</p>" : ""}
 ${electricLoad(current) ? "<p>Using a sensor or a timer? Add a gold wire from a battery as well as the blue signal wire.</p>" : ""}
 <h3>Try it with</h3>
 ${interactions[current]
   .map(
     ([
       k,
       text,
     ]) => `<button class="pairing" data-related="${k}" aria-label="Read about ${defs[k].name}" aria-describedby="idea-${k}">
 <img src="${images[k]}" alt=""><span><strong>${defs[k].name}</strong><span id="idea-${k}">${text}</span></span>${icon("ChevronRight")}</button>`,
   )
   .join("")}
 <details><summary>How do I connect parts?</summary><p>Place both parts. Select either part, choose Connect parts and tap its partner. Check the arrow and choose what to do. You can also start at the source, choose a link and tap a green target. Tap an existing line to trace or move it. For a drive belt, start at the turning wheel. For an Air hose, start at a compressor or a free air outlet and choose a green inlet. A splitter can feed two hoses. For a Water tube or Flexible hose, start at a pump, funnel or fitting with a free outlet.</p></details>
 ${choose ? '<button class="wide mint" data-place>' + icon("Plus") + "<span>Use " + d.name + "</span></button>" : ""}`;
    dialog.scrollTop = 0;
    if (dialog.open) dialog.querySelector("h2")!.focus({ preventScroll: true });
  };
  dialog.onclick = (e) => {
    const button = (e.target as HTMLElement).closest("button");
    if (!button) return;
    if (button.dataset.related) {
      trail.push(current);
      current = button.dataset.related;
      draw();
    } else if (button.hasAttribute("data-back")) {
      current = trail.pop()!;
      draw();
    } else {
      dialog.close();
      if (button.hasAttribute("data-place")) choose?.(current);
    }
  };
  dialog.onclose = () => dialog.remove();
  draw();
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector("h2")!.focus({ preventScroll: true });
}
