import type { PartFrame } from "./part-animation.ts";
import type { Run } from "./physics.ts";
import { anchor } from "./sockets.ts";
import { rad, type Part } from "./registry.ts";
type C = CanvasRenderingContext2D;
export function rim(c: C, p: Part, frame?: PartFrame) {
  const wheel = p.kind === "waterwheel",
    n = wheel ? 12 : Math.max(8, Math.round(p.w / 7.5));
  c.save();
  c.scale(p.w / 100, p.h / 100);
  const gold = c.createLinearGradient(-38, -42, 32, 46);
  ["#844425", "#ffcc64", "#fff4ba", "#d98424", "#8f401b", "#ffdb78"].forEach(
    (v, i) => gold.addColorStop(i / 5, v),
  );
  const face = p.color ?? (wheel ? "#b76232" : "#d68b39");
  function fill(style: string | CanvasGradient, l = 1.6) {
    c.fillStyle = style;
    c.fill();
    c.strokeStyle = "#42232a";
    c.lineWidth = l;
    c.stroke();
  }
  function ring(r: number, style: string | CanvasGradient) {
    c.beginPath();
    c.arc(0, 0, r, 0, 7);
    fill(style);
  }
  function bar(
    x: number,
    y: number,
    w: number,
    h: number,
    col: string | CanvasGradient,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, 1.6);
    fill(col, 1.2);
  }
  for (let j = 0; j < n; j++) {
    c.rotate((Math.PI * 2) / n);
    if (wheel) {
      bar(-3, -46, 6, 46, face);
      bar(-11, -49, 22, 12, face);
      bar(-10, -48, 20, 3, "#ffca73");
      bar(-3, -48, 6, 10, gold);
      if (frame?.splashes?.length) {
        const side = !!p.flip !== !!p.mirror ? -1 : 1;
        const a =
          rad(p.a) +
          side * (((j + 1) * Math.PI) / 6 - Math.PI / 2) +
          (p.mirror ? Math.PI : 0);
        let wet = 0;
        for (const h of frame.splashes) {
          const angle = h.angle + frame.travel - h.rotation;
          wet = Math.max(
            wet,
            (1 - h.age / 84) * Math.max(0, Math.cos(a - angle)) ** 24,
          );
        }
        if (wet > 0.04) {
          c.save();
          c.globalAlpha *= wet;
          bar(-9, -49, 18, 4, "#8ffaff");
          c.restore();
        }
      }
    } else {
      const s = 61 / n;
      c.beginPath();
      c.moveTo(-1.45 * s, -36);
      c.lineTo(-s, -49);
      c.lineTo(s, -49);
      c.lineTo(1.45 * s, -36);
      c.closePath();
      fill(gold);
      c.fillStyle = "#fff6ce";
      c.fillRect(-s * 0.8, -48, 1.55 * s, 1.6);
    }
  }
  if (wheel) {
    ring(36, "#374058");
    ring(32, face);
    ring(27, "#163535");
    for (let j = 0; j < 12; j++) {
      c.rotate(Math.PI / 6);
      bar(-3, -33, 6, 33, face);
      c.beginPath();
      c.arc(0, -31, 2.1, 0, 7);
      fill(gold, 1);
    }
    ring(14, gold);
    ring(9, "#193140");
    ring(6, gold);
    bar(-3, -1, 6, 2, "#76341d");
    c.restore();
    return;
  }
  ring(40, gold);
  ring(36, face);
  ring(32, "#29314a");
  ring(29, "#536985");
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.beginPath();
    c.arc(10, -17, 6.8, 0, 7);
    fill("#191e31");
    c.beginPath();
    c.arc(10, -16, 4.6, 0, 7);
    fill("#17413e", 0.6);
  }
  for (let j = 0; j < 6; j++) {
    c.rotate(Math.PI / 3);
    bar(-4, -32, 8, 30, gold);
    c.beginPath();
    c.arc(0, -35, 2.1, 0, 7);
    fill("#ffe4a0", 1);
  }
  ring(15, gold);
  ring(10, "#522f2a");
  ring(6, gold);
  bar(-4, -1, 8, 2, "#62381f");
  c.restore();
}
export function materials(c: C, r: Run, z: number, diagnostics: boolean) {
  c.save();
  for (const { b, expires, wood } of r.materials.shards) {
    c.globalAlpha = Math.min(1, (expires - r.ticks) / 60);
    c.beginPath();
    for (const v of b.vertices) c.lineTo(v.x, v.y);
    c.closePath();
    c.fillStyle = wood ? "#efad56" : "#89d8efbd";
    c.fill();
    c.lineWidth = 1.4;
    c.strokeStyle = wood ? "#6c351a" : "#ecffff";
    c.stroke();
    if (wood) {
      const dx = (Math.sin(b.angle) * b.area) / 38,
        dy = (-Math.cos(b.angle) * b.area) / 38;
      c.beginPath();
      c.moveTo(b.position.x - dx, b.position.y - dy);
      c.lineTo(b.position.x + dx, b.position.y + dy);
      c.strokeStyle = "#ffe2a7";
      c.stroke();
    }
  }
  for (const p of r.materials.splashes) {
    const f = (r.ticks - p.t) / 40;
    c.globalAlpha = 1 - f;
    for (let i = -2; i <= 2; i++) {
      c.fillStyle = i % 2 ? "#e1fcff" : "#71dbff";
      c.beginPath();
      c.arc(
        p.x + i * f * 18,
        p.y - (30 + 8 * (2 - Math.abs(i))) * f * (1 - f) * 3,
        2.6 - f,
        0,
        7,
      );
      c.fill();
    }
  }
  c.globalAlpha = 1;
  if (diagnostics) {
    function badge(x: number, y: number, msg: string) {
      c.font = "bold " + 12 / z + "px Nunito";
      const w = c.measureText(msg).width;
      c.fillStyle = "#071e2ef0";
      c.beginPath();
      c.roundRect(x - w / 2 - 5 / z, y - 12 / z, w + 10 / z, 20 / z, 5 / z);
      c.fill();
      c.fillStyle = "#a5ffff";
      c.textAlign = "center";
      c.fillText(msg, x, y + 2 / z);
    }
    r.parts.forEach((p, i) => {
      if (r.gone.has(i)) return;
      const b = r.bodies[i];
      for (const l of p.links ?? []) {
        if (!["rope", "coil", "chain"].includes(l.type) || r.gone.has(l.to))
          continue;
        const a = anchor(p, l.from),
          e = anchor(r.parts[l.to], l.end),
          d = Math.hypot(e.x - a.x, e.y - a.y);
        badge(
          (a.x + e.x) / 2,
          (a.y + e.y) / 2,
          Math.round(d) +
            " u" +
            (l.length
              ? " · " +
                (d < l.length - 1
                  ? l.type === "coil"
                    ? "compressed"
                    : "slack"
                  : "taut")
              : ""),
        );
      }
      if (b.isStatic) return;
      const force = r.materials.forces.get(i);
      if (force) {
        const angle = Math.atan2(force.y, force.x),
          len = Math.min(120, (Math.hypot(force.x, force.y) * 40000) / b.mass);
        c.save();
        c.translate(p.x, p.y);
        c.rotate(angle);
        c.strokeStyle = "#ffac42";
        c.lineWidth = 3 / z;
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(len, 0);
        c.lineTo(len - 7, -5);
        c.moveTo(len, 0);
        c.lineTo(len - 7, 5);
        c.stroke();
        c.restore();
      }
      const energy =
        0.5 *
        (b.mass * b.speed * b.speed +
          b.inertia * b.angularSpeed * b.angularSpeed);
      badge(
        p.x,
        p.y + p.h / 2 + 18 / z,
        Math.round((b.angularVelocity * 60 * 180) / Math.PI) +
          "°/s · E " +
          energy.toFixed(1),
      );
    });
  }
  c.restore();
}
export function surface(c: C, p: Part) {
  const w = p.w,
    h = p.h;
  c.save();
  c.translate(p.x, p.y);
  c.rotate(rad(p.a));
  c.translate(-w / 2, -h / 2);
  if (p.kind === "plank") {
    c.lineWidth = 0.85;
    for (let i = 0; i < 18; i++) {
      const y = (h * (i + 1)) / 20;
      c.strokeStyle = i % 2 ? "#76280846" : "#ffeda754";
      c.beginPath();
      c.moveTo(w * 0.12, y);
      c.bezierCurveTo(
        w * 0.34,
        y + 3 * Math.sin(i),
        w * 0.55,
        y - 3,
        w * 0.88,
        y + Math.sin(i) * 2,
      );
      c.stroke();
    }
    c.beginPath();
    c.ellipse(0.67 * w, 0.53 * h, Math.min(9, w * 0.1), h * 0.07, 0, 0, 7);
    c.strokeStyle = "#76370077";
    c.stroke();
  }
  if (p.kind === "beam") {
    const g = c.createLinearGradient(0, 0, w, h * 0.5);
    ["#ffffeb11", "#ffe2b366", "#ffffff00", "#ffffff00", "#fbe8c334"].forEach(
      (v, i) => g.addColorStop(i / 4, v),
    );
    c.fillStyle = g;
    c.beginPath();
    c.roundRect(2, 2, w - 4, h - 4, 4);
    c.fill();
  }
  c.restore();
}

// Screen-sized text stays readable on fitted phone boards and at high zoom.
export function motorBadges(
  c: C,
  run: Run,
  z: number,
  W: number,
  H: number,
  reduced: boolean,
) {
  if (!run.motors.states.size && !run.drums.size) return;
  c.save();
  c.scale(1 / z, 1 / z);
  c.font = "800 12px Nunito";
  c.textAlign = "center";
  c.textBaseline = "middle";
  const labels: { left: number; top: number; half: number; text: string }[] =
    [];
  function badge(i: number, state: { label: string; warning: boolean }) {
    if (!state.label || run.gone.has(i)) return;
    const p = run.parts[i],
      x = p.x * z,
      y = p.y * z,
      r = (p.w * z) / 2;
    const tone = state.warning
      ? "#ff866c"
      : state.label === "Coasting"
        ? "#80e8ff"
        : "#ffda7b";
    const text = (state.warning ? "!  " : "") + state.label;
    const half = Math.ceil(c.measureText(text).width / 2) + 9;
    const left = Math.max(half, Math.min(W * z - half, x));
    const top = y - r >= 26 ? y - r - 14 : Math.min(H * z - 11, y + r + 14);
    c.beginPath();
    c.arc(x, y, r + 1, 0, Math.PI * 2);
    c.strokeStyle = tone;
    c.lineWidth =
      state.warning && !reduced ? 3 + Math.sin(run.ticks * 0.12) : 2;
    c.stroke();
    if (state.warning && p.kind === "motor" && r >= 15) {
      const reach = reduced ? 7 : 7 + 2 * Math.sin(run.ticks * 0.12);
      c.beginPath();
      for (const a of [0.8, 1.06, 2.08, 2.34]) {
        const dx = Math.cos(a),
          dy = Math.sin(a);
        c.moveTo(x + dx * (r + 5), y + dy * (r + 5));
        c.lineTo(x + dx * (r + 5 + reach), y + dy * (r + 5 + reach));
      }
      c.stroke();
    }
    // Closely spaced shafts can share a label on a phone. Keep both rings.
    if (
      labels.some(
        (a) =>
          a.text === text &&
          Math.abs(top - a.top) < 22 &&
          Math.abs(left - a.left) < half + a.half + 3,
      )
    )
      return;
    labels.push({ left, top, half, text });
    c.beginPath();
    c.roundRect(left - half, top - 10, half * 2, 20, 8);
    c.fillStyle = "#102938";
    c.fill();
    c.lineWidth = 1.5;
    c.stroke();
    c.fillStyle = tone;
    c.fillText(text, left, top + 0.5);
  }
  for (const [i, drum] of run.drums)
    if (drum.status)
      badge(i, { label: drum.status, warning: drum.status === "Overload" });
  for (const [i, state] of run.motors.states) badge(i, state);
  c.restore();
}
