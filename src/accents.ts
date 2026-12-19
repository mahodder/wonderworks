// A short answer for events travelling between different parts of the board.
// Ignore multiple contact sounds in one strike and leave a rest after a phrase.
export class ChainPhrase {
  private previous = -1;
  private location = 0;
  private count = 0;
  private rest = 0;
  note(time: number, x: number) {
    if (time < this.rest || time - this.previous < 0.075) return;
    if (time - this.previous > 0.75) this.count = 0;
    if (this.count && Math.abs(x - this.location) < 26) return;
    this.previous = time;
    this.location = x;
    if (++this.count < 3) return;
    this.rest = time + 1.7;
    this.count = 0;
    return [0, 4, 7, 12];
  }
}

// The second sound answers across the room, outside the centre of the mix.
export const roomAnswers = [
  ["wood", 0.74, 0.21],
  ["bird", 1.24, 0.46],
  ["tick", 0.68, 0.49],
  ["sonar", 0.54, 0.38],
  ["gearTick", 1.1, 0.26],
  ["pip", 1.17, 0.28],
  ["bubble", 0.77, 0.35],
  ["pop", 1.39, 0.24],
  ["bird", 0.58, 0.53],
  ["steam", 0.71, 0.43],
] as const;
export class Variations {
  private counts = new Map<string, number>();
  next(key: string) {
    const i = this.counts.get(key) ?? 0;
    this.counts.set(key, (i + 1) % 5);
    return {
      pitch: [1, 1.052, 0.957, 1.021, 0.979][i],
      variant: [0, 3, 1, 4, 2][i],
    };
  }
}
