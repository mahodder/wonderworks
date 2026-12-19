import { roomAnswers } from "./accents.ts";
// Beds, incidental sounds, musical colours and early reflection time, in workshop order.
export const rooms = [
  ["air", 0.72, "tick", "metal", "creak", "pluck", "reed", 0.049],
  ["leaves", 1.17, "bird", "steam", "creak", "marimba", "pluck", 0.027],
  ["beltLoop", 0.46, "tick", "bell", "windup", "brass", "marimba", 0.129],
  ["vent", 0.87, "wire", "sonar", "servo", "reed", "pluck", 0.085],
  ["motorLoop", 0.93, "windup", "step", "cartLoop", "pluck", "brass", 0.071],
  ["labAir", 1.1, "boil", "wire", "fizz", "marimba", "reed", 0.062],
  ["current", 0.84, "bubble", "sonar", "boil", "reed", "marimba", 0.18],
  ["fuseLoop", 0.56, "fizz", "bubble", "popgun", "marimba", "brass", 0.041],
  ["canopy", 0.95, "insect", "bird", "splash", "pluck", "marimba", 0.095],
  ["propeller", 1.13, "steam", "creak", "beltLoop", "brass", "pluck", 0.107],
] as const;
type Play = (
  key: string,
  volume: number,
  pitch: number,
  time: number,
  pan: number,
) => void;

export class Atmosphere {
  private next = 0;
  private index = 0;
  private scene = -1;
  update(now: number, scene: number, play: Play) {
    if (this.scene !== scene) {
      this.scene = scene;
      this.next = now + 0.24;
      this.index = 0;
    }
    if (now < this.next) return;
    const room = rooms[scene],
      key = room[2 + this.index] as string;
    const clock = scene === 0 || scene === 2;
    const pitch =
      (key === "bell"
        ? 0.25
        : key === "bird" && scene === 8
          ? 0.71
          : key === "sonar" && scene === 6
            ? 0.62
            : 1) *
      (0.88 + Math.random() * 0.22);
    const side = Math.random() < 0.5 ? -1 : 1;
    const placement = side * (0.27 + 0.44 * Math.random());
    play(key, key === "tick" ? 0.05 : 0.067, pitch, now, placement);
    const [answer, tone, delay] = roomAnswers[scene];
    play(
      answer,
      clock ? 0.033 : 0.047,
      tone * (0.97 + Math.random() * 0.06),
      now + delay,
      -placement,
    );

    this.index =
      clock && Math.random() < 0.76 ? 0 : 1 + Math.floor(Math.random() * 2);
    if (!clock && Math.random() < 0.43) this.index = 0;
    this.next =
      now + (clock ? 0.91 + Math.random() * 0.16 : 1.65 + Math.random() * 3.6);
  }
}

// Eight call bars per piece, answered by a second pass with a different
// lead, counter-melody and cadence. Dashes are rests, digits index the scale.
const pieces = [
  [
    "245-4-20",
    "1-35-7--",
    "420-24-5",
    "4--1-3--",
    "2457-985",
    "3-578-75",
    "4-210124",
    "0---1-2-",
  ],
  [
    "0-2-4-57",
    "8-6--41-",
    "52-03-57",
    "6---41--",
    "5-31-35-",
    "42-0-24-",
    "1-46-8-6",
    "7---4---",
  ],
  [
    "4-45-42-",
    "3-35-31-",
    "2-24-20-",
    "1-34-6--",
    "7-57-85-",
    "9-75-42-",
    "3-21-46-",
    "7-----0-",
  ],
];
const roots = [
  [0, 5, 0, -5, -3, 5, -5, 0],
  [0, -5, 5, -5, 5, 0, -5, 0],
  [0, 5, 0, -5, 5, -3, -5, 0],
];
const scale = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
const pitch = (n: number) => 2 ** (n / 12);
export function musicStep(
  beat: number,
  scene: number,
  running: boolean,
  time: number,
  play: Play,
) {
  const piece = (Math.floor(beat / 128) + scene) % pieces.length,
    bar = Math.floor(beat / 8) % 8,
    i = beat % 8,
    answer = beat % 128 >= 64,
    root = roots[piece][bar],
    room = rooms[scene];
  const phrase = answer && bar === 7 ? "742-0---" : pieces[piece][bar],
    digit = phrase[i];
  if (i === 0 || i === 4)
    play("bass", 0.126, pitch(root + (i ? 7 : 0)), time, 0);
  if (digit !== "-" && (running || !(i % 2) || answer)) {
    const lead = room[answer ? 6 : 5];
    play(
      lead,
      lead === "reed" || lead === "brass" ? 0.081 : 0.088,
      pitch(scale[+digit]),
      time,
      -0.18,
    );
  }
  if ((answer || running) && (i === 3 || i === 6))
    play(
      room[answer ? 5 : 6],
      0.046,
      pitch(root + (i === 3 ? 7 : 12)),
      time,
      0.23,
    );
  if (running && (i === 2 || i === 6)) play("snare", 0.029, 0.78, time, 0.12);
  if (running && i % 2) play("turn", 0.018, 0.82, time, -0.27);
  return (running ? 0.246 : 0.31) * (i % 2 ? 0.91 : 1.09);
}
