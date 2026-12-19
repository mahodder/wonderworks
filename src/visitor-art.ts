import type { Visit } from "./part-animation.ts";
import {
  type Brush,
  box,
  cog,
  dot,
  enamel,
  glow,
  line,
  oval,
  shape,
} from "./scenery-art.ts";

const ink = "#302035",
  milk = "#fff5cf",
  brass = "#ffc552",
  blush = "#ff8581";
const coats = [
  ["#affff6", "#32b6b9", "#155170"],
  ["#ffcb71", "#df6a2d", "#852c27"],
  ["#f6bd63", "#965038", "#50203a"],
  ["#dcffbb", "#61e8ad", "#21839f"],
  ["#ffda8d", "#c38444", "#74312b"],
  ["#fffdfa", "#cedae6", "#7174a1"],
  ["#ffbeb1", "#ff636e", "#ac245d"],
  ["#ffce83", "#d37b33", "#8d401d"],
  ["#ecff73", "#83cc4c", "#148a68"],
  ["#6381a0", "#293e63", "#12192d"],
];
const { sin, cos } = Math;
function smooth(v: number) {
  const x = Math.max(0, Math.min(1, v));
  return x * x * (3 - 2 * x);
}

// Local origin is the lip of the cabinet. All motion uses simulation seconds.
export function visitorArt(c: Brush, room: number, t: number, visit: Visit) {
  const beat = sin(t * 12),
    lift = smooth(t / 0.37) * smooth((2.2 - t) / 0.36);
  const paint = enamel(c, 34, coats[room]);
  c.beginPath();
  c.rect(-105, -160, 210, 160);
  c.clip();
  c.translate(0, 75 - 104 * lift);
  oval(c, 0, 31, 49, 7, "#130b2666");
  c.save();
  c.translate(
    -4 * sin(t * 4),
    visit.kind === "party" ? -10 * Math.abs(beat) : 2 * beat,
  );
  c.rotate(visit.kind === "music" ? 0.18 * beat : 0.09 * sin(t * 6));
  const sides = [-1, 1];
  const bead = (
    x: number,
    y: number,
    r: number,
    color: string | CanvasGradient,
  ) => {
    dot(c, x, y, r + 1.8, ink);
    dot(c, x, y, r, color);
  };
  if (room === 1) {
    c.save();
    c.translate(26, 21);
    c.rotate(0.16 * beat);
    shape(
      c,
      "M0 0 C43 -5 45 -67 14 -59 C-4 -55 0 -34 13 -36 Q25 -39 16 -46 Q37 -39 -5 -14Z",
      paint,
      ink,
    );
    shape(c, "M10 -56 Q25 -64 32 -44 L24 -48 L25 -42 Q18 -52 6 -51Z", milk);
    c.restore();
  }
  if (room === 0 || room === 3) {
    const x = 6 * beat,
      y = -42 + 2 * cos(12 * t);
    line(c, 0, -21, x, y, ink, 5);
    line(c, 0, -21, x, y, brass, 2);
    glow(c, x, y, 18, brass);
    bead(x, y, 5, brass);
    dot(c, x - 1, y - 2, 2, milk);
    if (room === 3) {
      bead(0, -9, 40, "#8eeaff59");
      shape(c, "M-33 -23 Q-28 -41 -8 -44 Q-27 -34 -33 -23", milk);
    }
  }
  for (const s of sides) {
    c.save();
    c.scale(s, 1);
    if (room === 1 || room === 2)
      shape(c, "M8 -18 Q18 -31 28 -35 L27 -8Z", paint, ink);
    if (room === 1) shape(c, "M16 -20 L25 -30 L24 -16Z", blush);
    if (room === 4 || room === 5) {
      const r = room === 5 ? 15 : 10;
      bead(24, -20, r, paint);
      dot(c, 24, -20, r - 4, room === 5 ? blush : milk);
    }
    if (room === 0) {
      bead(32, 0, 8, brass);
      line(c, 35, -3, 35, 3, ink);
    }
    if (room === 6) {
      c.save();
      c.translate(22, 17);
      c.rotate(s * 0.4 * beat);
      shape(
        c,
        "M-5 -7 Q19 10 20 -8 C20 -20 34 -13 28 1 Q18 20 -8 7Z",
        paint,
        ink,
      );
      dot(c, 23, 2, 2, milk);
      dot(c, 18, 6, 1.6, milk);
      c.restore();
    }
    c.restore();
  }
  if (room === 0) {
    box(c, -34, -25, 68, 53, ink, 13);
    box(c, -32, -23, 64, 49, paint, 12);
    box(c, -27, -17, 54, 35, ink, 10);
  } else {
    oval(c, 0, 2, 34, 30, ink);
    oval(c, 0, 2, 32, 28, paint);
    if (room === 9 || room === 2)
      for (const s of sides) oval(c, s * 11, 4, 16, 20, milk);
    if (room === 7)
      shape(
        c,
        "M-28 -10 Q-20 -21 -13 -15 Q-6 -9 0 -17 Q7 -24 14 -16 Q20 -8 27 -12 Q20 -3 12 -12 Q6 -18 1 -12 Q-6 -4 -15 -11 Q-20 -16 -28 -10",
        milk,
      );
    if (room === 8)
      shape(c, "M0 -21 Q-18 -40 14 -43 Q19 -26 0 -21Z", "#40b876", ink);
    if (room === 4)
      for (let i = 0; i < 4; i++)
        line(c, -3, -22 + i * 4, 2, -20 + i * 4, ink, 1);
    if (room === 9) {
      box(c, -32, -15, 64, 8, "#ab5430");
      for (const s of sides) {
        bead(12 * s, -16, 10, brass);
        dot(c, 12 * s, -16, 8, "#2c799d");
        dot(c, 12 * s - 2, -19, 3, milk);
      }
      shape(
        c,
        "M13 18 Q37 18 52 9 L48 18 L56 20 Q32 31 12 28Z",
        "#ef5040",
        ink,
      );
    }
  }
  const eyeY = room === 8 ? -18 : room === 9 ? 3 : -1;
  const blink =
    Math.abs(t - 1.25) < 0.065 || (visit.kind === "party" && beat > 0.55);
  if (room === 5) line(c, -12, 0, 12, 0, ink, 5);
  for (const s of sides) {
    const x = s * (room === 8 ? 17 : 13);
    if (room === 2) cog(c, x, -1, 13, s * t, 12);
    if (room === 8 || room === 5 || room === 2)
      bead(x, eyeY, room === 8 ? 13 : 10, room === 5 ? "#a0f9ff" : milk);
    const color = room === 0 ? "#90fff1" : ink;
    if (blink) {
      line(c, x - 4, eyeY, x, eyeY - 3, color, 2.8);
      line(c, x, eyeY - 3, x + 4, eyeY, color, 2.8);
    } else {
      oval(c, x - 1, eyeY, 4.3, 6, color);
      dot(c, x - 2, eyeY - 2, 1.8, "white");
    }
    oval(c, s * 20, room === 8 ? 0 : 10, 4, 2.5, blush);
    if (room === 5)
      for (const a of [-1, 1])
        line(c, s * 22, 10, s * 39, 11 + 4 * a, ink, 1.4);
  }
  if (room === 2 || room === 9) shape(c, "M-7 10 Q0 5 7 10 L0 17Z", brass, ink);
  else if (room === 6) bead(-1, 11, 4, ink);
  else if (room === 1 || room === 4 || room === 5) {
    oval(c, 0, 12, 12, 9, milk);
    oval(c, 0, 8, 5, 3, room === 5 ? blush : ink);
    line(c, 0, 11, 0, 14, ink);
    line(c, -3, 15, 3, 15, ink);
  } else shape(c, "M-7 8 Q0 13 7 8 Q0 20 -7 8", room === 0 ? milk : ink);
  if (room === 4 || room === 7 || room === 9) {
    shape(c, "M0 24 L-13 19 L-13 32 L0 27 L13 32 L13 19Z", "#f04e45", ink);
    bead(0, 25, 4, brass);
  }
  if (visit.count % 3 === 0) {
    c.translate(0, room === 3 ? -25 : room === 0 || room === 8 ? -18 : -3);
    shape(
      c,
      "M-14 -24 L-20 -42 L-8 -35 L0 -47 L8 -35 L20 -42 L14 -24Z",
      enamel(c, 45, [milk, brass, "#c76510"]),
      ink,
    );
    bead(0, -33, 3, "#ed4667");
  }
  c.restore();
  for (const s of sides) {
    const x = s * 24;
    oval(c, x, 27, 11, 9, ink);
    oval(c, x, 27, 9, 7, coats[room][1]);
    oval(c, x - 2, 24, 4, 1.5, coats[room][0]);
  }
  if (t < 0.36 || t > 1.88) return;
  for (let i = 0; i < 6; i++) {
    const p = ((t - 0.36) * 1.4 + i / 6) % 1;
    c.save();
    c.translate((i % 2 ? 1 : -1) * (43 + 22 * p), -10 - 59 * p);
    c.rotate(0.32 * sin(i + t * 5));
    c.globalAlpha *=
      sin(Math.PI * p) * smooth((t - 0.36) * 5) * smooth((1.88 - t) * 5);
    if (visit.kind === "music")
      shape(
        c,
        "M0 0 V-15 L8 -12 V-8 L3 -10 V2 C3 10 -10 8 -7 2 Q-5 -1 0 0",
        brass,
        ink,
      );
    else if (visit.kind === "light") {
      glow(c, 0, 0, 19, brass);
      shape(c, "M0 -11 Q1 -1 8 0 Q1 1 0 11 Q-1 1 -8 0 Q-1 -1 0 -11", milk);
    } else {
      c.rotate(i + t * 7);
      box(c, -3, -5, 6, 10, [blush, brass, "#65ffdf"][i % 3]);
    }
    c.restore();
  }
}
