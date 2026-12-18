type C = CanvasRenderingContext2D;
// Independent deterministic phases avoid rows of particles moving in lockstep.
const phase = (n: number) => {
  const a = Math.sin(n * 137.87 + 1.37) * 42759.83;
  return a - Math.floor(a);
};
const tau = Math.PI * 2;
function orb(c: C, x: number, y: number, r: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  c.fill();
}
function twinkle(c: C, r: number) {
  c.beginPath();
  c.moveTo(0, -r);
  c.quadraticCurveTo(0, 0, r * 0.7, 0);
  c.quadraticCurveTo(0, 0, 0, r);
  c.quadraticCurveTo(0, 0, -r * 0.7, 0);
  c.quadraticCurveTo(0, 0, 0, -r);
  c.fill();
}
// Every path is a function of the replay clock. Fade objects before wrapping.
export function atmosphere(
  c: C,
  scene: number,
  t: number,
  w: number,
  h: number,
) {
  c.save();
  c.beginPath();
  c.rect(0, 0, w, h);
  c.clip();
  const a = t / 120;
  const count = scene === 9 ? 12 : scene === 3 ? 42 : 24;
  for (let i = 0; i < count; i++) {
    const seed = i * 2.39996,
      u = (phase(i + 45) + a * (0.047 + 0.009 * (i % 5))) % 1;
    const x = w * ((i * 0.381966 + 0.03) % 1),
      y = h * phase(i + 98);
    const pulse = 0.5 + 0.5 * Math.sin(seed + a * (1 + (i % 3) * 0.25));
    const fade = Math.sin(u * Math.PI);
    c.save();
    c.globalAlpha = 0.54 * fade;
    c.fillStyle = "#ffec98";
    c.strokeStyle = "#befcff";
    c.lineWidth = 1.4;
    switch (scene) {
      case 1: // drifting leaves
        c.translate(x + 38 * Math.sin(seed + 6 * u), h * u);
        c.rotate(seed + 0.9 * Math.sin(u * 12));
        c.scale(0.45 + 0.55 * Math.abs(Math.cos(u * 10)), 1);
        c.fillStyle = i % 2 ? "#a6e981" : "#ffcd68";
        c.beginPath();
        c.moveTo(-7, 0);
        c.bezierCurveTo(-1, -7, 5, -4, 8, 0);
        c.bezierCurveTo(2, 6, -3, 5, -7, 0);
        c.fill();
        c.fillStyle = "#fff9bc";
        c.fillRect(-8, -0.5, 13, 1);
        break;
      case 2: // brass filings and turning clock dials
        c.translate(x, y);
        c.rotate(seed + a * (i % 2 ? 0.43 : -0.35));
        if (i % 3) twinkle(c, 2 + 3 * pulse);
        else {
          c.strokeStyle = "#ffce70";
          c.beginPath();
          c.arc(0, 0, 9, 0.3, 5.5);
          c.stroke();
          for (let j = 0; j < 12; j++) {
            c.rotate(tau / 12);
            c.fillRect(-0.8, 6, 1.6, j % 3 ? 2 : 5);
          }
        }
        break;
      case 3:
        c.translate(x, y);
        c.globalAlpha = 0.22 + 0.61 * pulse;
        c.fillStyle = i % 3 ? "#d4faff" : "#ffe1ac";
        twinkle(c, 1.6 + pulse * (i % 4 ? 3 : 7));
        break;
      case 4:
        c.translate(w * u, y + 12 * Math.sin(seed + a));
        c.rotate(seed + u * 8);
        c.fillStyle = ["#ff9f82", "#7ff4ef", "#ffc952"][i % 3];
        c.fillRect(-4, -4, 8, 8);
        c.fillStyle = "#fff7dc";
        c.fillRect(-3, -3, 6, 1.5);
        break;
      case 5:
        c.translate(x + 18 * Math.sin(seed + u * 7), h * (1 - u));
        c.rotate(seed + u * 4);
        c.beginPath();
        c.moveTo(-6, -4);
        c.lineTo(0, 0);
        c.lineTo(7, -3);
        c.stroke();
        orb(c, 0, 0, 3, "#9bffed");
        orb(c, -6, -4, 2.3, "#d3feff");
        orb(c, 7, -3, 2, "#ffca85");
        break;
      case 6: {
        const r = 3 + (i % 7);
        c.translate(x + 14 * Math.sin(seed + u * 9), h * (1 - u));
        orb(c, 0, 0, r, "#6ddfff38");
        c.stroke();
        orb(c, -r * 0.28, -r * 0.4, r * 0.22, "white");
        break;
      }
      case 7:
        c.translate(x + 22 * Math.sin(seed + u * 8), h * u);
        c.rotate(seed + u * 7);
        c.fillStyle = ["#ff8bc7", "#fff5ad", "#7af9f0"][i % 3];
        c.beginPath();
        c.roundRect(-2, -5, 4, 10, 2);
        c.fill();
        break;
      case 8:
        c.translate(
          x + 24 * Math.sin(a * 0.7 + seed),
          y + 19 * Math.cos(a + seed),
        );
        c.globalAlpha = 0.15 + 0.65 * pulse;
        orb(c, 0, 0, 8, "#e8ff6430");
        orb(c, 0, 0, 4, "#dcff7499");
        orb(c, 0, 0, 2, "#fffbc4");
        break;
      case 9:
        c.translate(w * u, y - 40 * u);
        c.globalAlpha = 0.12 * fade;
        for (let j = 0; j < 4; j++)
          orb(
            c,
            j * 12,
            Math.sin(seed + j) * 6,
            (8 + 6 * (j % 2)) * (0.7 + u),
            "#fff8dc",
          );
        break;
      default:
        c.translate(x + 17 * Math.sin(seed + u * 6), h * (1 - u));
        orb(c, 0, 0, 4, "#ffcb693f");
        orb(c, 0, 0, 1.7, "#ffdf99");
        if (i % 4 === 0) twinkle(c, 5);
    }
    c.restore();
  }
  c.restore();
}
