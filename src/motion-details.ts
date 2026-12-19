import { laserPulse } from "./laser-art.ts";
import { defs, rad, spectrum, zones, rolling, type Part } from "./registry.ts";
import type { PartFrame } from "./part-animation.ts";
type C = CanvasRenderingContext2D;
const tau = Math.PI * 2,
  cream = "#fff6cd",
  mint = "#91fff2",
  gold = "#ffcf65";
const soft: Record<string, number> = {
  basket: 0.15,
  tennis: 0.11,
  beach: 0.21,
  balloon: 0.18,
  yarn: 0.13,
  cork: 0.06,
  baseball: 0.055,
  foam: 0.16,
  hay: 0.05,
  cheese: 0.1,
  bumper: 0.16,
  sticky: 0.11,
};
const spinning = new Set([
  "wheel",
  "gear",
  "rotor",
  "flywheel",
  "turbine",
  "ratchet",
  "windmill",
  "generator",
  "mixer",
]);
const magnets = new Set(["magnet", "north", "south", "electro"]);
const logic = new Set([
  "and",
  "or",
  "not",
  "nand",
  "nor",
  "xor",
  "pulse",
  "relay",
  "latch",
  "toggle",
]);
const wave = new Set(["drum", "snare", "chimes", "cymbal", "gong", "keys"]);
const clock = (u: number) => u - Math.floor(u);
function oval(
  c: C,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  a = 0,
) {
  c.beginPath();
  c.ellipse(x, y, w, h, a, 0, tau);
  c.fillStyle = color;
  c.fill();
}
function arc(
  c: C,
  x: number,
  y: number,
  r: number,
  a: number,
  length: number,
  col: string,
  w: number,
) {
  c.beginPath();
  c.arc(x, y, r, a, a + length);
  c.strokeStyle = col;
  c.lineWidth = w;
  c.stroke();
}
function star(c: C, x: number, y: number, r: number, col: string) {
  c.beginPath();
  for (let j = 0; j < 8; j++) {
    const a = (j * tau) / 8,
      d = j % 2 ? r * 0.27 : r;
    c.lineTo(x + Math.sin(a) * d, y + Math.cos(a) * d);
  }
  c.closePath();
  c.fillStyle = col;
  c.fill();
}
// Draw compression in the impact direction before applying the body's rotation.
export function yieldAtContact(c: C, p: Part, f: PartFrame) {
  const amount = soft[p.kind];
  if (!amount || f.age >= 36) return;
  const v =
    amount * f.strength * Math.cos(0.27 * f.age) * Math.exp(-0.092 * f.age);
  const radius =
    (Math.abs(Math.cos(f.angle - rad(p.a))) * p.w) / 2 +
    (Math.abs(Math.sin(f.angle - rad(p.a))) * p.h) / 2;
  c.rotate(f.angle);
  c.translate(-v * (defs[p.kind].round ? p.w / 2 : radius), 0);
  c.scale(1 - v, 1 + v * 0.72);
  c.rotate(-f.angle);
}
function contact(c: C, p: Part, f: PartFrame) {
  if (f.age >= 48 || !f.contact) return;
  const k = p.kind,
    u = f.age / 48,
    force = Math.sqrt(f.strength);
  const ice = ["glass", "ice", "cube", "pipe", "bucket"].includes(k);
  const metal = [
    "steel",
    "beam",
    "mesh",
    "counterweight",
    "rail",
    "barrel",
    "platform",
  ].includes(k);
  const dust = [
    "stone",
    "brick",
    "wall",
    "cork",
    "hay",
    "wood",
    "crate",
    "plank",
    "raft",
    "ramp",
  ].includes(k);
  const ink = ice
    ? "#8be9ff"
    : metal
      ? "#ffbf4f"
      : dust
        ? (p.color ?? defs[k].color)
        : k === "paint"
          ? (p.color ?? defs.paint.color)
          : "#fff2bc";
  c.save();
  c.translate(f.contact.x, f.contact.y);
  // Follow the outward surface normal of the struck part.
  c.rotate(f.angle - rad(p.a) + Math.PI);
  const size = Math.min(1.4, Math.max(0.55, Math.min(p.w, p.h) / 32));
  c.scale(size, size);
  c.globalAlpha *= Math.min(1, force * 1.6) * (1 - u) ** 1.5;
  if (!dust && !metal && !ice && k !== "paint") {
    for (const side of [-1, 1]) {
      c.beginPath();
      c.moveTo(1, side * (3 + u * 14));
      c.quadraticCurveTo(
        6 + u * 8,
        side * (8 + u * 14),
        5 + u * 6,
        side * (15 + u * 15),
      );
      c.strokeStyle = cream;
      c.lineWidth = 2.5 * (1 - u);
      c.stroke();
    }
  } else
    for (let i = -3; i <= 3; i++) {
      const v = force * (1 - (1 - u) ** 3),
        x = (6 + (((i + 4) * 17) % 13)) * v - 10 * u * u,
        y = i * (2 + v * 6);
      if (ice)
        star(c, x, y, 2.5 + 1.6 * Math.sin(i + 4 * u), i % 2 ? cream : ink);
      else
        oval(
          c,
          x,
          y,
          metal ? 5 : 2.7,
          metal ? 1.2 : k === "paint" ? 2.6 : 1.75,
          i % 2 ? ink : cream,
          i * 0.42,
        );
    }
  c.restore();
}
// Local detail pass uses the same transforms as the printed artwork.
export function details(
  c: C,
  p: Part,
  f: PartFrame,
  on: boolean,
  value: number,
) {
  const k = p.kind,
    g = defs[k].group,
    t = f.clock ?? 0,
    u = f.age,
    x = p.w / 2,
    y = p.h / 2,
    r = Math.min(x, y),
    level = f.level;
  c.lineCap = "round";
  if (
    g === "Balls" ||
    g === "Build" ||
    ["bin", "bucket", "pipe", "sticky", "paint", "cheese", "bumper"].includes(k)
  ) {
    if (
      f.contact &&
      f.age < 44 &&
      [
        "curve",
        "rail",
        "platform",
        "glass",
        "ice",
        "beam",
        "plank",
        "ramp",
        "raft",
      ].includes(k)
    ) {
      const v = f.age / 44;
      c.save();
      c.globalAlpha = 0.87 * (1 - v) * Math.sqrt(f.strength);
      for (const s of [-1, 1]) {
        const px = f.contact.x + s * v * x * 1.5;
        if (Math.abs(px) > x * 0.9) continue;
        const py =
          k === "curve" ? y * (0.84 - 1.67 * (px / x) ** 2) : -y * 0.58;
        oval(
          c,
          px,
          py,
          8,
          1.7,
          cream,
          k === "curve" ? Math.atan((-3.34 * y * px) / (x * x)) : 0,
        );
      }
      c.restore();
    }
    contact(c, p, f);
    if (!rolling.has(k) && k !== "bumper") return;
  }
  c.scale(p.mirror ? -1 : 1, p.flip ? -1 : 1);
  if (rolling.has(k)) {
    if (k === "car" || k === "train") {
      c.globalAlpha *= level;
      const a = k === "train" ? 0.78 : 0.82,
        b = k === "train" ? -0.31 : 0.09;
      oval(c, a * x, b * y, 5, 4, cream);
      for (let i = -1; i <= 1; i++)
        oval(
          c,
          a * x + 12,
          b * y + 6 * i,
          4 + Math.sin(t * 0.08 + i),
          1.15,
          gold,
          i * 0.5,
        );
    }
    return;
  }
  if (spinning.has(k)) {
    const v = Math.min(1, Math.abs(f.speed) * 14);
    if (v < 0.025) return;
    c.globalAlpha *= v * 0.85;
    if (k === "gear") {
      const sign = Math.sign(f.speed) * (!!p.mirror !== !!p.flip ? -1 : 1);
      c.save();
      c.scale(1, sign);
      c.globalAlpha = Math.min(1, v * 1.8);
      for (let j = 0; j < 2; j++) {
        c.rotate(Math.PI);
        const d = r * 0.72;
        arc(c, 0, 0, d, -0.86, 0.86, "#452d23", 5);
        arc(c, 0, 0, d, -0.86, 0.86, "#fff3b5", 2.4);
        c.beginPath();
        c.moveTo(d - 5, -4);
        c.lineTo(d, 3);
        c.lineTo(d + 5, -4);
        c.strokeStyle = "#452d23";
        c.lineWidth = 5;
        c.stroke();
        c.strokeStyle = "#fff3b5";
        c.lineWidth = 2.5;
        c.stroke();
      }
      c.restore();
    } else if (k === "rotor" || k === "mixer") {
      for (const s of [-1, 1])
        arc(
          c,
          0,
          0,
          x * 0.89,
          s === 1 ? 0 : Math.PI,
          0.09 + v * 0.21,
          cream,
          2.5,
        );
    } else {
      const a = -rad(p.a) * (p.mirror !== p.flip ? -1 : 1);
      for (let j = 0; j < 2; j++) {
        const angle = a + Math.PI * j + 0.25 * Math.sin(t * 0.045);
        arc(c, 0, 0, r * 0.94, angle, 0.65, cream, 2.4);
        arc(c, 0, 0, r * 1.07, angle + 0.35, 0.24 + v * 0.45, mint, 1.8);
      }
    }
    return;
  }
  if (magnets.has(k)) {
    if (level < 0.02) return;
    for (let i = 0; i < 3; i++) {
      const v = clock(f.travel / 98 + i / 3),
        a = k === "magnet" ? -y * 0.67 : 0;
      c.globalAlpha = level * 0.68 * Math.sin(v * Math.PI);
      c.beginPath();
      c.ellipse(
        0,
        a,
        x * (0.64 + v * 0.86),
        y * (0.8 + v * 1.42),
        0,
        k === "magnet" ? Math.PI : 0,
        tau,
      );
      c.strokeStyle = k === "south" ? "#ffab9d" : mint;
      c.lineWidth = 1.7;
      c.stroke();
    }
    return;
  }
  if (wave.has(k) || k === "speaker" || k === "bumper") {
    const age = k === "speaker" ? t - (f.edge ?? -1000) : u;
    if (age >= 76 || (k === "speaker" && !on)) return;
    for (let j = 0; j < 2; j++) {
      const v = (age - j * 12) / 52;
      if (v < 0 || v >= 1) continue;
      c.globalAlpha = (1 - v) ** 1.4;
      for (const s of [-1, 1])
        arc(
          c,
          s * (x - r),
          0,
          r + (k === "chimes" ? 13 : 3) + v * 23,
          (s < 0 ? Math.PI : 0) - 0.54,
          1.08,
          j ? gold : cream,
          2.8 - v,
        );
    }
    return;
  }
  if (zones.includes(k) || k === "planet" || k === "bubble") {
    if (level < 0.01 && k !== "bubble") return;
    c.scale(x / 50, y / 50);
    for (let j = 0; j < 12; j++) {
      const v = clock(Math.abs(f.travel) / 128 + j * 0.38196),
        a = (j * tau) / 12;
      c.globalAlpha =
        Math.sin(Math.PI * v) * 0.88 * (k === "bubble" ? 1 : level);
      const col = j % 3 ? mint : cream;
      if (k === "pool") {
        const px = 41 * Math.sin(31 * j) + 2 * Math.sin(v * 10 + j);
        c.save();
        c.translate(px, 40 - 80 * v);
        c.scale(r / x, r / y);
        arc(c, 0, 0, 1.2 + v * 1.6, 0, tau, col, 0.56);
        c.restore();
      } else if (k === "gravity" || k === "wind" || k === "drag") {
        const d = k === "drag" ? 1 - (1 - v) ** 3 : v,
          along = (d - 0.5) * 88 * (p.reverse ? -1 : 1),
          cross = 37 * Math.sin(j * 8);
        if (k === "gravity") oval(c, cross, -along, 0.86, 3.2, col);
        else oval(c, along, cross, k === "drag" ? 4 - 3 * v : 5, 1, col);
      } else if (k === "float") {
        oval(
          c,
          39 * Math.cos(a + v * 0.4),
          34 * Math.sin(a) + 6 * Math.sin(v * 6),
          1.6,
          1.6,
          col,
        );
      } else {
        const out = k === "repel" || k === "whitehole",
          inward = k === "blackhole" || k === "orbit";
        const radius = out
          ? 8 + 40 * v
          : inward
            ? 48 - 36 * v
            : k === "bubble"
              ? 42
              : 38 + 7 * Math.sin(a * 3);
        const theta =
          a + (k === "vortex" ? -1 : 1) * (out || k === "orbit" ? 0 : 2 * v);
        if (k === "bubble" || k === "planet")
          star(
            c,
            radius * Math.cos(theta),
            radius * Math.sin(theta),
            j % 3 ? 2.5 : 5,
            cream,
          );
        else
          arc(
            c,
            0,
            0,
            radius,
            theta,
            k === "orbit" || k === "repel" ? 0.07 : 0.21,
            col,
            1.8,
          );
      }
    }
    return;
  }
  if (k === "piston" || k === "pump") {
    if (level < 0.03) return;
    const v =
      k === "pump"
        ? (t % 12) / 12
        : clock((p.y * Math.cos(rad(p.a)) - p.x * Math.sin(rad(p.a))) / 38);
    c.globalAlpha = 0.88 * level * Math.sin(Math.PI * v);
    if (k === "pump") oval(c, 0, y + 5 * v, 4.8, 3 + 5 * v, mint);
    else oval(c, 0, y * (-0.68 + v * 0.48), 8, 2, cream);
    return;
  }
  if (k === "laser" && on) laserPulse(c, p, t);
  if (
    (k === "laser" && f.lights) ||
    k === "flashlight" ||
    k === "forcefield" ||
    (g === "Science" && f.lights) ||
    k === "colorsensor" ||
    k === "solar" ||
    k === "photocell" ||
    k === "receiver"
  ) {
    if (!f.lights && !on) return;
    for (const pt of f.lights ?? [undefined]) {
      const a = rad(p.a),
        dx = pt ? pt.x - p.x : 0,
        dy = pt ? pt.y - p.y : 0;
      const px = pt
        ? dx * Math.cos(a) + dy * Math.sin(a)
        : k === "flashlight"
          ? x * 0.87 * (p.mirror ? -1 : 1)
          : 0;
      const py = pt ? dy * Math.cos(a) - dx * Math.sin(a) : 0;
      const col = spectrum[pt?.band ?? p.band ?? 0] ?? mint;
      if (k === "forcefield") {
        for (let j = 0; j < 4; j++)
          star(
            c,
            x * (clock(f.travel / 90 + j / 4) * 1.8 - 0.9),
            Math.sin(t * 0.1 + j) * y * 0.4,
            4,
            cream,
          );
      } else {
        const v = clock(t / 64);
        c.globalAlpha = (1 - v) * 0.82;
        arc(c, px, py, 4 + v * 16, 0, tau, col, 2);
        c.globalAlpha = 0.95;
        star(c, px, py, 9 + 2 * Math.sin(t * 0.12), cream);
      }
    }
    return;
  }
  if (k === "dynamite" && value > 0) {
    c.translate(0.12 * p.w, -0.41 * p.h);
    star(c, 0, 0, 6 + 3 * Math.sin(t * 0.51), cream);
    for (let j = 0; j < 6; j++) {
      let v = clock(t / 22 + j * 0.34);
      c.globalAlpha = 1 - v;
      oval(c, v * (j - 2) * 6, -16 * v + v * v * 7, 1.5, 2.6, gold, j * 0.5);
    }
  } else if (k === "popgun" && u < 36) {
    const v = u / 36;
    c.globalAlpha = 1 - v;
    for (let j = -2; j <= 2; j++)
      oval(
        c,
        x + 6 + v * 27,
        -y * 0.33 + j * (4 + 12 * v),
        5,
        1.6,
        cream,
        j * 0.36,
      );
  } else if (k === "sensor") {
    const v = clock(t / 105);
    c.globalAlpha = 0.8 * Math.sin(v * Math.PI);
    arc(c, 0, 0, y + v * 34, -2.03, 0.92, on ? gold : mint, 2);
  } else if (logic.has(k)) {
    const dt = t - (f.edge ?? -100);
    const v =
      k === "relay" || k === "pulse"
        ? Math.min(1, f.progress ?? 0)
        : Math.min(1, dt / 28);
    const col = on ? mint : gold;
    c.globalAlpha = on || dt < 30 || (v > 0 && v < 1) ? 0.95 : 0;
    c.fillStyle = col;
    c.fillRect(-x * 0.6, y * 0.34, x * 1.2 * v, 2.1);
    if (v < 1) oval(c, x * (v * 1.2 - 0.6), y * 0.38, 3, 2, cream);
  } else if (k === "battery" || k === "cell" || k === "capacitor") {
    const charge = k === "battery" ? level : Math.min(1, Math.max(0, value));
    for (let i = 0; i < 5; i++) {
      const v = clock(t / 100 + i / 5);
      c.globalAlpha = charge * Math.sin(Math.PI * v);
      oval(c, -x * 0.65, y * (0.62 - 0.88 * v), 1.9, 3.1, mint);
    }
  } else if (k === "tesla" && on) {
    c.translate(0, -y * 0.76);
    for (const s of [-1, 1]) {
      c.beginPath();
      c.moveTo(0, 0);
      for (let i = 1; i < 8; i++)
        c.lineTo(
          s * i * 5,
          -2 * i + 7 * Math.sin(i * 17 + Math.floor(t / 7) * 2),
        );
      c.strokeStyle = mint;
      c.lineWidth = 2;
      c.stroke();
    }
  } else if (
    ["copper", "fuse", "resistor", "transformer"].includes(k) &&
    level > 0.01 &&
    value >= 0
  ) {
    for (let j = 0; j < 5; j++) {
      const v = clock(f.travel / 72 + j / 5);
      c.globalAlpha = level * Math.sin(v * Math.PI);
      oval(
        c,
        x * (v * 1.8 - 0.9),
        k === "transformer"
          ? y * 0.44 * Math.sin(v * 8 * Math.PI)
          : k === "resistor"
            ? y * 0.24 * Math.sin(v * 6 * Math.PI)
            : 0,
        4,
        2,
        k === "resistor" ? gold : mint,
      );
    }
  }
}
