import { rolling, defs, type Part } from "./registry.ts";
type Paint = string | CanvasGradient;
const ink = "#211a29",
  cream = "#fff3cd",
  red = "#ed3927";
export const illustrated = new Set([...rolling, "robot", "toy", "keys"]);

// Draw at twice the original part dimensions. Circular details use the smaller
// scale so that changing the wheelbase doesn't stretch the tyres.
export function illustrate(
  c: CanvasRenderingContext2D,
  p: Part,
  distance: number,
  t: number,
  on: boolean,
  note: number,
  frame?: import("./part-animation.ts").PartFrame,
  pose?: import("./living.ts").Pose,
) {
  const d = defs[p.kind],
    color = p.color ?? d.color;
  const sx = p.w / (2 * d.w),
    sy = p.h / (2 * d.h);
  c.translate(-p.w / 2, -p.h / 2);
  c.scale(sx, sy);
  c.lineJoin = "round";
  c.lineCap = "round";
  function shine(y: number, h: number, ...colors: string[]) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  const gold = (y: number, h: number) =>
    shine(y, h, "#fff5a5", "#ffbf36", "#b35711", "#ffda61");
  const steel = (y: number, h: number) =>
    shine(y, h, "#fffefa", "#a6c5d5", "#48627e", "#deeff3");
  const enamel = (y: number, h: number, v = color) =>
    shine(y, h, cream, v, v, "#542039");
  function draw(path: Path2D, fill?: Paint, width = 3, stroke: Paint = ink) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(path);
    }
    if (width) {
      c.lineWidth = width;
      c.strokeStyle = stroke;
      c.stroke(path);
    }
  }
  function shape(s: string, fill: Paint, w = 3) {
    draw(new Path2D(s), fill, w);
  }
  function line(s: string, v: Paint = ink, w = 3) {
    draw(new Path2D(s), undefined, w, v);
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    v: Paint,
    l = 3,
  ) {
    const path = new Path2D();
    path.roundRect(x, y, w, h, r);
    draw(path, v, l);
  }
  function circle(x: number, y: number, r: number, v: Paint, l = 2) {
    const path = new Path2D();
    path.arc(x, y, r, 0, Math.PI * 2);
    draw(path, v, l);
  }
  function wheel(x: number, r: number, style = "rubber") {
    const scale = Math.min(sx, sy);
    if (sx < sy)
      box(
        x - 5,
        d.h * 2 - r - 2,
        10,
        r + 1 - (r * scale) / sy,
        2,
        steel(d.h * 2 - r - 2, r),
        2,
      );
    c.save();
    c.translate(x, d.h * 2 - 1 - (r * scale) / sy);
    c.scale(scale / sx, scale / sy);
    const urethane = style === "skate",
      steam = style === "steam";
    circle(
      0,
      0,
      r - 1,
      urethane
        ? shine(-r, 2 * r, "#fff59e", "#ff9923", "#ec4124", "#881c19")
        : shine(-r, 2 * r, "#656579", "#282337", "#0c0c18"),
      3,
    );
    line(
      "M" +
        -0.84 * r +
        " 0 A" +
        r * 0.84 +
        " " +
        r * 0.84 +
        " 0 0 1 0 " +
        -0.84 * r,
      "#ffffff80",
      2,
    );
    c.save();
    c.rotate(
      (distance / (r * scale)) * (p.mirror ? -1 : 1) * (p.flip ? -1 : 1),
    );
    for (let j = 0; j < 12; j++) {
      c.rotate(Math.PI / 6);
      circle(0, -r * 0.87, r * 0.056, steam ? "#ffca62" : "#889cb7", 0);
    }
    if (steam) {
      circle(0, 0, r * 0.83, red);
      circle(0, 0, r * 0.65, "#612533");
      for (let i = 0; i < 5; i++) {
        c.rotate(Math.PI / 5);
        line("M0 -" + r * 0.7 + "V" + r * 0.7, "#fa6233", 3.5);
      }
    } else if (!urethane) {
      circle(0, 0, r * 0.65, cream);
      circle(0, 0, r * 0.5, "#536072");
      for (let i = 0; i < 5; i++) {
        c.rotate(Math.PI * 0.4);
        circle(0, -r * 0.36, r * 0.092, "#e7fafc", 0);
      }
    } else {
      circle(0, 0, r * 0.66, "#dc3820", 1);
      for (let i = 0; i < 3; i++) {
        c.rotate((Math.PI * 2) / 3);
        line("M-3 -9L1 -10", cream, 2);
      }
    }
    c.restore();
    circle(0, 0, r * 0.36, steam ? gold(-7, 14) : steel(-6, 12));
    circle(-0.5, -0.5, r * 0.14, ink, 0);
    c.restore();
  }
  const age = frame?.age ?? 1000;
  const suspension = frame
    ? Math.sin(distance * 0.078) * 1.7 +
      frame.strength * Math.exp(-age * 0.063) * Math.cos(age * 0.29) * 9
    : 0;
  switch (p.kind) {
    case "skate": {
      for (const x of [48, 198]) {
        box(x - 21, 23, 42, 8, 3, steel(23, 8));
        box(x - 7, 29, 14, 15, 3, gold(29, 15));
      }
      c.save();
      c.translate(0, suspension);
      shape(
        "M2 6 Q5 -1 20 4 L43 11 H203 L226 4 Q241 -1 244 6 Q245 18 210 27 Q204 29 196 29 H50 Q42 29 36 27 Q1 18 2 6",
        enamel(3, 30),
      );
      line("M5 8 Q26 20 48 20 H198 Q220 20 241 8", "#ffe099", 3);
      shape(
        "M3 6 Q9 0 22 4 L47 10 H199 L224 4 Q237 0 243 6 Q214 17 198 17 H48 Q32 17 3 6",
        shine(2, 16, "#85758e", "#302c47", "#151322"),
        2,
      );
      for (const x of [38, 56, 190, 208]) circle(x, 13, 1.6, cream, 0);
      line("M78 24H106 M140 24H168", "#70f5ee", 3);
      shape("M121 10 H145 L128 20 H140 L103 36 L116 24 H104Z", "#ffd739", 2);
      line("M123 13H134L120 20", cream, 2);
      line("M7 14Q28 26 51 27H89M157 27H196Q220 26 239 14", cream, 2);
      for (const u of [65, 165]) {
        box(u, 10, 17, 9, 2, gold(10, 9), 1);
        circle(u + 8, 14, 2, ink, 0);
      }
      for (const x of [48, 198]) {
        box(x - 22, 29, 44, 9, 4, steel(29, 10), 2);
        circle(x - 17, 34, 3, red);
        circle(x + 17, 34, 3, red);
      }
      c.restore();
      for (const x of [48, 198]) wheel(x, 16.5, "skate");
      break;
    }
    case "car": {
      c.save();
      c.translate(0, suspension);
      shape(
        "M12 43 Q21 35 38 34 Q54 4 83 4 H104 Q127 4 148 37 L183 42 Q202 45 202 75 L190 84 H15 Q1 76 12 43Z",
        enamel(3, 87),
      );
      shape(
        "M48 36 Q61 10 85 11 H102 Q123 11 137 37Z",
        shine(11, 26, "#194465", "#5baac5", "#b4f6fc"),
      );
      line("M91 10L92 37", ink, 7);
      line("M91 10L92 37", color, 3);
      line("M71 29L81 17 M105 31L115 20", "#ffffffa8", 5);
      line("M25 43L138 44L179 49", "#fff9cf", 3);
      box(3, 67, 202, 13, 6, steel(67, 13));
      box(9, 47, 11, 15, 4, enamel(47, 15, "#ff8520"), 2);
      box(182, 49, 16, 16, 7, gold(49, 16), 2);
      for (const x of [46, 160]) {
        circle(x, 75, 30, enamel(45, 64), 3);
        c.save();
        c.translate(0, -suspension);
        wheel(x, 26);
        c.restore();
      }
      for (const u of [17, 27, 37, 47, 57, 67])
        for (const v of [45, 50]) box(u + (v % 2) * 5, v, 5, 5, 0, cream, 0);
      line("M119 41H138L142 50M72 76H133", ink, 2);
      box(122, 47, 13, 5, 2, steel(47, 5), 1);
      line("M181 49L189 47", cream, 3);
      circle(103, 61, 21, gold(40, 40));
      circle(103, 61, 17, cream);
      line("M96 52H110L100 71", ink, 5);
      c.restore();
      break;
    }
    case "train": {
      const whistleAge = ((frame?.clock ?? 0) - (pose?.call ?? -1000)) / 64;
      if (whistleAge >= 0 && whistleAge < 1) {
        c.save();
        c.globalAlpha *= Math.sin(Math.PI * whistleAge);
        c.translate(124, -18 * whistleAge);
        for (let j = 0; j < 2; j++) {
          c.translate(-22, -9);
          circle(0, 0, 6, "#ffed90");
          line("M5 0v-16l9 3", ink, 6);
          line("M5 0v-16l9 3", "#ffed90", 3);
        }
        c.restore();
      }
      if (on) {
        c.save();
        for (let j = 0; j < 5; j++) {
          const u =
            ((frame
              ? Math.abs(distance) * 0.004 + Math.abs(t) * 0.009
              : Math.abs(t) * 0.015) +
              j / 5) %
            1;
          c.globalAlpha = 0.67 * (1 - u);
          const x = 175 - (p.reverse ? -1 : 1) * u * 77,
            y = 5 - 84 * u;
          circle(x, y, 8 + 17 * u, "#d9eff6", 0);
          circle(x - 9, y - 4, 5 + 10 * u, "#fffdef", 0);
        }
        c.restore();
      }
      box(10, 12, 83, 94, 7, enamel(12, 94));
      box(3, 3, 98, 16, 7, enamel(3, 16, red));
      for (const x of [20, 55]) {
        box(x, 26, 28, 37, 10, gold(26, 37));
        box(x + 4, 30, 20, 29, 7, shine(30, 29, "#173552", "#76d4dd"), 2);
        line("M" + (x + 8) + " 47l9 -11", cream, 2);
      }
      box(20, 71, 62, 20, 4, gold(71, 20), 2);
      for (let i = 0; i < 5; i++) box(28 + i * 10, 75, 5, 12, 2, ink, 0);
      shape("M165 60 L156 14 H193 L184 60Z", steel(14, 46));
      box(150, 6, 49, 17, 5, gold(6, 17));
      box(109, 32, 31, 38, 14, gold(32, 38));
      box(90, 48, 123, 57, 12, enamel(48, 57));
      for (const x of [99, 144, 191]) box(x, 47, 10, 59, 4, gold(47, 59), 2);
      for (const u of [104, 149, 196])
        for (const v of [55, 94]) circle(u, v, 2.5, cream, 1);
      box(157, 60, 29, 26, 5, steel(60, 26), 2);
      circle(171, 73, 10, gold(63, 20), 1.5);
      line("M165 73H177M171 67V79", ink, 2.3);
      line("M110 61H138M110 87H138", cream, 3);
      box(161, 27, 27, 10, 2, gold(27, 10), 1.5);
      box(204, 57, 16, 36, 7, steel(57, 36));
      circle(210, 51, 11, gold(40, 22));
      circle(213, 48, 5, cream, 0);
      shape("M197 108H217L234 140H202Z", enamel(108, 32, red));
      line("M208 115L213 136 M215 115L224 136");
      box(3, 98, 218, 16, 5, enamel(98, 16, red));
      for (const x of [44, 109, 174]) wheel(x, 30, "steam");
      c.save();
      const angle =
        (distance / (30 * Math.min(sx, sy))) *
        (p.mirror ? -1 : 1) *
        (p.flip ? -1 : 1);
      c.translate(11 * Math.cos(angle), 11 * Math.sin(angle));
      box(38, 110, 142, 11, 5, steel(110, 11), 2);
      for (const x of [44, 109, 174]) circle(x, 115, 4, gold(111, 8));
      c.restore();
      break;
    }
    case "cart": {
      for (const x of [51, 177]) {
        box(x - 6, 111, 12, 25, 5, steel(111, 25));
        wheel(x, 16);
      }
      c.translate(51, 112);
      c.rotate(suspension * 0.008);
      c.translate(-51, -112);
      const frame = "M14 10H34L56 92L39 115H190";
      line(frame, ink, 13);
      line(frame, steel(10, 108), 8);
      shape("M38 23H211L190 94H55Z", color + "55", 4);
      const basket = "M38 23H211L190 94H55Z M45 48H203 M51 72H196";
      line(basket, ink, 9);
      line(basket, steel(20, 80), 5);
      for (let i = 1; i < 9; i++) {
        const rod = "M" + (38 + i * 19) + " 24L" + (55 + i * 15) + " 93";
        line(rod, ink, 6);
        line(rod, "#d0e5e9", 3);
      }
      box(2, 3, 38, 16, 7, enamel(3, 16, red));
      for (const u of [10, 18, 26]) box(u, 4, 3, 14, 1, "#861e35", 0);
      line("M40 26H207M55 91H190", gold(24, 70), 5);
      for (const u of [51, 177]) {
        box(u - 12, 109, 24, 10, 4, gold(109, 10), 2);
        circle(u, 114, 3, ink, 0);
      }
      box(94, 37, 62, 44, 9, gold(37, 44), 2);
      box(99, 41, 52, 35, 7, enamel(41, 35, red));
      shape(
        "M125 69 Q99 53 114 49 Q121 47 125 54 Q132 43 140 52 Q144 58 125 69",
        cream,
        0,
      );
      break;
    }
    case "keys": {
      box(4, 19, 276, 55, 6, enamel(19, 55));
      [
        "#ff4940",
        "#ff8e20",
        "#ffc72b",
        "#2bbc85",
        "#19bbd7",
        "#386deb",
        "#ac58ec",
      ].forEach((v, i) => {
        c.save();
        if (frame && i === note)
          c.translate(0, 9 * Math.cos(age * 0.47) * Math.exp(-age * 0.12));
        const x = 7 + i * 39,
          y = 2 + i * 3 + (i === note ? 4 : 0);
        box(
          x,
          y,
          35,
          88 - y * 2,
          6,
          i === note ? cream : enamel(y, 88 - y * 2, v),
        );
        line(
          "M" + (x + 5) + " " + (y + 9) + "v" + (62 - y * 2),
          "#ffffff77",
          3,
        );
        for (const h of [24, 64]) {
          circle(x + 17, h, 5, gold(h - 5, 10), 1.6);
          line("M" + (x + 15) + " " + (h + 2) + "l4 -4", ink, 1.6);
        }
        c.fillStyle = ink;
        c.font = "900 16px Nunito,sans-serif";
        c.textAlign = "center";
        c.fillText("CDEFGAB"[i], x + 17, 50);
        c.restore();
      });
      break;
    }
    default: {
      const bot = p.kind === "robot",
        bob = frame
          ? frame.level * Math.sin(frame.travel * 0.103)
          : on
            ? Math.sin(t * 0.16)
            : 0;
      const tick = frame?.clock ?? 0;
      const pushing = pose?.pushing ?? 0;
      const hello =
        bot && on ? Math.max(0, 1 - (tick - (pose?.wake ?? -1000)) / 92) : 0;
      const hopAge = tick - (pose?.call ?? -1000);
      const hop =
        !bot && hopAge >= 0 && hopAge < 50
          ? Math.sin((Math.PI * hopAge) / 50)
          : 0;
      const cx = d.w;
      c.translate(cx, 2 * d.h);
      for (const side of [-1, 1]) {
        const x = side * 25 + (bot ? side * bob * 7 : 0);
        box(x - 10, -39, 20, 30, 5, steel(-39, 30));
        box(
          x - 18,
          -20 + (bot ? Math.min(0, side * bob * 11) : side * bob * 2),
          36,
          17,
          7,
          enamel(-20, 17, red),
        );
      }
      if (frame) {
        c.translate(0, -6 * Math.abs(bob));
        c.rotate(bob * (bot ? 0.067 : 0.1));
      }
      if (!bot && frame) {
        c.translate(0, -6 * hop);
        c.rotate(bob * 0.06 + hop * 0.1);
      }
      if (bot) {
        const lean = (pose?.facing ?? 1) * (p.mirror ? -1 : 1);
        c.rotate(0.105 * lean * pushing);
        c.save();
        c.translate(0, -125);
        c.rotate(hello * 0.42 * Math.sin(tick * 0.26) + bob * 0.14);
        c.translate(0, 125);
        line("M0 -123V-142", ink, 7);
        circle(0, -143, 10, enamel(-153, 20, red));
        if (hello > 0 || pushing > 0.15)
          circle(0, -143, 6, pushing > 0.15 ? "#ffcd55" : "#baffee", 0);
        c.restore();
        box(-35, -76, 70, 50, 11, enamel(-76, 50));
        for (const s of [-1, 1]) {
          const wave = s === 1 ? Math.sin(hello * Math.PI) : 0;
          const x = (50 + wave * (11 + 5 * Math.sin(tick * 0.25))) * s,
            y = -38 + s * bob * 9 - wave * 49 - pushing * 24;
          line("M" + s * 34 + " -65L" + x + " " + y, ink, 16);
          line("M" + s * 34 + " -65L" + x + " " + y, "#91a5b0", 10);
          circle(x, y, 10, gold(y - 10, 20));
          box(s * 51 - 9, -116, 18, 28, 6, gold(-116, 28));
        }
        for (const s of [-1, 1]) {
          circle(33 * s, -64, 6, gold(-70, 12));
          for (let j = 0; j < 3; j++)
            box(23 * s - 4, -60 + 8 * j, 8, 4, 1, ink, 0);
        }
        circle(0, -50, 19, steel(-69, 38));
        circle(0, -50, 16, gold(-66, 32));
        line("M-5 -49L0 -56L5 -49L0 -43Z", ink, 3);
      } else {
        box(-34, -33, 68, 19, 5, gold(-33, 20), 2);
        for (let u = -24; u < 25; u += 8) box(u, -24, 4, 7, 1, ink, 0);
        line("M0 -88V-113", ink, 11);
        line("M0 -88V-113", "#ffbc1c", 6);
        for (const s of [-1, 1]) {
          c.save();
          c.translate(0, -115);
          c.scale(
            0.18 + 0.82 * Math.abs(Math.cos((frame?.travel ?? 0) * 0.053)),
            1,
          );
          c.translate(0, 115);
          circle(s * 14, -115, 14, gold(-129, 28));
          circle(s * 14, -115, 6, "#63432a");
          c.restore();
        }
      }
      c.translate(0, bot ? -103 : -61);
      const w = bot ? 48 : 60,
        h = bot ? 32 : 37;
      box(-w, -h, w * 2, h * 2, 16, enamel(-h, h * 2));
      for (const s of [-1, 1])
        for (const y of [-1, 1])
          circle((w - 9) * s, (h - 8) * y, 3, gold(-h, 2 * h), 1);
      box(
        -w + 6,
        -h + 7,
        2 * w - 12,
        2 * h - 14,
        13,
        bot ? steel(-h, 2 * h) : gold(-h, 2 * h),
        1,
      );
      box(
        -w + 8,
        -h + 9,
        w * 2 - 16,
        h * 2 - 18,
        12,
        shine(-h, h, "#526a7d", "#16162b"),
      );
      for (const s of [-1, 1]) {
        if (pushing > 0.4) {
          c.save();
          c.scale(s, 1);
          line("M14 -1L29 -9M14 -1H29", "#ffdd82", 4);
          c.restore();
          continue;
        }
        if (hop > 0.4 || hello > 0.55) {
          c.save();
          c.scale(s, 1);
          line("M12 -1Q21 -17 30 -1", bot ? "#83ffe5" : "#fff5ce", 5);
          c.restore();
          continue;
        }
        if (bot && Math.abs(t) % 192 > 180) {
          line("M" + (s * 21 - 7) + " -4h14", "#83ffe5", 4);
          continue;
        }
        const look =
          bot && on
            ? (pose?.facing ?? 1) * (p.mirror ? -1 : 1) * 2.8 +
              Math.sin(t * 0.05)
            : 0;
        circle(s * 21, -4, 9, on ? "#83ffe5" : cream, 0);
        circle(s * 21 + look, -5, 4, ink, 0);
        circle(s * 21 + look + 1, -7, 1.7, "white", 0);
        line("M" + s * 24 + " 9h5", "#ff8c72", 4);
      }
      line(
        bot ? "M-26 -17H-10M-4 -17H4" : "M-34 -21H-10M-4 -21H5",
        "#dbefff88",
        3,
      );
      if (!bot)
        for (const s of [-1, 1]) {
          circle(40 * s, 3, 6, red, 1);
          line("M" + (40 * s - 2) + " 1h3", cream, 1.5);
        }
      if (pushing > 0.4) line("M-10 12 Q0 3 10 12", cream, 3);
      else if (hop > 0.4 || hello > 0.55) shape("M-10 5H10Q0 24 -10 5", red, 2);
      else if (bot && on && bob > 0.6) circle(0, 9, 4, cream, 0);
      else line("M-9 6 Q0 17 9 6", cream, 3);
    }
  }
}
