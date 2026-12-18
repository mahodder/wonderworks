import { instruments, type Part } from "./registry.ts";
import { local } from "./builder.ts";
export class Circuit {
  sources: number[][];
  active: boolean[];
  count: number[];
  echoes = new Map<number, number>();
  spin = new Set<number>();
  pulses = new Set<number>();
  held = new Set<number>();
  toggles = new Set<number>();
  hits = new Set<number>();
  high = new Set<number>();
  elapsed: number[];
  constructor(parts: Part[]) {
    this.sources = parts.map(() => []);
    parts.forEach((p, i) =>
      p.links?.forEach((l) => {
        if (l.type === "wire") this.sources[l.to]?.push(i);
      }),
    );
    this.active = parts.map(() => false);
    this.count = parts.map(() => 0);
    this.elapsed = parts.map(() => 0);
  }
  tick(
    parts: Part[],
    gone: Set<number>,
    rings: Set<number>,
    sound: (k: string, p: number, x?: number, mass?: number) => void,
  ) {
    const prev = this.active;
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
        case "generator":
        case "turbine":
          return this.spin.has(i);
        case "photocell":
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
          return true;
        case "switch":
          return this.toggles.has(i) !== !!p.reverse;
        case "scissors":
        case "cage":
        case "glove":
        case "popgun":
        case "cannon":
        case "plunger":
        case "button":
          return any || this.held.has(i) || this.pulses.has(i);
        case "timer":
          this.elapsed[i] = free || any ? this.elapsed[i] + 1 : 0;
          return Math.floor(this.elapsed[i] / period) % 2 === 1;
        case "plate":
        case "sensor":
          return parts.some((q, j) => {
            if (i === j || q.fixed || gone.has(j)) return false;
            const [x, y] = local(p, q.x, q.y);
            return (
              Math.abs(x) < (p.w + q.w) / 2 &&
              y < 0 &&
              -y <
                p.h / 2 +
                  q.h / 2 +
                  (p.kind === "plate" ? 5 : 180 * (p.strength ?? 1))
            );
          });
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
            rings.add(i);
            sound("bell", 1, p.x);
          }
          return rings.has(i);
        case "speaker":
          if (any && !prev[i]) sound("speaker", 1, p.x);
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
    this.pulses.clear();
  }
}
