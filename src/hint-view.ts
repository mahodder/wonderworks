import { btn, icon } from "./icons.ts";
import { machineHint, type MachineHint } from "./machine-hints.ts";
import type { Run } from "./physics.ts";

// A disclosure over the board. Opening it never pauses, refits or edits a run.
export class HintView {
  private root = document.querySelector<HTMLElement>("#machineGuide")!;
  private run?: Run;
  private hint?: MachineHint;
  private checked = -Infinity;
  private open = false;
  private editable = false;

  get target() {
    return this.open ? this.hint?.target : undefined;
  }

  get winch() {
    return this.editable && this.hint?.spool ? this.target : undefined;
  }

  toggle() {
    if (!this.hint) return;
    this.open = !this.open;
    this.paint();
    this.root.querySelector("button")!.focus({ preventScroll: true });
  }

  clear() {
    if (!this.run) return;
    this.run = undefined;
    this.hint = undefined;
    this.open = false;
    this.root.hidden = true;
    this.root.replaceChildren();
  }

  update(
    run: Run,
    options: {
      paused: boolean;
      width: number;
      keepCandleLit: boolean;
      canEdit: boolean;
    },
  ) {
    const changed = this.run !== run;
    if (!changed && !options.paused && run.ticks - this.checked < 12) return;
    this.run = run;
    this.checked = run.ticks;
    const next = machineHint(run, options.keepCandleLit);
    if (
      !changed &&
      next?.target === this.hint?.target &&
      next?.advice === this.hint?.advice
    )
      return;
    this.open = false;
    this.hint = next;
    this.root.hidden = !next;
    if (!next) {
      this.root.replaceChildren();
      return;
    }
    const part = run.parts[next.target];
    this.editable = options.canEdit && !part.locked && !part.frozen;
    this.root.classList.toggle("right", part.x < options.width / 2);
    this.paint();
  }

  private paint() {
    const hint = this.hint!;
    this.root.innerHTML = `<button class="yellow" data-act="machineHint" aria-label="${this.open ? "Hide hint" : "Hint"}" aria-expanded="${this.open}" aria-controls="machineAdvice" ${this.open ? 'aria-describedby="machineAdvice"' : ""}>
      ${this.open ? icon("X") : icon("Lightbulb") + "Hint"}
    </button>
    <div id="machineAdvice" ${this.open ? "" : "hidden"} role="status">
      <strong>${hint.title}</strong>
      ${hint.advice}
      ${this.winch !== undefined ? btn("editSpool", "SlidersHorizontal", "Reset & edit winch", "mint", true) : ""}
    </div>`;
  }
}
