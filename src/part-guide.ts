import "./guide.css";
import { demoMarkup, demo } from "./guide-demo.ts";
import { lessonFor } from "./guide-scenes.ts";
import {
  inlet,
  outlets,
  airInlet,
  airOutlets,
  reservoir,
} from "./water-links.ts";
import {
  type PartKey,
  manualControl,
  carriesPower,
  electricLoad,
  defs,
  sendsPower,
  takesPower,
  drives,
} from "./registry.ts";
import type { Part } from "./registry.ts";
import { discoveries } from "./discoveries.ts";
import { partners } from "./part-selection.ts";
import { tips, moreTips } from "./guidance.ts";
import { icon, esc } from "./icons.ts";

type Context = {
  origin: string;
  choose?: (k: string) => void;
  board?: { description: string[]; next?: string };
  partner?: (k: string) => void;
  stock?: (k: string) => number;
  preview?: (ps: Part[]) => { picture: string; apply: () => void } | undefined;
};
const related = new Map<string, string>();
function discovery(k: string) {
  if (!related.size) {
    for (const d of discoveries) related.set(d.kind, d.title);
    for (const d of discoveries)
      for (const p of d.start())
        if (!related.has(p.kind)) related.set(p.kind, d.title);
  }
  return related.get(k);
}
function connections(k: string) {
  const cues: string[] = [];
  if (airInlet(k))
    cues.push("Connect an Air hose from a compressor to the inlet.");
  if (airOutlets(k))
    cues.push(
      airOutlets(k) === 2
        ? "Start one Air hose at each outlet."
        : "Start an Air hose here and tap a green inlet.",
    );
  if (inlet(k)) cues.push("Start a Water tube at a pump and tap this inlet.");
  if (reservoir(k))
    cues.push(
      "Open the drain to let water out. When the tank or pool is full, extra water leaves through the overflow.",
    );
  else if (outlets(k))
    cues.push(
      outlets(k) === 2
        ? "Feed two tubes from the splitter."
        : "Start a Water tube here and tap a green inlet.",
    );
  if (manualControl(k))
    cues.push("Wire a battery here first. Then wire this control to a bulb.");
  else if (electricLoad(k))
    cues.push(
      "A gold wire supplies power. To add a sensor, keep the gold wire and add a blue signal wire.",
    );
  else if (k === "battery")
    cues.push(
      "To recharge the battery, start the wire at a generator, turbine or solar panel.",
    );
  else if (takesPower.includes(k))
    cues.push(
      carriesPower(k)
        ? "Start a power wire at a battery and tap this part."
        : "Start a wire at a sensor or timer and tap this part.",
    );
  if (sendsPower.includes(k) && !manualControl(k))
    cues.push(
      carriesPower(k)
        ? "Start a gold power wire here."
        : "Start a blue signal wire here. A bulb also needs a battery.",
    );
  if (k === "winch" || drives.includes(k))
    cues.push(
      "Start a drive belt on the wheel that spins. Tap the part you want it to turn.",
    );
  return cues;
}
const checks: Record<string, string> = {
  levelsensor: "Lower the marker inside the tank so the water can reach it.",
  airpiston:
    "Pin the base and clear the plate’s path. Connect an Air hose from a compressor.",
  compressor:
    "Try the compressor without wires first. Check both ends of the air hose.",
  mirror:
    "Aim from the left. Turn the mirror to 45° and place a laser eye below it.",
  domino: "Move the next domino closer so the first one can knock it over.",
  gear: "Turn on Snap and bring the gear to the motor rim.",
  plate: "Turn the plate face up. Make sure the crate can fall onto it.",
  crate: "Unpin the crate so gravity can pull it down.",
  lamp: "Wire a charged battery to the bulb. If you added a sensor, check that it’s sending a signal.",
  pump: "Try the pump without wires first. Turn off Auto-fill to keep pumping.",
  tank: "If the green drain arrow is showing, tap the tank in Play to close it.",
  laser: "Aim through the centre of the prism. Choose white for three colours.",
  prism: "Use a white beam from the left. A single colour only bends.",
  motor:
    "Move the gear until the rims just touch. Check the red label if the motor stops.",
  battery: "Check starting charge in Properties. Try powering just one bulb.",
};

export function partGuide(
  first: string,
  images: Record<string, string>,
  context: Context,
) {
  const dialog = document.createElement("dialog");
  dialog.className = "partGuide";
  dialog.setAttribute("aria-labelledby", "guideName");
  let state = { changed: false, ticks: 0 };
  let stop: () => void = () => {};
  const trail: {
    state: typeof state;
    kind: string;
    top: number;
    focus: string;
    open: string[];
  }[] = [];
  let current = first;
  const body = () => dialog.querySelector<HTMLElement>(".guideBody")!;
  function draw() {
    stop();
    const lesson = lessonFor(current);
    const more = moreTips[current as PartKey];
    const d = defs[current],
      ideas = partners(current),
      cues = connections(current);
    const read = ([k, text]: [string, string], i: number) =>
      `<button class="${i < 2 ? "pairing" : "wide"}" data-related="${k}" aria-describedby="idea-${k}">${i < 2 ? `<img src="${images[k]}" alt="">` : ""}<span><strong>Read about ${defs[k].name}</strong><span id="idea-${k}">${esc(text)}</span></span>${icon("ChevronRight")}</button>`;
    const origin = context.origin,
      book = discovery(current);
    const board = current === first ? context.board : undefined;
    const next = context.partner && board?.next;
    const stock = context.stock?.(current);
    const supply =
      stock === undefined
        ? ""
        : stock > 0
          ? stock + " left in this puzzle."
          : "You have none left to place. Look for one on the board.";

    dialog.innerHTML = `<div class="guideHead">${trail.length ? '<button data-back aria-label="Previous part">' + icon("ChevronLeft") + "</button>" : icon("BookOpen")}
 <div><small>${origin !== "All" && origin !== d.group ? esc(origin) + " › " : ""}${d.group}</small><h2 id="guideName" tabindex="-1">${d.name}</h2></div>
 <button data-dismiss aria-label="Close guide">${icon("X")}</button></div>
 <div class="guideBody"><div class="guideStory">
 ${
   lesson
     ? demoMarkup(lesson)
     : `<div class="guideStage"><img src="${images[current]}" alt=""><p>${esc(tips[current])}</p></div>
 ${cues.length ? "<h3>Connect it</h3><p>" + cues[0] + "</p>" : ""}`
 }
 ${checks[current] ? "<h3>If you get stuck</h3><p>" + checks[current] + "</p>" : ""}
 ${
   lesson || more || cues.length
     ? `<details id="guideAdvanced"><summary>Advanced · ${cues.length ? "Connections" : "Position"} and tips</summary>
 ${lesson ? "<p>" + esc(tips[current]) + "</p>" : ""}
 ${more ? "<p>" + esc(more) + "</p>" : ""}
 ${
   cues.length
     ? "<p>Select the first part and choose Connect parts. Tap the second part. Check which way the arrow points.</p>" +
       cues
         .slice(lesson ? 0 : 1)
         .map((c) => "<p>" + c + "</p>")
         .join("")
     : ""
 }</details>`
     : ""
 }</div>
 <div class="guideIdeas">
 ${board ? `<h3>Your part</h3>${board.description.map((s) => "<p>" + esc(s) + "</p>").join("")}` : ""}
 ${supply ? "<p>" + supply + "</p>" : ""}
 <h3>Related guides</h3>${ideas.slice(0, 2).map(read).join("")}
 ${
   ideas.length > 2
     ? `<details id="guideMore"><summary>More ideas</summary>${ideas
         .slice(2)
         .map((pair) => read(pair, 2))
         .join("")}</details>`
     : ""
 }
 ${book ? `<h3>Discovery Book</h3><p>Try “${esc(book)}” from the main menu.</p>` : ""}</div></div>
 <div class="guideFoot">
 ${context.preview && lesson ? "<button data-preview-kit>Preview full example</button>" : ""}
 ${next ? `<button class="mint" data-partner="${next}">Try with ${defs[next].name}</button>` : ""}
 ${context.choose ? `<button class="mint" data-place>${icon("Plus")}Place ${d.name}</button>` : "<button data-done>Done</button>"}</div>`;
    if (lesson) stop = demo(dialog, lesson, state);
    body().scrollTop = 0;
    if (dialog.open) dialog.querySelector("h2")!.focus({ preventScroll: true });
  }
  dialog.onclick = (e) => {
    const button = (e.target as HTMLElement).closest("button");
    if (!button) return;
    const next = button.dataset.related;
    if (button.hasAttribute("data-preview-kit")) {
      stop();
      const lesson = lessonFor(current)!;
      const block = lesson.parts(false),
        proposal = context.preview!(block);
      const confirm = document.createElement("dialog");
      confirm.className = "guideConfirm";
      confirm.setAttribute("aria-label", "Preview full example");
      confirm.innerHTML = `<h2>Add ${block.length} parts?</h2>
 <p>Starting setup · ${block.map((p) => defs[p.kind].name).join(" + ")}</p>
 ${lesson.keys.includes("laser") ? "<p>The laser shines white light through the prism.</p>" : lesson.keys.includes("tank") ? "<p>A water tube connects the pump to the tank. The drain starts closed.</p>" : "<p>The plate sends the signal. The battery powers the bulb.</p>"}
 ${proposal ? `<img src="${proposal.picture}" alt="New parts marked with dashed outlines"><p>${block.reduce((n, p) => n + (p.links?.length ?? 0), 0)} connections. The outlined parts will stay together. Undo removes the whole example.</p>` : "<p>This example needs more room. Move a few parts or try a new board.</p>"}
 <div class="guideButtons"><button data-cancel>Cancel</button>${proposal ? '<button class="mint" data-add>Add example</button>' : ""}</div>`;
      confirm.onclose = () => confirm.remove();
      confirm.onclick = (e) => {
        const b = (e.target as HTMLElement).closest("button");
        if (!b) return;
        confirm.close();
        if (b.hasAttribute("data-add")) {
          dialog.close();
          proposal?.apply();
        }
      };
      document.body.append(confirm);
      confirm.showModal();
    } else if (button.dataset.partner) {
      dialog.close();
      context.partner?.(button.dataset.partner);
    } else if (next) {
      trail.push({
        state,
        kind: current,
        top: body().scrollTop,
        focus: next,
        open: Array.from(dialog.querySelectorAll("details[open]"), (x) => x.id),
      });
      state = { changed: false, ticks: 0 };
      current = next;
      draw();
    } else if (button.hasAttribute("data-back")) {
      const last = trail.pop()!;
      state = last.state;
      current = last.kind;
      draw();
      for (const id of last.open)
        dialog.querySelector("#" + id)?.setAttribute("open", "");
      body().scrollTop = last.top;
      dialog
        .querySelector<HTMLButtonElement>(`[data-related="${last.focus}"]`)
        ?.focus({ preventScroll: true });
    } else if (button.matches("[data-place],[data-dismiss],[data-done]")) {
      dialog.close();
      if (button.hasAttribute("data-place")) context.choose?.(current);
    }
  };
  dialog.onclose = () => {
    stop();
    dialog.remove();
  };
  draw();
  document.body.append(dialog);
  dialog.showModal();
  dialog.querySelector("h2")!.focus({ preventScroll: true });
}
