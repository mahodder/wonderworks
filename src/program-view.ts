import { icon } from "./icons.ts";
import {
  readProgram,
  starter,
  stepLimit,
  type Instruction,
  type Command,
} from "./program.ts";
import { defs, type Part } from "./registry.ts";
import type { Run } from "./physics.ts";

const captions = { go: "Go", back: "Back", wait: "Wait" };
const symbols = {
  go: "ChevronRight",
  back: "ChevronLeft",
  wait: "Pause",
} as const;
const times = [
  0.1, 0.2, 0.3, 0.4, 0.5, 0.8, 1, 1.5, 2, 3, 4, 5, 8, 10, 15, 20, 30,
];

function row(step: Instruction, i: number) {
  const n = i + 1;
  const options =
    typeof step.until === "number" && !times.includes(step.until)
      ? [...times, step.until].sort((a, b) => a - b)
      : times;
  return `<div class="programStep" data-command="${step.action}">
 <strong>${n}</strong>
 <select aria-label="Step ${n} action" data-action="${i}">${Object.entries(
   captions,
 )
   .map(
     ([k, v]) =>
       `<option value="${k}" ${step.action === k ? "selected" : ""}>${v}</option>`,
   )
   .join("")}</select>
 <select aria-label="Step ${n} length" data-length="${i}"><option value="signal" ${step.until === "signal" ? "selected" : ""}>Until signal</option>${options.map((t) => `<option value="${t}" ${step.until === t ? "selected" : ""}>${t} s</option>`).join("")}</select>
 <button data-remove="${i}" aria-label="Remove step ${n}" title="Remove step">${icon("X")}</button></div>`;
}
export function programEditor(
  modal: HTMLDialogElement,
  ps: Part[],
  id: number,
  images: Record<string, string>,
  running: boolean,
  apply: (value: ReturnType<typeof starter>) => void,
) {
  const p = ps[id],
    draft = structuredClone(p.program ?? starter());
  const outputs = (p.links ?? [])
    .filter((l) => l.type === "wire")
    .map((l) => ps[l.to]);
  const inputs = ps.filter((q) =>
    q.links?.some((l) => l.type === "wire" && l.to === id),
  );
  const root = modal.querySelector<HTMLElement>(".programEditor")!;
  const name = (list: Part[], fallback: string) =>
    list.length
      ? defs[list[0].kind].name +
        (list.length > 1 ? " + " + (list.length - 1) : "")
      : fallback;
  const picture = (list: Part[]) =>
    list.length ? `<img src="${images[list[0].kind]}" alt="">` : "";
  root.innerHTML = `<div class="programBody">
 <div class="programFlow">${picture(inputs)}<span>${name(inputs, "No input")}</span>${icon("ChevronRight")}<img class="boardPicture" src="${images.controller}" alt="Program board">${icon("ChevronRight")}<span>${name(outputs, "No output")}</span>${picture(outputs)}</div>
 <p>Go and Back send power. Wait turns it off. Back makes a connected bot walk the other way.</p>
 <div class="programRows"></div>
 <div class="programOptions"><button id="addStep">${icon("Plus")}Add step</button><label>${icon("Repeat")}Repeat<input type="checkbox" id="loop" ${draft.loop ? "checked" : ""}></label></div>
 <p id="signalNote"></p>
 <details class="fineSteps"><summary>Advanced · timing and order</summary><div></div></details>
 </div>
 <div class="programActions"><button id="starterSteps">Use starter</button><button class="mint" id="applyProgram">${icon("Play")}${running ? "Apply & restart" : "Apply"}</button></div>`;
  const find = <T extends HTMLElement = HTMLElement>(s: string) =>
    root.querySelector<T>(s)!;
  const loop = find<HTMLInputElement>("#loop");
  const add = find<HTMLButtonElement>("#addStep");
  const submit = find<HTMLButtonElement>("#applyProgram");
  const fine = find(".fineSteps div");
  const note = find("#signalNote");
  function refreshNote() {
    note.textContent = !outputs.length
      ? "Connect a wire from the board to a bot or bulb."
      : draft.steps.some((s) => s.until === "signal")
        ? inputs.length
          ? "With Until signal, the next step starts when a new signal arrives."
          : "Wire Battery → Button → Program board. You can also use a sensor or set a time in seconds."
        : "Press Play to start. Choose Until signal to wait for a button or sensor.";
  }
  function draw() {
    const rows = find(".programRows");
    rows.innerHTML = draft.steps.map(row).join("");
    fine.innerHTML =
      "<small>Choose 0.1 to 30 seconds. Use the arrows to move a step up.</small>" +
      draft.steps
        .map(
          ({ until }, i) =>
            `<div class="fineRow"><label>Step ${i + 1} ${until === "signal" ? "· signal" : `<input aria-label="Step ${i + 1} seconds" data-precise="${i}" type="number" min="0.1" max="30" step="0.1" required value="${until}"> s`}</label><button aria-label="Move step ${i + 1} up" data-up="${i}" ${i === 0 ? "disabled" : ""}>${icon("ChevronUp")}</button></div>`,
        )
        .join("");
    for (const el of rows.querySelectorAll<HTMLSelectElement>("[data-action]"))
      el.onchange = () => {
        draft.steps[Number(el.dataset.action)].action = el.value as Command;
        el.parentElement!.dataset.command = el.value;
      };
    for (const el of rows.querySelectorAll<HTMLSelectElement>("[data-length]"))
      el.onchange = () => {
        const j = Number(el.dataset.length);
        draft.steps[j].until =
          el.value === "signal" ? "signal" : Number(el.value);
        draw();
        find('[data-length="' + j + '"]').focus({ preventScroll: true });
      };
    for (const el of rows.querySelectorAll<HTMLButtonElement>(
      "[data-remove]",
    )) {
      el.disabled = draft.steps.length === 1;
      el.onclick = () => {
        const j = Number(el.dataset.remove);
        draft.steps.splice(j, 1);
        draw();
        find(
          '[data-action="' + Math.min(j, draft.steps.length - 1) + '"]',
        ).focus({ preventScroll: true });
      };
    }
    for (const el of fine.querySelectorAll<HTMLInputElement>("[data-precise]"))
      el.oninput = () => {
        submit.disabled = !!fine.querySelector(":invalid");
        if (!el.validity.valid) return;
        const j = Number(el.dataset.precise);
        draft.steps[j].until = el.valueAsNumber;
        const menu = find<HTMLSelectElement>('[data-length="' + j + '"]');
        if (
          ![...menu.options].some(
            (o) => o.value === el.valueAsNumber.toString(),
          )
        )
          menu.add(
            new Option(el.valueAsNumber + " s", el.valueAsNumber.toString()),
          );
        menu.value = el.valueAsNumber.toString();
      };
    for (const el of fine.querySelectorAll<HTMLButtonElement>("[data-up]"))
      el.onclick = () => {
        const j = Number(el.dataset.up);
        const steps = draft.steps;
        [steps[j], steps[j - 1]] = [steps[j - 1], steps[j]];
        draw();
        find('[data-up="' + Math.max(1, j - 1) + '"]').focus({
          preventScroll: true,
        });
      };
    refreshNote();
    add.disabled = draft.steps.length >= stepLimit;
    submit.disabled = false;
  }
  add.onclick = () => {
    if (draft.steps.length >= stepLimit) return;
    draft.steps.push({
      action: draft.steps.at(-1)?.action === "wait" ? "go" : "wait",
      until: 0.5,
    });
    draw();
    find('[data-action="' + (draft.steps.length - 1) + '"]').focus();
  };
  find("#starterSteps").onclick = () => {
    Object.assign(draft, starter());
    loop.checked = true;
    draw();
  };
  submit.onclick = () => {
    const program = readProgram({ ...draft, loop: loop.checked });
    modal.close();
    apply(program);
  };
  draw();
}

export class ProgramMonitor {
  private el = document.querySelector<HTMLElement>("#programMonitor")!;
  private last = "";
  private run?: Run;
  private target = -1;
  clear() {
    if (!this.run) return;
    this.el.replaceChildren();
    this.el.hidden = true;
    this.run = undefined;
    this.last = "";
  }
  update(r: Run, canEdit: boolean) {
    if (!r.circuit.programs.size) {
      this.clear();
      return;
    }
    if (this.run !== r || r.gone.has(this.target)) {
      this.run = r;
      this.target =
        [...r.circuit.programs.keys()].find((i) => !r.gone.has(i)) ?? -1;
      this.last = "";
    }
    const id = this.target,
      state = r.circuit.programs.get(id);
    if (!state) {
      this.clear();
      return;
    }
    const step = state.current;
    const msg = step
      ? `${state.index + 1}/${state.program.steps.length} · ${captions[step.action]} · ${step.until === "signal" ? "Until signal" : step.until + " s"}`
      : "Program finished";
    const writable = canEdit && !r.parts[id].frozen && !r.parts[id].locked;
    // Keep the button in place when the step changes mid-tap or with focus.
    if (!this.last || writable !== !!this.el.querySelector("button")) {
      this.el.innerHTML = writable
        ? `<button data-act="program:${id}" title="Edit program"></button>`
        : "<span></span>";
    } else if (this.last === msg) return;
    this.last = msg;
    this.el.firstElementChild!.innerHTML =
      (step ? icon(symbols[step.action]) : icon("Star")) +
      msg +
      (writable ? icon("Pencil") : "");
    this.el.hidden = false;
  }
}
