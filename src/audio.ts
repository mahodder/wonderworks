import { ChainPhrase, Variations } from "./accents.ts";
import { data } from "./storage.ts";
import { environments } from "./animation.ts";
import { rate, synth, voice, material } from "./timbres.ts";
import { Atmosphere, musicStep, rooms } from "./score.ts";
import { motionLayers } from "./motion-audio.ts";
import type { Run } from "./physics.ts";

let master: DynamicsCompressorNode;
let audio: AudioContext,
  fx: GainNode,
  ui: GainNode,
  music: GainNode,
  room: GainNode,
  reflection: DelayNode;
const samples = new Map<string, AudioBuffer>(),
  last = new Map<string, number>();
let busy = 0,
  impacts = 0,
  beat = 0,
  nextBeat = 0,
  duckUntil = 0,
  scene = 0,
  running = false;
const atmosphere = new Atmosphere();
const strikes = new Variations();
let chain = new ChainPhrase();
const expressive = new Set([
  "quack",
  "squeak",
  "mrrp",
  "pip",
  "paw",
  "step",
  "windup",
  "whistle",
  "bubble",
  "servo",
  "splash",
]);

let offset = 0,
  scale = 0;
export function audioView(left: number, zoom: number, width: number) {
  offset = left / Math.max(1, width);
  scale = zoom / Math.max(1, width);
}
function pan(x?: number) {
  return x === undefined
    ? 0
    : Math.max(-0.84, Math.min(0.84, (offset + x * scale - 0.5) * 1.68));
}
function play(
  k: string,
  bus: GainNode,
  level: number,
  pitch = 1,
  when = audio.currentTime,
  position = 0,
  loop = false,
  variant = 0,
) {
  const id = k + ":" + variant;
  let buffer = samples.get(id);
  if (!buffer) {
    const wave = synth(k, variant);
    buffer = audio.createBuffer(1, wave.length, rate);
    buffer.getChannelData(0).set(wave);
    samples.set(id, buffer);
  }
  const source = audio.createBufferSource(),
    gain = audio.createGain(),
    stereo = audio.createStereoPanner();
  source.buffer = buffer;
  source.loop = loop;
  source.playbackRate.value = pitch;
  gain.gain.value = level;
  stereo.pan.value = position;
  source.connect(gain).connect(stereo).connect(bus);
  if (bus === fx) stereo.connect(reflection);
  source.start(when);
  return { source, gain, stereo };
}
const layers = new Map<string, ReturnType<typeof play>>();
function layer(
  k: string,
  level: number,
  pitch: number,
  position: number,
  bus = fx,
) {
  const id = bus === room ? "ambience" : k;
  let clip = layers.get(id);
  if (!clip) {
    clip = play(k, bus, 0, pitch, audio.currentTime, position, true);
    layers.set(id, clip);
  }
  const now = audio.currentTime;
  clip.gain.gain.setTargetAtTime(level, now, 0.035);
  clip.source.playbackRate.setTargetAtTime(pitch, now, 0.06);
  clip.stereo.pan.setTargetAtTime(position, now, 0.044);
}
function fade(k: string) {
  const clip = layers.get(k);
  if (!clip) return;
  clip.gain.gain.setTargetAtTime(0, audio.currentTime, 0.028);
  clip.source.stop(audio.currentTime + 0.18);
  layers.delete(k);
}
function mix() {
  const now = audio.currentTime;
  for (const [bus, level] of [
    [fx, data.volume],
    [ui, data.interfaceVolume],
    [music, data.music * (now < duckUntil ? 0.24 : 1)],
    [room, data.ambience],
  ] as const)
    bus.gain.setTargetAtTime(document.hidden ? 0 : level, now, 0.015);
  const next = Math.max(0, environments.indexOf(data.environment));
  if (scene !== next || !data.ambience || document.hidden) fade("ambience");
  scene = next;
  const [bed, pitch] = rooms[scene];
  reflection.delayTime.setTargetAtTime(rooms[scene][7], now, 0.05);
  if (data.ambience && !document.hidden) layer(bed, 0.085, pitch, 0, room);
}
export function unlock() {
  if (!window.AudioContext) return;
  if (!audio) {
    audio = new AudioContext();
    master = audio.createDynamicsCompressor();
    master.threshold.value = -12;
    master.knee.value = 10;
    master.ratio.value = 6;
    master.connect(audio.destination);
    const channel = () => {
      const g = audio.createGain();
      g.gain.value = 0;
      g.connect(master);
      return g;
    };
    fx = channel();
    ui = channel();
    music = channel();
    room = channel();
    reflection = audio.createDelay(0.25);
    const wet = audio.createGain(),
      filter = audio.createBiquadFilter();
    filter.frequency.value = 2400;
    wet.gain.value = 0.108;
    reflection.connect(filter).connect(wet).connect(fx);
    document.addEventListener("visibilitychange", mix);
    window.setInterval(score, 60);
  }
  if (audio.state !== "running") void audio.resume().catch(() => {});
  mix();
}
const instruments = new Set([
  "bell",
  "gong",
  "drum",
  "speaker",
  "cymbal",
  "snare",
  "chimes",
]);
const priority = new Set([
  "spring",
  "pop",
  "splash",
  "glass",
  "portal",
  "blast",
  "cannon",
  "glove",
  "popgun",
  "laser",
  "rocket",
  "gulp",
  "whistle",
]);
function duck(duration: number) {
  duckUntil = Math.max(duckUntil, audio.currentTime + duration);
  music.gain.setTargetAtTime(data.music * 0.24, audio.currentTime, 0.023);
}
export function sound(k: string, power = 0.55, x?: number, mass?: number) {
  if (!audio || !data.volume || document.hidden) return;
  const hit = mass !== undefined,
    key = hit ? material(k) : voice(k),
    musical = instruments.has(key) || key.startsWith("note"),
    accent = musical || priority.has(key),
    now = audio.currentTime;
  const cooldown = key === "clack" ? 0.026 : accent ? 0.038 : 0.078;
  if (
    busy >= (musical ? 28 : 22) ||
    (!accent && impacts >= 10) ||
    now - (last.get(key) ?? -1) < cooldown
  )
    return;
  last.set(key, now);
  if (musical) duck(key === "gong" ? 1.85 : 1.12);
  const weight = hit
    ? Math.max(0.62, Math.min(1.28, (2 / Math.max(0.1, mass)) ** 0.17))
    : 1;
  const level = accent
    ? 0.34
    : key === "metal" || key === "clink"
      ? 0.17
      : 0.245;
  const variation = hit || expressive.has(key) ? strikes.next(key) : undefined;
  if (data.music && x !== undefined && (hit || accent) && power > 0.25) {
    const phrase = chain.note(now, x);
    if (phrase)
      for (const [i, n] of phrase.entries())
        play(
          "marimba",
          music,
          0.132 - i * 0.012,
          2 ** (n / 12),
          now + 0.04 + 0.084 * i,
          pan(x) * (0.9 - i * 0.25),
        );
  }
  const clip = play(
    key,
    fx,
    level * power,
    weight * (variation?.pitch ?? 1),
    now,
    pan(x),
    false,
    variation?.variant ?? 0,
  );
  busy++;
  if (!accent) impacts++;
  clip.source.onended = () => {
    busy--;
    if (!accent) impacts--;
  };
}
export function feedback(key: string, power = 0.55) {
  if (!audio || !data.interfaceVolume || document.hidden) return;
  const now = audio.currentTime,
    id = "ui:" + key;
  if (now - (last.get(id) ?? -1) < (key === "turn" ? 0.066 : 0.09)) return;
  last.set(id, now);
  const strike = strikes.next(id);
  play(key, ui, 0.205 * power, strike.pitch, now, 0, false, strike.variant);
  if (
    ["turn", "snap", "wire", "pickup", "remove", "start", "reset"].includes(key)
  )
    play(
      "latch",
      ui,
      0.095 * power,
      key === "pickup" ? 1.35 : key === "remove" ? 0.76 : 1,
      now + 0.025,
    );
}
export function placeSound(kind: string) {
  feedback(material(kind), 0.39);
}
export function celebrate(stars: number, chapter: boolean) {
  if (!audio || !data.volume || document.hidden) return;
  const now = audio.currentTime;
  duck(chapter ? 3 : 2);
  play("success", fx, 0.28);
  play("bass", fx, 0.23);
  for (let i = 0; i < stars; i++)
    play(
      "star",
      fx,
      0.17,
      2 ** ([0, 4, 7][i] / 12),
      now + 0.6 + i * 0.23,
      (i - (stars - 1) / 2) * 0.24,
    );
  if (chapter)
    for (const [i, n] of [0, 4, 7, 12].entries()) {
      play("brass", fx, 0.18, 2 ** (n / 12), now + 1.4 + 0.16 * i);
      play("marimba", fx, 0.14, 2 ** (n / 12), now + 1.4 + 0.16 * i, 0.26);
    }
}
let nextScan = 0;
const active = new Set<string>();
export function motionAudio(run?: Run) {
  if (!audio) return;
  if (!run && running) chain = new ChainPhrase();
  running = !!run;
  if (!data.volume || document.hidden) run = undefined;
  if (!run && !active.size) return;
  if (run && audio.currentTime < nextScan) return;
  nextScan = audio.currentTime + 0.065;
  const sounds = run
    ? motionLayers(run)
    : new Map<string, { level: number; pitch: number; x: number }>();
  for (const key of active) if (!sounds.has(key)) fade(key);
  active.clear();
  const trim = Math.min(1, Math.sqrt(4 / sounds.size));
  for (const [key, s] of sounds) {
    layer(key, s.level * trim, s.pitch, pan(s.x));
    active.add(key);
  }
}
function score() {
  if (document.hidden || audio.state !== "running") return;
  const now = audio.currentTime;
  if (duckUntil && now >= duckUntil) {
    duckUntil = 0;
    music.gain.setTargetAtTime(data.music, now, 0.26);
  }
  if (data.ambience)
    atmosphere.update(now, scene, (k, v, p, t, x) => play(k, room, v, p, t, x));
  if (!data.music) return;
  if (nextBeat < now) nextBeat = now + 0.015;
  while (nextBeat < now + 0.14) {
    nextBeat += musicStep(beat++, scene, running, nextBeat, (k, v, p, t, x) =>
      play(k, music, v, p, t, x),
    );
  }
}

// Local Web Audio output only. Never request input devices.
export function recordMix() {
  if (!audio?.createMediaStreamDestination) return;
  const output = audio.createMediaStreamDestination();
  master.connect(output);
  return {
    track: output.stream.getAudioTracks()[0],
    release: () => master.disconnect(output),
  };
}
