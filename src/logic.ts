import type { Run } from "./physics.ts";
import { ProgramRun, starter } from "./program.ts";
import { defs, instruments, rad, type Part } from "./registry.ts";

export class Circuit {
  programs = new Map<number, ProgramRun>();
  backwards = new Set<number>();
  sources: number[][];
  active: boolean[];
  count: number[];
  echoes = new Map<number, number>();
  spin = new Set<number>();
  pulses = new Set<number>();
  held = new Set<number>();
  // A control can be physically closed while the wire has no supply.
  closed = new Set<number>();
  toggles = new Set<number>();
  hits = new Set<number>();
  private previousInputs: boolean[] = [];
  high = new Set<number>();
  wiredBells = new Set<number>();
  // Remember who actually rang a bell, even after a short signal ends.
  bellInputs = new Map<number, Set<number>>();
  deliveries = new Map<number, number>();
  rangFrom(i: number, to?: number) {
    if (to !== undefined) return this.bellInputs.get(to)?.has(i) ?? false;
    for (const inputs of this.bellInputs.values())
      if (inputs.has(i)) return true;
    return false;
  }
  elapsed: number[];
  constructor(parts: Part[]) {
    this.sources = parts.map(() => []);
    parts.forEach((p, i) => {
      if (p.kind === "controller")
        this.programs.set(i, new ProgramRun(p.program ?? starter()));
      p.links?.forEach((l) => {
        if (l.type === "wire") this.sources[l.to]?.push(i);
      });
    });
    // A full battery already has a potential when the first button tap arrives.
    this.active = parts.map(
      (p) => p.kind === "battery" && p.initialCharge !== 0,
    );
    parts.forEach((p, i) => {
      if (p.kind === "switch" && p.reverse) this.closed.add(i);
    });
    this.count = parts.map(() => 0);
    this.elapsed = parts.map(() => 0);
  }
  tick(
    parts: Part[],
    gone: Set<number>,
    rings: Set<number>,
    sound: (k: string, p: number, x?: number, mass?: number) => void,
    run?: Run,
  ) {
    let targets:
      | { part: Part; x: number; y: number; a: number; radius: number }[]
      | undefined;
    const prev = this.active;
    // Sample direction before stepping any boards, just like wire power.
    if (this.programs.size) {
      this.backwards.clear();
      for (const [i, board] of this.programs) {
        if (!prev[i] || board.current?.action !== "back") continue;
        for (const l of parts[i].links ?? []) {
          if (l.type === "wire") this.backwards.add(l.to);
        }
      }
    }
    this.active = parts.map((p, i) => {
      if (gone.has(i)) return false;
      const ins = this.sources[i],
        any = ins.some((j) => prev[j]),
        free = !ins.length,
        period = Math.max(1, Math.round((p.delay ?? 1) * 120));
      if (Object.hasOwn(instruments, p.kind)) {
        const strike = any || this.pulses.has(i);
        if (strike && !prev[i]) {
          sound(instruments[p.kind], 1, p.x);
          this.echoes.set(i, 36);
        }
        return strike;
      }
      switch (p.kind) {
        case "controller": {
          const board = this.programs.get(i)!;
          const action = board.tick(ins, prev, gone);
          this.count[i] = action ? board.index + 1 : 0;
          return action === "go" || action === "back";
        }
        case "generator":
        case "turbine":
          return this.spin.has(i);
        case "photocell":
        case "windturbine":
        case "solar":
        case "colorsensor":
        case "receiver":
          return false;
        case "xor":
          return ins.filter((j) => prev[j]).length === 1;
        case "relay":
          this.elapsed[i] = any ? this.elapsed[i] + 1 : 0;
          return this.elapsed[i] >= period;
        case "latch":
          return any || prev[i];
        case "battery":
        case "cell":
          // Power updates the reservoir after sampling all previous inputs.
          return prev[i];
        case "tank":
        case "basin":
          return this.toggles.has(i) !== !!p.open;
        case "reader":
        case "dispatch":
          return false;
        case "diverter":
          return (this.toggles.has(i) !== !!p.reverse) !== any;
        case "feeder":
          return p.reverse ? !any : free || any;
        case "batch": {
          // A held bin pulse must not hide another bin's arrival.
          for (const j of new Set(ins))
            if (prev[j] && !this.previousInputs[j]) {
              this.count[i]++;
              if (parts[j].kind === "dispatch")
                this.deliveries.set(i, 1 + (this.deliveries.get(i) ?? 0));
            }
          return this.count[i] >= (p.batchSize ?? 3);
        }
        case "airvalve":
        case "tap":
          return this.toggles.has(i) === !!p.reverse;
        case "switch":
        case "button": {
          const down =
            p.kind === "switch"
              ? this.toggles.has(i) !== !!p.reverse
              : this.held.has(i) || this.pulses.has(i);
          if (down) this.closed.add(i);
          else this.closed.delete(i);
          return down && any;
        }
        case "scissors":
        case "cage":
        case "glove":
        case "popgun":
        case "cannon":
        case "plunger":
          return any || this.held.has(i) || this.pulses.has(i);
        case "timer":
          this.elapsed[i] = free || any ? this.elapsed[i] + 1 : 0;
          return Math.floor(this.elapsed[i] / period) % 2 === 1;
        case "plate":
        case "sensor": {
          // All detectors sample the same live candidates, in design order.
          if (!targets) {
            targets = [];
            for (let j = 0; j < parts.length; j++) {
              const q = parts[j];
              if (q.fixed || gone.has(j)) continue;
              const b = run?.bodies[j];
              targets.push({
                part: q,
                x: q.x,
                y: q.y,
                a: rad(q.a),
                radius: b?.circleRadius ?? (defs[q.kind].round ? q.w / 2 : 0),
              });
            }
            if (run)
              for (const [body, part] of run.factory.loose)
                targets.push({
                  part,
                  ...body.position,
                  a: body.angle,
                  radius: 0,
                });
          }
          const angle = rad(p.a),
            cos = Math.cos(angle),
            sin = Math.sin(angle);
          const reach = p.kind === "plate" ? 5 : 180 * (p.strength ?? 1);
          for (const q of targets) {
            if (p === q.part) continue;
            const dx = q.x - p.x,
              dy = q.y - p.y,
              y = dy * cos - dx * sin;
            if (y >= 0) continue;
            const delta = q.a - angle,
              c = Math.abs(Math.cos(delta)),
              s = Math.abs(Math.sin(delta));
            const halfWidth = q.radius || (q.part.w * c + q.part.h * s) / 2;
            if (Math.abs(dx * cos + dy * sin) >= p.w / 2 + halfWidth) continue;
            const halfHeight = q.radius || (q.part.h * c + q.part.w * s) / 2;
            if (-y < p.h / 2 + halfHeight + reach) return true;
          }
          return false;
        }
        case "nand":
          return !ins.length || !ins.every((j) => prev[j]);
        case "nor":
          return !any;
        case "toggle":
        case "pulse": {
          const edge = any && !this.high.has(i);
          if (any) this.high.add(i);
          else this.high.delete(i);
          if (p.kind === "toggle") return edge ? !prev[i] : prev[i];
          if (edge) this.elapsed[i] = period;
          if (this.elapsed[i] <= 0) return false;
          this.elapsed[i]--;
          return true;
        }
        case "and":
          return ins.length >= 2 && ins.every((j) => prev[j]);
        case "or":
          return any;
        case "not":
          return !any;
        case "counter":
          if (any && !this.high.has(i)) this.count[i]++;
          if (any) this.high.add(i);
          else this.high.delete(i);
          return this.count[i] >= Math.round(p.delay ?? 3);
        case "cat":
          return this.hits.has(i);
        case "bell":
          if (any && !prev[i]) {
            if (!rings.has(i)) {
              this.wiredBells.add(i);
              this.bellInputs.set(i, new Set(ins.filter((j) => prev[j])));
            }
            rings.add(i);
            sound("bell", 1, p.x);
          }
          return rings.has(i);
        case "speaker":
          // The power pass sounds a speaker after checking its supply.
          return any;
        case "lamp":
        case "party":
          return any;
        case "gate":
          return free ? this.elapsed[i]++ >= period : any;
        default:
          return free || any;
      }
    });
    for (const [i, n] of this.echoes)
      if (n <= 1) this.echoes.delete(i);
      else this.echoes.set(i, n - 1);
    this.previousInputs = prev;
    this.pulses.clear();
  }
}
