import type { Part } from "./registry.ts";
type C = CanvasRenderingContext2D;
const surfaces: Record<string, string> = {
  steel: "spark",
  beam: "spark",
  rail: "spark",
  mesh: "spark",
  platform: "spark",
  barrel: "spark",
  counterweight: "spark",
  copper: "spark",
  plank: "wood",
  crate: "wood",
  wood: "wood",
  raft: "wood",
  cork: "wood",
  ramp: "wood",
  hay: "wood",
  stone: "dust",
  wall: "dust",
  brick: "dust",
  ice: "frost",
  glass: "frost",
  cube: "frost",
  rubber: "bounce",
  grip: "bounce",
  foam: "bounce",
  tennis: "bounce",
  bumper: "bounce",
};
type Point = { x: number; y: number };
type Hit = Point & {
  at: number;
  angle: number;
  power: number;
  material: string;
};
// Particles leave the impact point in world space, even after a ball rolls away.
export class Impacts {
  readonly hits: Hit[] = [];
  add(
    tick: number,
    point: Point,
    normal: Point,
    speed: number,
    a: Part,
    b: Part,
    preferB: boolean,
  ) {
    if (speed < 3) return;
    const second = !!surfaces[b.kind] && (preferB || !surfaces[a.kind]);
    const material = surfaces[second ? b.kind : a.kind];
    if (!material) return;
    const angle = Math.atan2(normal.y, normal.x) + (second ? 0 : Math.PI);
    if (this.hits.length >= 32) this.hits.shift();
    this.hits.push({
      at: tick,
      x: point.x,
      y: point.y,
      angle,
      material,
      power: Math.min(1, speed / 12),
    });
  }
  step(t: number) {
    while (this.hits.length && t - this.hits[0].at >= 56) this.hits.shift();
  }
  draw(c: C, t: number) {
    for (const h of this.hits) {
      const u = (t - h.at) / 56,
        travel = (1 - (1 - u) ** 2) * h.power;
      c.save();
      c.translate(h.x, h.y);
      c.rotate(h.angle);
      c.lineCap = "round";
      c.globalAlpha = (1 - u * u) ** 1.6 * Math.sqrt(h.power);
      if (h.material === "bounce") {
        for (const sign of [-1, 1]) {
          c.beginPath();
          c.moveTo(3, sign * (6 + 28 * travel));
          c.quadraticCurveTo(
            8 + 16 * travel,
            sign * (18 + 30 * travel),
            3,
            sign * (26 + 35 * travel),
          );
          c.lineWidth = 3.5 * (1 - u);
          c.strokeStyle = "#fff5aa";
          c.stroke();
        }
      } else {
        const spark = h.material === "spark",
          frost = h.material === "frost",
          wood = h.material === "wood";
        for (let i = 0; i < 10; i++) {
          const a = (i % 2 ? 1 : -1) * (0.36 + (i % 5) * 0.26);
          const d = (54 + ((i * 13) % 62)) * travel;
          const fall = u * u * 42;
          c.save();
          c.translate(
            d * Math.cos(a) + fall * Math.sin(h.angle),
            d * Math.sin(a) + fall * Math.cos(h.angle),
          );
          c.rotate(a);
          if (spark) {
            c.strokeStyle = i % 3 ? "#ffae35" : "#fff5b4";
            c.lineWidth = 3 * (1 - u);
            c.beginPath();
            c.moveTo(-Math.min(d, 16 * (1 - u)), 0);
            c.lineTo(0, 0);
            c.stroke();
            c.fillStyle = "#fffde5";
            c.beginPath();
            c.arc(0, 0, 2 * (1 - u), 0, 7);
            c.fill();
          } else if (i % 3 === 0 && !frost) {
            c.globalAlpha *= 0.46;
            c.fillStyle = wood ? "#ffdfa2" : "#e4d5be";
            c.beginPath();
            c.arc(0, 0, 3 + 8 * travel, 0, 7);
            c.fill();
          } else {
            c.rotate((i % 2 ? 1 : -1) * u * 7);
            c.fillStyle = frost ? "#a3efff" : wood ? "#d5823c" : "#afa39c";
            c.strokeStyle = frost ? "#fff" : "#ffdb95";
            c.lineWidth = 1.1;
            c.beginPath();
            c.moveTo(-4, -1);
            c.lineTo(wood ? 6 : 3, -2);
            c.lineTo(2, frost ? 4 : 2);
            c.closePath();
            c.fill();
            c.stroke();
          }
          c.restore();
        }
      }
      c.restore();
    }
  }
}
