// A board can only issue these three commands. Signals arrive through ordinary
// wires, so programs contain no part indices, scripts or external references.
export type Command = "go" | "back" | "wait";
export type Instruction = { action: Command; until: number | "signal" };
export type Program = { steps: Instruction[]; loop: boolean };
export const stepLimit = 8;
export function starter(): Program {
  return {
    steps: [
      { action: "go", until: 2 },
      { action: "wait", until: 0.8 },
      { action: "back", until: 2 },
      { action: "wait", until: 0.8 },
    ],
    loop: true,
  };
}

export function readProgram(value: unknown): Program {
  if (
    !value ||
    typeof value !== "object" ||
    !("steps" in value) ||
    !Array.isArray(value.steps) ||
    !value.steps.length ||
    value.steps.length > stepLimit ||
    !("loop" in value) ||
    typeof value.loop !== "boolean"
  )
    throw Error("Invalid program");
  const steps = value.steps.map((row: unknown): Instruction => {
    if (
      !row ||
      typeof row !== "object" ||
      !("action" in row) ||
      !("until" in row)
    )
      throw Error("Missing step");
    const { action, until } = row;
    if (action !== "go" && action !== "back" && action !== "wait")
      throw Error("Invalid command");
    if (
      until !== "signal" &&
      (typeof until !== "number" ||
        !Number.isInteger(until * 10) ||
        until < 0.1 ||
        until > 30)
    )
      throw Error("Invalid step length");
    return { action, until };
  });
  return { steps, loop: value.loop };
}

export class ProgramRun {
  index = 0;
  elapsed = 0;
  private high = new Set<number>();
  readonly program: Program;
  constructor(program: Program) {
    this.program = program;
  }
  get current() {
    return this.program.steps[this.index] as Instruction | undefined;
  }
  // At most one transition per 120 Hz tick. A held sensor cannot skip a
  // second step. A different input can still fire while the first stays high.
  tick(sources: number[], previous: boolean[], gone: Set<number>) {
    let edge = false;
    for (const i of sources) {
      if (!previous[i] || gone.has(i)) this.high.delete(i);
      else if (!this.high.has(i)) {
        edge = true;
        this.high.add(i);
      }
    }
    const step = this.current;
    if (!step) return;
    if (
      step.until === "signal"
        ? edge
        : this.elapsed >= Math.round(step.until * 120)
    ) {
      this.elapsed = 0;
      this.index++;
      if (!this.current && this.program.loop) this.index = 0;
    }
    if (this.current) this.elapsed++;
    return this.current?.action;
  }
}
