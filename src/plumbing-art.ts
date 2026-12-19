import { palette } from "./palette.ts";
import { defs, type Part, type Link } from "./registry.ts";
import { waterPath } from "./water-links.ts";
import type { Run } from "./physics.ts";

type C = CanvasRenderingContext2D;

export function fitting(c: C, p: Part, on: boolean) {
  const d = defs[p.kind];
  const {
    box,
    dot,
    stroke,
    shape,
    line,
    screw,
    brass,
    enamel,
    steel,
    shade,
    ink,
    cream,
    recess,
  } = palette(c, p.color ?? d.color);
  c.scale(p.w / d.w, p.h / d.h);
  const sea = enamel(-26, 54),
    gold = brass(-15, 30);
  function collar(x: number, y: number, angle: number) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    box(-16, -6, 32, 12, 3, brass(-6, 12), 2);
    line(-12, -3, 11, -3, cream, 1.6);
    line(-10, 2, 10, 2, "#94471d", 1);
    c.restore();
  }
  if (p.kind === "funnel") {
    box(-11, 6, 22, 26, 4, steel(6, 26), 2);
    shape("M-52 -27 L-11 16 H11 L52 -27Z", sea, 2.5);
    stroke("M-36 -20L-8 9", "#ccffffaa", 4);
    shape(
      "M-54 -28Q-54 -36 0 -35Q54 -36 54 -28V-23Q54 -15 0 -15Q-54 -15 -54 -23Z",
      brass(-36, 22),
      2,
    );
    shape(
      "M-49 -28Q-49 -33 0 -33Q49 -33 49 -28Q49 -23 0 -23Q-49 -23 -49 -28",
      recess,
    );
    stroke("M-7 -4L0 4L7 -4", cream, 3);
    collar(0, 30, 0);
  } else if (p.kind === "nozzle") {
    box(-14, -30, 28, 22, 3, steel(-30, 22), 2);
    shape("M-22 -15H22L10 24H-10Z", sea, 2.5);
    stroke("M-13 -8L-6 18", "#dbffffaa", 4);
    stroke("M-6 1L0 8L6 1", cream, 3);
    box(-23, -18, 46, 12, 4, gold, 2);
    box(-12, 21, 24, 12, 3, steel(21, 12), 2);
    box(-8, 29, 16, 5, 2, recess);
    collar(0, -29, 0);
  } else if (p.kind === "tap") {
    box(-45, -11, 90, 22, 6, steel(-11, 22), 2);
    for (const s of [-1, 1]) collar(44 * s, 0, Math.PI / 2);
    dot(0, 0, 26, gold, 2.6);
    dot(0, 0, 21, recess, 2);
    dot(0, 0, 18, on ? "#31dbb3" : "#ff9961", 1);
    c.save();
    if (!on) c.rotate(Math.PI / 2);
    box(-30, -7, 60, 14, 7, enamel(-7, 14), 2);
    line(-23, -4, 22, -4, "#ffffffab", 2);
    screw(0, 0, 5);
    c.restore();
    if (on) stroke("M-4 10L2 14L8 10", ink, 2);
    else for (const s of [-1, 1]) line(s * 11, -5, s * 11, 5, ink, 3);
  } else {
    const split = p.kind === "junction";
    const route = split ? "M0 -24V0M-40 0H40" : "M0 -26V-14Q0 0 14 0H26";
    stroke(route, ink, 27);
    stroke(route, sea, 22);
    stroke(route, "#b8fbff", 10);
    stroke(route, "#13639c", 6);
    if (split) {
      dot(0, 0, 16, gold, 2);
      dot(0, 0, 12, shade(-12, 24, "#134373", "#169cc9"), 1);
      stroke("M0 -8V0M-8 0H8M-4 -4L-8 0L-4 4M4 -4L8 0L4 4", cream, 2);
      collar(-41, 0, Math.PI / 2);
    }
    collar(0, split ? -24 : -26, 0);
    collar(split ? 41 : 26, 0, Math.PI / 2);
  }
}

// The same curve positions the moving drops and measures travel time.
export function drawWaterLink(
  c: C,
  p: Part,
  q: Part,
  link: Link,
  run?: Run,
  reduced = false,
) {
  const { a, b, u, v, point } = waterPath(p, q, link);
  const stream = run?.plumbing.streams.get(link);
  const air = link.type === "air",
    hose = air || link.type === "hose";
  c.save();
  c.lineCap = "round";
  c.beginPath();
  c.moveTo(a.x, a.y);
  c.bezierCurveTo(u.x, u.y, v.x, v.y, b.x, b.y);
  function stroke(color: string, w: number) {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.stroke();
  }
  stroke("#092033bb", hose ? 22 : 18);
  stroke(air ? "#9154cb" : hose ? "#319cac" : "#a7ebff", hose ? 18 : 14);
  if (hose) {
    c.lineCap = "butt";
    c.setLineDash([3, 7]);
    stroke(air ? "#dfbbff" : "#96f7e7", 18);
    c.setLineDash([]);
    c.lineCap = "round";
  }
  stroke("#143a56", 12);
  stroke(air ? "#623b91" : stream?.length ? "#0787db" : "#426278", 10);
  if (air && run?.air.flow.has(link)) {
    c.save();
    c.setLineDash([9, 22]);
    c.lineDashOffset = reduced ? 0 : -run.ticks * 1.6;
    stroke("#fff0fe", 4);
    c.restore();
  }
  c.save();
  c.translate(0, -4);
  stroke("#eaffff8a", 1.8);
  c.restore();
  if (stream && !reduced)
    for (const d of stream) {
      const pos = point(d.progress),
        tail = point(Math.max(0, d.progress - 2 * d.step));
      c.beginPath();
      c.moveTo(tail.x, tail.y);
      c.lineTo(pos.x, pos.y);
      stroke("#38efff", 8);
      c.fillStyle = "#f2ffff";
      c.beginPath();
      c.arc(pos.x, pos.y - 1, 2.4, 0, 7);
      c.fill();
    }
  const mid = point(0.5),
    ahead = point(0.52);
  c.translate(mid.x, mid.y);
  c.rotate(Math.atan2(ahead.y - mid.y, ahead.x - mid.x));
  c.beginPath();
  c.moveTo(-4, -6);
  c.lineTo(4, 0);
  c.lineTo(-4, 6);
  stroke("#123153", 5);
  stroke(stream?.length ? "#fff6ad" : "#cdf8ff", 2.5);
  c.restore();
}
