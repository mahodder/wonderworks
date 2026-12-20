import type { Run } from "./physics.ts";
type Action = { tick: number; id: number; down: boolean };
export class Recording {
  events: Action[] = [];
  playing = false;
  cursor = 0;
  input(run: Run, id: number, down: boolean) {
    if (this.playing) return;
    this.events.push({ tick: run.ticks, id, down });
    this.apply(run, id, down);
  }
  apply(run: Run, id: number, down: boolean) {
    const c = run.circuit;
    if (["switch", "diverter", "airvalve", "inflatable", "tap", "tank", "basin"].includes(run.parts[id].kind)) {
      if (down) {
        if (c.toggles.has(id)) c.toggles.delete(id);
        else c.toggles.add(id);
      }
    } else if (down) {
      c.pulses.add(id);
      c.held.add(id);
    } else c.held.delete(id);
  }
  replay() {
    this.playing = true;
    this.cursor = 0;
  }
  step(run: Run) {
    if (!this.playing) return;
    while (this.events[this.cursor]?.tick === run.ticks) {
      const { id, down } = this.events[this.cursor++];
      this.apply(run, id, down);
    }
  }
}
