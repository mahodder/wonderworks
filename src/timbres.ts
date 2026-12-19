// Each recipe is rendered once and shared by the mixer. Times are in seconds.
export const rate = 24000;
const materials: Record<string, string> = {
  wood: "wood",
  plank: "wood",
  crate: "wood",
  barrel: "wood",
  domino: "clack",
  pivot: "wood",
  raft: "wood",
  cork: "wood",
  platform: "wood",
  wall: "wood",
  toy: "wood",
  brick: "stone",
  stone: "stone",
  bowl: "stone",
  poolball: "stone",
  golf: "clink",
  cube: "clink",
  counterweight: "metal",
  mesh: "metal",
  pipe: "metal",
  belt: "metal",
  fan: "metal",
  robot: "metal",
  cannon: "metal",
  pulley: "metal",
  flywheel: "metal",
  copper: "metal",
  bucket: "metal",
  beach: "bounce",
  grip: "bounce",
  baseball: "bounce",
  glass: "clink",
  ramp: "wood",
  skate: "wood",
  rail: "wood",
  steel: "metal",
  beam: "metal",
  gear: "metal",
  wheel: "metal",
  cart: "metal",
  motor: "metal",
  train: "metal",
  car: "metal",
  basketball: "bounce",
  basket: "bounce",
  rubber: "bounce",
  tennis: "bounce",
  foam: "bounce",
  marble: "clink",
  ice: "clink",
  bubble: "bubble",
  balloon: "pop",
  switch: "click",
  button: "click",
  plate: "click",
  keys: "note3",
  chimes: "chimes",
};
export function material(kind: string) {
  return materials[kind] ?? "thud";
}
export const voices = new Set([
  "mrrp",
  "squeak",
  "pip",
  "gearTick",
  "ratchetLoop",
  "tensionLoop",
  "gearLoop",
  "latch",
  "paw",
  "chimes",
  "rocket",
  "cannon",
  "popgun",
  "glove",
  "blast",
  "laser",
  "clack",
  "stone",
  "pickup",
  "snap",
  "wire",
  "rope",
  "remove",
  "turn",
  "start",
  "reset",
  "retry",
  "star",
  "marimba",
  "reed",
  "brass",
  "bird",
  "creak",
  "sonar",
  "insect",
  "tick",
  "fizz",
  "steam",
  "skateLoop",
  "cartLoop",
  "trainLoop",
  "carLoop",
  "marbleLoop",
  "scrape",
  "fanLoop",
  "beltLoop",
  "laserLoop",
  "blackholeLoop",
  "fuseLoop",
  "rocketLoop",
  "windup",
  "step",
  "wood",
  "bounce",
  "metal",
  "clink",
  "thud",
  "pop",
  "click",
  "bell",
  "speaker",
  "glass",
  "spring",
  "portal",
  "splash",
  "drum",
  "snare",
  "gong",
  "cymbal",
  "gulp",
  "quack",
  "servo",
  "whistle",
  "boil",
  "success",
  "roll",
  "motorLoop",
  "air",
  "leaves",
  "canopy",
  "current",
  "propeller",
  "labAir",
  "vent",
  "pluck",
  "bass",
  "note0",
  "note1",
  "note2",
  "note3",
  "note4",
  "note5",
  "note6",
]);
export function voice(k: string) {
  return voices.has(k) ? k : (materials[k] ?? "thud");
}

export function synth(k: string, variant = 0) {
  const out = new Float32Array(rate * 2);
  let end = 0,
    seed = 178 + variant * 109;
  function layer(
    hz: number,
    amp: number,
    len: number,
    delay = 0,
    bend = 0,
    noise = 0,
    wobble = 0,
  ) {
    const start = Math.round(rate * delay),
      n = Math.floor(len * rate);
    end = Math.max(end, start + n);
    let phase = 0,
      low = 0,
      slow = 0;
    const loop = len === 2;
    for (let i = 0; i < n; i++) {
      const t = i / rate,
        u = i / n;
      phase +=
        ((Math.PI * 2) / rate) *
        (hz + bend * Math.exp(-u * 9) + wobble * Math.sin(82 * t));
      let v = Math.sin(phase);
      if (noise) {
        seed = (Math.imul(seed, 1664525) + 1013904223) | 0;
        low += noise * (seed / 2147483648 - low);
        slow += 0.035 * (low - slow);
        v = (low - slow) * (noise < 0.2 ? 4 : 1.5);
      }
      const envelope = loop
        ? (1 + 0.19 * Math.sin(Math.PI * t * hz)) *
          Math.min(1, i / 160, (n - i) / 160)
        : Math.min(1, i / 36, (n - i) / 120) * Math.exp(-5 * u);
      out[start + i] += amp * v * envelope;
    }
  }
  function ring(f: number, len: number, ratios: number[]) {
    ratios.forEach((r, i) =>
      layer(
        f * r,
        0.72 / (1 + i * (0.62 + variant * 0.21)),
        len / (1 + i * 0.22),
      ),
    );
    layer(0, 0.18, 0.036, 0, 0, 0.8);
  }
  // Periodic transients sit over a continuous two-second bed.
  function pulses(
    count: number,
    hz: number,
    amp: number,
    len: number,
    noise = 0,
  ) {
    for (let j = 0; j < count; j++)
      layer(
        hz,
        amp * (j % 2 ? 0.64 : 1),
        len,
        (2 * j) / count,
        hz * 0.25,
        noise,
      );
  }
  switch (k) {
    case "mrrp":
      // A soft upward chirrup followed by a lower, breathier vowel.
      for (let h = 1; h <= 5; h++) {
        layer((490 + variant * 9) * h, 0.46 / h, 0.3, 0, -214 * h, 0, 7 * h);
        layer(317 * h, 0.32 / h, 0.34, 0.14, 158 * h, 0, 10 * h);
      }
      layer(0, 0.14, 0.23, 0.03, 0, 0.1);
      break;
    case "squeak":
      layer(1190, 0.55, 0.12, 0, -471, 0, 34);
      layer(1520, 0.39, 0.135, 0.094, 302, 0, 25);
      layer(0, 0.19, 0.09, 0, 0, 0.27);
      break;
    case "pip":
      layer(523, 0.64, 0.14, 0, -115);
      layer(784, 0.51, 0.22, 0.1, -70);
      layer(1568, 0.11, 0.16, 0.105);
      break;
    case "paw":
      layer(116, 0.8, 0.11, 0, 146);
      layer(0, 0.45, 0.103, 0.007, 0, 0.14);
      break;
    case "gearTick":
      layer(402, 0.61, 0.091, 0, 168);
      layer(1230, 0.26, 0.046, 0.027);
      layer(0, 0.41, 0.064, 0, 0, 0.31);
      break;
    case "latch":
      layer(244, 0.76, 0.105, 0, 184);
      layer(0, 0.49, 0.055, 0, 0, 0.33);
      layer(1070, 0.33, 0.056, 0.033, -217);
      break;
    case "gearLoop":
      layer(122, 0.18, 2);
      layer(367, 0.12, 2);
      pulses(18, 608, 0.5, 0.042);
      pulses(9, 0, 0.31, 0.033, 0.27);
      break;
    case "ratchetLoop":
      pulses(14, 320, 0.6, 0.074);
      pulses(14, 0, 0.32, 0.094, 0.21);
      layer(176, 0.25, 2);
      break;
    case "tensionLoop":
      layer(88, 0.32, 2, 0, 0, 0, 3);
      layer(174, 0.2, 2, 0, 0, 0, 6);
      layer(6, 0.43, 2, 0, 0, 0.085);
      pulses(6, 212, 0.34, 0.23);
      break;
    case "clack":
      ring(740, 0.079, [1, 1.68, 2.8]);
      layer(352, 0.63, 0.065, 0.009);
      break;
    case "stone":
      ring(198, 0.123, [1, 2.17, 3.85]);
      layer(0, 0.72, 0.092, 0, 0, 0.36);
      break;
    case "rocket":
      for (const d of [0, 0.046, 0.12]) layer(0, 0.8, 0.16, d, 0, 0.43);
      layer(390, 0.64, 0.52, 0.08, -310);
      break;
    case "rocketLoop":
      layer(9, 0.72, 2, 0, 0, 0.12);
      layer(88, 0.31, 2, 0, 0, 0, 4);
      break;
    case "cannon":
    case "blast":
      layer(72, 1, 0.88, 0, 200);
      layer(143, 0.61, 0.45, 0, 110);
      layer(0, 0.85, 0.66, 0, 0, 0.17);
      if (k === "blast") {
        layer(0, 0.84, 1.35, 0.07, 0, 0.084);
        for (let i = 0; i < 9; i++) layer(0, 0.56, 0.12, 0.043 * i, 0, 0.6);
      } else layer(85, 0.35, 0.48, 0.21, 110);
      break;
    case "popgun":
      layer(632, 0.88, 0.17, 0, -420);
      layer(0, 0.62, 0.06, 0, 0, 0.38);
      break;
    case "glove":
      layer(442, 0.43, 0.19, 0, -340, 0, 66);
      layer(104, 1, 0.29, 0.095, 205);
      layer(0, 0.68, 0.13, 0.095, 0, 0.15);
      break;
    case "laser":
      layer(326, 0.73, 0.24, 0, 1640);
      layer(652, 0.26, 0.18, 0, 2400);
      break;
    case "laserLoop":
      layer(416, 0.36, 2, 0, 0, 0, 2);
      layer(419, 0.22, 2);
      break;
    case "blackholeLoop":
      layer(62, 0.6, 2, 0, 0, 0, 3);
      layer(125, 0.23, 2);
      layer(3, 0.44, 2, 0, 0, 0.068);
      break;
    case "fuseLoop":
      layer(13, 0.46, 2, 0, 0, 0.92);
      pulses(19, 0, 0.72, 0.031, 0.71);
      break;
    case "fanLoop":
      layer(13, 0.47, 2, 0, 0, 0.09);
      layer(154, 0.25, 2);
      break;
    case "beltLoop":
      layer(106, 0.27, 2);
      layer(12, 0.3, 2, 0, 0, 0.105);
      pulses(12, 348, 0.55, 0.09);
      break;
    case "skateLoop":
      layer(32, 0.34, 2, 0, 0, 0.23);
      pulses(24, 506, 0.53, 0.05);
      pulses(10, 0, 0.58, 0.045, 0.34);
      break;
    case "cartLoop":
      layer(17, 0.34, 2, 0, 0, 0.14);
      pulses(12, 805, 0.46, 0.113);
      pulses(7, 426, 0.69, 0.081);
      layer(1091, 0.24, 0.26, 0.61, -123, 0, 50);
      break;
    case "carLoop":
      layer(101, 0.44, 2, 0, 0, 0, 2);
      layer(202, 0.31, 2);
      layer(303, 0.14, 2);
      layer(8, 0.24, 2, 0, 0, 0.2);
      break;
    case "trainLoop":
      layer(2, 0.17, 2, 0, 0, 0.096);
      pulses(8, 0, 0.86, 0.235, 0.116);
      pulses(8, 112, 0.8, 0.21);
      pulses(4, 510, 0.53, 0.095);
      layer(0, 0.25, 0.61, 1.2, 0, 0.43);
      break;
    case "marbleLoop":
      layer(38, 0.26, 2, 0, 0, 0.14);
      layer(407, 0.22, 2, 0, 0, 0, 9);
      break;
    case "scrape":
      layer(23, 0.46, 2, 0, 0, 0.29);
      layer(327, 0.16, 2, 0, 0, 0, 29);
      break;
    case "windup":
      for (let i = 0; i < 6; i++)
        layer(811 + 68 * i, 0.51, 0.046, 0.044 * i, 112);
      break;
    case "step":
      layer(328, 0.72, 0.093, 0, 140);
      layer(1024, 0.38, 0.06, 0.018);
      break;
    case "pickup":
      layer(664, 0.54, 0.109, 0, -378);
      layer(0, 0.28, 0.092, 0, 0, 0.19);
      break;
    case "snap":
      layer(0, 0.33, 0.033, 0, 0, 0.54);
      layer(1358, 0.5, 0.043);
      layer(715, 0.31, 0.115, 0.032, -185);
      layer(476, 0.73, 0.07, 0.008);
      break;
    case "wire":
      layer(740, 0.63, 0.1);
      layer(1110, 0.48, 0.14, 0.057);
      break;
    case "rope":
      layer(231, 0.68, 0.32, 0, -142, 0, 11);
      layer(0, 0.32, 0.19, 0, 0, 0.23);
      break;
    case "remove":
      layer(221, 0.83, 0.162, 0, 125);
      layer(0, 0.46, 0.082, 0, 0, 0.24);
      break;
    case "turn":
      layer(1130, 0.46, 0.036, 0, -410);
      layer(0, 0.58, 0.03, 0, 0, 0.48);
      break;
    case "start":
    case "reset":
      for (let j = 0; j < 3; j++)
        layer(
          170 + 93 * (k === "start" ? j : 2 - j),
          0.78,
          0.109,
          0.052 * j,
          85,
        );
      layer(0, 0.56, 0.16, 0, 0, 0.18);
      break;
    case "retry":
      layer(392, 0.52, 0.31);
      layer(523, 0.47, 0.42, 0.143);
      break;
    case "star":
      ring(1046.5, 0.69, [1, 2, 3.01]);
      break;
    case "marimba":
      ring(523.25, 0.47, [1, 4, 9]);
      layer(261.625, 0.68, 0.38);
      break;
    case "reed":
    case "brass":
      for (const h of k === "reed" ? [1, 3, 5] : [1, 2, 3, 4, 5])
        layer(261.625 * h, 0.75 / h, 0.84, 0.012, -h * 9, 0, h * 1.3);
      break;
    case "tick":
      layer(1732, 0.55, 0.037);
      layer(823, 0.62, 0.054, 0.012);
      break;
    case "bird":
      for (const d of [0, 0.127, 0.225])
        layer(1930 - d * 1800, 0.61, 0.14, d, -642, 0, 105);
      break;
    case "creak":
      layer(292, 0.61, 0.68, 0, -105, 0, 31);
      layer(0, 0.4, 0.51, 0, 0, 0.14);
      break;
    case "sonar":
      layer(841, 0.66, 1.3);
      layer(841, 0.22, 0.88, 0.38);
      break;
    case "insect":
      for (let j = 0; j < 5; j++) layer(3142, 0.48, 0.08, 0.084 * j, 315);
      break;
    case "steam":
      layer(0, 0.72, 0.94, 0, 0, 0.32);
      break;
    case "fizz":
      for (let j = 0; j < 10; j++)
        layer(1272 + j * 104, 0.58, 0.103, 0.031 * j, -570);
      break;
    case "click":
      layer(980, 0.6, 0.043, 0, 410);
      layer(199, 0.66, 0.091, 0.005, 52);
      layer(460, 0.45, 0.05, 0.018);
      layer(0, 0.3, 0.022, 0, 0, 0.56);
      break;
    case "wood":
      ring(316, 0.126, [1, 1.61, 2.86]);
      layer(154 + variant * 6, 0.47, 0.16, 0.009, 43);
      layer(0, 0.21, 0.048, 0.024, 0, 0.17);
      layer(0, 0.36, 0.06, 0, 0, 0.23);
      break;
    case "clink":
      ring(1350, 0.21, [1, 1.52, 2.66]);
      break;
    case "metal":
      ring(580, 0.47, [1, 1.38, 2.67, 4.16]);
      layer(218 + variant * 4, 0.34, 0.39, 0.006, 37);
      layer(1162 + variant * 6, 0.15, 0.58, 0.017);
      break;
    case "glass":
      for (let i = 0; i < 8; i++)
        layer(1260 + ((i * 937) % 3000), 0.39, 0.32, 0.003 * i * i);
      layer(0, 0.53, 0.19, 0, 0, 0.95);
      break;
    case "bounce":
      layer(122, 1, 0.22, 0, 312);
      layer(104 + variant * 6, 0.42, 0.24, 0.022, 97);
      layer(0, 0.23, 0.095, 0, 0, 0.13);
      break;
    case "pop":
      layer(0, 0.94, 0.11, 0, 0, 0.58);
      layer(138, 0.75, 0.098, 0, 1200);
      break;
    case "spring":
      layer(374, 0.77, 0.55, 0, -270, 0, 134);
      layer(748, 0.25, 0.4, 0, -540, 0, 268);
      break;
    case "portal":
      layer(1150, 0.65, 0.55, 0, -990, 0, 28);
      layer(770, 0.5, 0.54, 0.04, -680);
      break;
    case "splash":
      layer(0, 0.49, 0.49, 0, 0, 0.23);
      for (let i = 0; i < 6; i++)
        layer(600 + ((i * 731) % 1000), 0.31, 0.129, 0.05 * i, -510);
      break;
    case "bubble":
      layer(1040, 0.8, 0.16, 0, -760);
      break;
    case "drum":
      layer(97, 1, 0.52, 0, 142);
      layer(186, 0.33, 0.22);
      layer(0, 0.38, 0.09, 0, 0, 0.15);
      break;
    case "snare":
      layer(192, 0.68, 0.17, 0, 96);
      layer(0, 0.72, 0.245, 0, 0, 0.88);
      layer(0, 0.27, 0.201, 0.016, 0, 0.51);
      break;
    case "gong":
      ring(174, 1.96, [1, 1.018, 1.51, 2.26, 3.93, 4.52, 6.77]);
      break;
    case "cymbal":
      ring(2390, 0.77, [1, 1.24, 1.58, 1.76, 2.41]);
      layer(0, 0.8, 0.72, 0, 0, 1);
      break;
    case "bell":
      ring(1046.5, 1.62, [1, 1.004, 2.38, 3.17]);
      break;
    case "chimes":
      for (const [i, hz] of [988, 1318, 1568].entries())
        layer(hz, 0.55, 0.89, i * 0.055);
      break;
    case "speaker":
      layer(659, 0.65, 0.23);
      layer(988, 0.61, 0.32, 0.083);
      break;
    case "gulp":
      layer(80, 0.7, 0.48, 0, 530);
      layer(0, 0.39, 0.42, 0, 0, 0.1);
      layer(65, 0.6, 0.22, 0.11, 127);
      break;
    case "quack":
      for (const d of [0, 0.155 + variant * 0.018]) {
        for (let j = 1; j < 6; j++)
          layer(
            (335 - d * 180) * j,
            0.49 / j ** 0.4,
            0.21,
            d,
            163 * j,
            0,
            17 * j,
          );
        layer(0, 0.16, 0.16, d, 0, 0.23);
      }
      break;
    case "whistle":
      for (const f of [698, 880, 1050]) {
        layer(f, 0.4, 0.65, 0, -85, 0, 5);
        layer(f, 0.26, 0.35, 0.31, -45, 0, 6);
      }
      layer(0, 0.15, 0.55, 0, 0, 0.28);
      break;
    case "servo":
      layer(282, 0.45, 0.135, 0, 456);
      layer(0, 0.28, 0.072, 0.052, 0, 0.31);
      break;
    case "boil":
      for (let j = 0; j < 7; j++)
        layer(477 + ((j * 127) % 461), 0.33, 0.11, j * 0.088, -326);
      layer(0, 0.24, 0.8, 0, 0, 0.32);
      break;
    case "success":
      for (const [i, hz] of [523, 659, 784, 1046, 1318].entries()) {
        layer(hz, 0.57, 0.81, i * 0.092);
        layer(hz * 2, 0.2, 0.25, i * 0.092);
      }
      break;
    case "pluck":
      ring(523.25, 0.64, [1, 2, 3, 4]);
      break;
    case "bass":
      ring(130.81, 0.94, [1, 2, 3]);
      break;
    case "leaves":
      layer(2, 0.36, 2, 0, 0, 0.23);
      layer(5, 0.31, 2, 0, 0, 0.076);
      break;
    case "canopy":
      layer(3, 0.36, 2, 0, 0, 0.09);
      layer(15, 0.13, 2, 0, 0, 0.36);
      layer(2714, 0.052, 2, 0, 0, 0, 12);
      break;
    case "current":
      layer(1, 0.71, 2, 0, 0, 0.024);
      layer(77, 0.19, 2, 0, 0, 0, 3);
      layer(152, 0.13, 2);
      break;
    case "propeller":
      layer(12, 0.42, 2, 0, 0, 0.07);
      layer(83, 0.34, 2, 0, 0, 0, 2);
      pulses(14, 0, 0.42, 0.139, 0.11);
      break;
    case "labAir":
      layer(4, 0.27, 2, 0, 0, 0.13);
      layer(120, 0.22, 2);
      layer(240, 0.1, 2);
      break;
    case "vent":
      layer(3, 0.36, 2, 0, 0, 0.065);
      layer(146, 0.23, 2);
      layer(147, 0.21, 2);
      break;
    case "air":
      layer(1, 0.4, 2, 0, 0, 0.057);
      break;
    case "roll":
      layer(22, 0.4, 2, 0, 0, 0.12);
      layer(165, 0.3, 2);
      break;
    case "motorLoop":
      layer(94, 0.51, 2);
      layer(188, 0.29, 2);
      layer(376, 0.12, 2);
      layer(18, 0.13, 2, 0, 0, 0.2);
      break;
    default:
      if (k.startsWith("note"))
        ring(
          523.25 * 2 ** ([0, 2, 4, 5, 7, 9, 11][+k.slice(4)] / 12),
          0.64,
          [1, 3, 4.02],
        );
      else {
        layer(157, 0.84, 0.154, 0, 77);
        layer(0, 0.37, 0.083, 0, 0, 0.19);
      }
  }
  let peak = 0.8;
  for (let i = 0; i < end; i++) peak = Math.max(peak, Math.abs(out[i]));
  for (let i = 0; i < end; i++) out[i] /= peak;
  return out.slice(0, end);
}
