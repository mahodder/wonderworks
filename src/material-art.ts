import { palette } from "./palette.ts";
import { defs, type Part } from "./registry.ts";
type C = CanvasRenderingContext2D;

export function ballArt(c: C, p: Part) {
  const k = p.kind,
    color = p.color ?? defs[k].color;
  const {
    dot,
    box,
    stroke,
    shape,
    line,
    steel,
    ink,
    cream,
    recess,
    stops,
    shade,
    screw,
    shadow,
    clear,
    label,
  } = palette(c, color);
  c.scale(p.w / 80, p.h / 80);
  const sphere = stops(c.createRadialGradient(-14, -21, 0, 0, 0, 40), [
    cream,
    color,
    color,
    "#221c32",
  ]);
  shadow();
  dot(0, 0, 38.6, sphere, 2.8);
  clear();
  c.clip();
  if (k === "barrel") {
    dot(0, 0, 38, steel(-39, 78), 2);
    dot(0, 0, 32, shade(-32, 65, "#ffc975", color, "#703420"), 2);
    c.save();
    c.clip();
    for (let i = -30; i < 32; i += 13) {
      line(i, -33, i, 33, ink, 1.6);
      line(i + 1.5, -32, i + 1.5, 32, "#ffd08c", 1);
      c.save();
      c.translate(i, 0);
      stroke("M5 -30C13 -14 1 -5 6 4T5 30M9 6Q6 11 9 17", "#6e301c9a", 1.3);
      c.restore();
    }
    c.restore();
    screw(15, -9, 6);
    for (let j = 0; j < 8; j++) {
      c.rotate(Math.PI / 4);
      dot(0, 35, 1.6, cream, 0.7);
    }
    return;
  }
  if (k === "steel") {
    dot(
      0,
      0,
      39,
      shade(
        -39,
        78,
        "#39516e",
        color,
        "#faffff",
        "#334965",
        "#15243a",
        color,
        "#e2ffff",
      ),
    );
    shape("M-39 2Q-14 -13 39 -6L39 13Q10 -3 -39 8", "#18293fc9");
    stroke("M-25 20Q-11 37 12 31", "#edffffac", 2);
  } else if (k === "rubber") {
    c.save();
    c.rotate((p.a * Math.PI) / 180 - 0.46);
    shape(
      "M-42 -12Q0 7 42 -12V1Q0 21 -42 1",
      shade(-10, 22, "#ffba36", cream, "#ff973b"),
      1.3,
    );
    stroke("M-39 7Q0 25 39 7M-38 -16Q0 1 38 -16", cream, 1.5);
    c.restore();
  } else if (k === "wood") {
    for (let j = -3; j <= 3; j++) {
      c.save();
      c.translate(0, j * 10);
      c.scale(1, 1 - Math.abs(j) * 0.12);
      stroke("M-39 -3Q-17 8 3 0T40 -3M-38 0Q-15 12 4 3T39 1", "#71361c99", 1.4);
      stroke("M-35 -5Q-10 7 7 -3", "#ffe2959c", 1.5);
      c.restore();
    }
    shape("M-18 13Q-2 2 11 9Q-2 20 -18 13", "#7d381c");
    stroke("M-11 13L4 10", "#ffc370", 2);
  } else if (k === "bowl") {
    stroke("M-33 12Q-7 35 29 9M-31 16Q-8 38 24 16", "#add7ff66", 2);
    for (const [a, b] of [
      [-2, -5],
      [15, -12],
      [13, 7],
    ]) {
      dot(a, b, 6.7, "#aaa3df");
      dot(
        a,
        b - 0.8,
        6.3,
        shade(b - 7, 12, "#090821", "#171432", "#573d77"),
        1,
      );
    }
  } else if (k === "tennis" || k === "baseball") {
    const ball = k === "baseball";
    if (!ball)
      for (let i = 0; i < 180; i++) {
        const a = i * 2.4,
          r = 38 * Math.sqrt(i / 180),
          x = r * Math.cos(a),
          y = r * Math.sin(a);
        line(x, y, x + 1, y - 1, "#ffffa758", 1);
      }
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      const seam = "M26 -34Q1 0 26 34";
      stroke(seam, ball ? "#ad7c5a" : "#859114", ball ? 1.5 : 7);
      stroke(seam, ball ? "#c74030" : cream, ball ? 1 : 4.5);
      if (ball)
        for (let i = -5; i <= 5; i++) {
          const y = i * 5.4,
            x = 13.5 + 12.5 * (y / 34) ** 2;
          c.save();
          c.translate(x, y);
          c.rotate(-y * 0.02);
          stroke("M-3 -1L0 1L3 -1", "#ca3328", 1.8);
          c.restore();
        }
      c.restore();
    }
  } else if (k === "beach") {
    c.save();
    c.translate(-8, -6);
    for (const f of [color, cream, "#16b6de", cream, "#ffba23", cream]) {
      c.rotate(Math.PI / 3);
      shape("M0 0Q31 -13 55 0L28 48Q26 23 0 0", f, 0.8);
    }
    dot(0, 0, 6, cream, 1.4);
    dot(0, 0, 3, "#efb474");
    c.restore();
  } else if (k === "golf" || k === "cork") {
    const golf = k === "golf";
    for (let j = 0; j < 85; j++) {
      const r = Math.sqrt((j + 0.5) / 85),
        a = j * 2.4,
        u = 38 * Math.sin(r * 1.35) * Math.cos(a),
        v = 38 * Math.sin(r * 1.35) * Math.sin(a);
      if (golf) {
        const size = 3.1 - r * r * 1.7;
        dot(u, v + 0.8, size, "#fffbe1");
        dot(u, v, size, shade(v - size, size * 2, "#846e60", "#ece1c9"));
      } else {
        c.save();
        c.translate(u, v);
        c.rotate(a);
        box(
          -2,
          -1,
          2 + (j % 4),
          1 + (j % 3),
          0.7,
          j % 3 ? "#70311988" : "#ffde8899",
        );
        c.restore();
      }
    }
  } else if (k === "poolball") {
    dot(0, 0, 24, shade(-21, 49, cream, "#fffdf0", "#c5b7a8"), 1.5);
    label("8", 0, 2, 42, ink);
  } else if (k === "yarn") {
    for (let j = 0; j < 5; j++) {
      c.rotate(1.257);
      for (let i = 0; i < 5; i++) {
        c.save();
        c.translate(0, i * 5);
        const strand = "M-40 -12Q-8 -35 37 -16";
        stroke(strand, "#6c1b4d", 6);
        stroke(strand, color, 4.5);
        stroke(strand, "#ffe2bd9c", 1.4);
        c.restore();
      }
    }
  }
  const matte = ["cork", "wood", "golf", "yarn", "tennis", "baseball"].includes(
    k,
  );
  dot(
    0,
    0,
    39,
    stops(c.createRadialGradient(-9, -14, 0, 0, 0, 40), [
      "#ffefbc38",
      "#fff5bb00",
      "#28203608",
      "#21132675",
    ]),
  );
  if (!matte) {
    stroke("M-30 -12Q-25 -25 -12 -29", "#ffffffb0", 4);
    dot(-30, -5, 2.2, cream);
    stroke("M19 28Q26 24 31 15", "#ffffff78", 2);
  }
}

export function buildArt(
  c: C,
  p: Part,
  frame?: import("./part-animation.ts").PartFrame,
) {
  const k = p.kind,
    d = defs[k],
    color = p.color ?? d.color;
  const {
    dot,
    box,
    stroke,
    shape,
    line,
    steel,
    brass,
    ink,
    cream,
    recess,
    enamel,
    shade,
    screw,
    shadow,
    clear,
    label,
  } = palette(c, color);
  const x = d.w / 2,
    y = d.h / 2;
  c.scale(p.w / d.w, p.h / d.h);
  const metal = steel(-y, d.h),
    wood = shade(-y, d.h, "#ffdf87", color, color, "#763820");
  if (k === "curve") {
    const rail = "M-108 -29Q0 88 108 -29";
    stroke(rail, ink, 13);
    stroke(rail, wood, 10);
    stroke(rail, cream, 2.4);
    for (const i of [-0.95, -0.55, 0, 0.55, 0.95])
      screw(i * 108, 29.5 - 58.5 * i * i, 3.4);
    return;
  }
  if (k === "glass" || k === "cube" || k === "ice") {
    const ice = k !== "glass";
    box(
      -x + 1,
      -y + 1,
      2 * x - 2,
      2 * y - 2,
      ice ? 5 : 2,
      shade(
        -y,
        2 * y,
        "#f4ffff",
        color + "a0",
        ice ? "#157dcfa6" : "#b0eaff44",
        color,
      ),
      2,
    );
    c.clip();
    box(-x + 4, -y + 3, 2 * x - 8, 2 * y - 6, 2, "#efffff24");
    for (let i = -x + 7; i < x; i += 41) {
      line(i, y - 3, i + y, -y + 3, "#ffffffbb", 4);
      line(i + 6, y - 3, i + y + 6, -y + 3, cream, 1);
      if (ice) {
        dot(i + 22, 1, 2.2, "#fff9");
        dot(i + 26, -3, 1, "white");
        line(i + 14, -y, i + 22, -y + 5, "#fff9", 1);
      }
    }
    if (k === "cube")
      stroke(
        "M-23 11L-10 7L-7 -1L1 -4M-10 7L-2 13M7 24L15 18L15 9",
        "#fff9",
        1.7,
      );
    return;
  }
  shadow();
  box(1 - x, 1 - y, d.w - 2, d.h - 2, Math.min(5, y / 3), enamel(-y, d.h), 2);
  clear();
  if (k === "stone" || k === "brick") {
    const brick = k === "brick";
    shape(
      brick
        ? "M-40 -14L36 -14L40 -8L38 12L-32 14L-40 9Z"
        : "M-36 -14L-27 -22H24L35 -12V14L23 21H-26L-35 12Z",
      shade(
        -y,
        2 * y,
        brick ? "#ffac68" : "#d6d5ca",
        color,
        color,
        brick ? "#903221" : "#5a5564",
      ),
      1.3,
    );
    for (let j = 0; j < 36; j++) {
      const u = ((j * 31.813) % (d.w - 18)) - x + 9,
        v = ((j * j * 7.36) % (d.h - 16)) - y + 8;
      line(
        u,
        v,
        u + 1 + (j % 3),
        v + (brick ? 0 : 1),
        j % 3 ? "#3615264a" : "#fff4bc8c",
        0.8 + (j % 2) * 0.6,
      );
    }
    stroke(
      brick ? "M-38 -13L30 -13M-39 -10V5" : "M-34 -14L-27 -20H16",
      "#ffe5b499",
      2,
    );
    if (!brick)
      stroke(
        "M-4 -22L1 -12L-5 -4L-3 0M1 -12L10 -9M35 7L27 10L23 18",
        "#4a4151",
        1.8,
      );
  } else if (k === "crate" || k === "hay") {
    const bale = k === "hay";
    for (let i = -y + 4; i < y - 2; i += bale ? 4 : 12) {
      line(3 - x, i, x - 3, i, "#6a321d9a", 1.4);
      line(4 - x, i + 2, x - 4, i + 2, "#ffdd8599", 1);
      if (bale)
        for (let j = -38; j < 38; j += 13)
          line(j, i + 1, j + 7, i + (j % 4), "#fdeb95", 1.1);
    }
    for (const s of [-1, 1]) {
      const a = s * (x - (bale ? 15 : 6));
      box(a - 4, 1 - y, 8, d.h - 2, 2, bale ? brass(-y, d.h) : wood, 1.6);
      if (bale)
        for (let i = -26; i < 30; i += 6)
          line(a - 3, i, a + 3, i - 3, "#7f4825", 1.1);
    }
    if (!bale) {
      stroke("M-25 -25L25 25", ink, 12);
      stroke("M-25 -25L25 25", wood, 9);
      stroke("M-22 -23L23 22", "#ffe191", 1.6);
      for (const a of [-25, 25]) for (const b of [-25, 25]) screw(a, b, 3);
    }
  } else if (k === "domino") {
    line(-6, 0, 6, 0, ink, 2);
    for (const [u, v] of [
      [0, -18],
      [-2.2, 9],
      [2.2, 27],
    ]) {
      dot(u, v, 3, ink);
      dot(u, v + 0.7, 2.3, cream);
    }
  } else if (k === "counterweight") {
    box(-7, -40, 14, 15, 5, brass(-40, 15), 2);
    dot(0, -34, 3, ink);
    box(-24, -24, 48, 53, 6, recess, 1.6);
    label("kg", 0, 0, 23);
    for (const i of [-18, 18]) line(-16, i, 16, i, brass(-22, 44), 2);
  } else if (k === "foam" || k === "grip" || k === "mesh") {
    box(3 - x, 4 - y, d.w - 6, d.h - 8, 3, recess, 1);
    for (let i = 8 - x; i < x - 6; i += k === "foam" ? 15 : 10) {
      c.save();
      c.translate(i, 0);
      if (frame?.contact && frame.age < 40) {
        const dx = Math.abs(
          i - ((frame.contact.x * d.w) / p.w) * (p.mirror ? -1 : 1),
        );
        const u = frame.age - dx * 0.18;
        if (u >= 0) {
          const amount =
            frame.strength *
            Math.cos(u * 0.47) *
            Math.exp(-u * 0.1 - dx * 0.026);
          if (k === "grip") c.transform(1, 0, amount * 0.62, 1, 0, 0);
          else {
            c.translate(0, 3 * amount);
            c.scale(1, 1 - amount * 0.32);
          }
        }
      }
      if (k === "foam") {
        box(-5, -10, 10, 20, 5, enamel(-10, 21), 1);
        dot(-1, -5, 1.7, cream);
      } else if (k === "mesh") {
        stroke("M-4 -7L4 7M4 -7L-4 7", metal, 2.4);
      } else stroke("M-3 -5L1 0L-3 5", "#a5b5c2", 3);
      c.restore();
    }
  } else if (k === "wall") {
    for (let i = -77; i < 70; i += 26) {
      box(-10, i, 20, 24, 2, metal, 1);
      box(-8, i + 2, 16, 20, 2, color, 1);
      screw(0, i + 12, 3.5);
    }
  } else {
    if (k === "rail" || k === "platform") {
      box(3 - x, 4 - y, d.w - 6, d.h - 8, 2, recess);
      for (let u = 12 - x; u < x - 12; u += 16)
        line(u, y - 4, u + (k === "rail" ? 0 : 12), 4 - y, metal, 4);
      for (const s of [-1, 1])
        box(
          2 - x,
          s * (y - 3) - 2,
          d.w - 4,
          4,
          1,
          steel(s * (y - 3) - 2, 5),
          1,
        );
    } else {
      box(2 - x, 1 - y, d.w - 4, d.h - 2, 3, wood, 1);
      stroke(
        "M-78 -4Q-40 -8 -20 -3T32 -4T77 -3M-80 4Q-36 0 -12 5T78 4",
        "#7c371f99",
        1.4,
      );
      if (k === "raft")
        for (const a of [-55, 55])
          for (let i = -1; i <= 1; i++)
            box(a + i * 4 - 2, -12, 4, 24, 2, brass(-12, 24), 0.9);
    }
    for (const a of [8 - x, x - 8]) {
      box(a - 6, 1 - y, 12, d.h - 2, 2, brass(-y, d.h), 1.5);
      screw(a, 0, 3.6);
    }
  }
}
