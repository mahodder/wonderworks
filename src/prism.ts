import M from "matter-js";
import { rad, type Part } from "./registry.ts";

// Thin-prism approximation in game units. A single band has one wavelength.
const deviation = [0.065, 0.18, 0.295];
export const white = 3;
function base(p: Part) {
  const a = rad(p.a),
    side = p.flip ? -1 : 1;
  return { x: -Math.sin(a) * side, y: Math.cos(a) * side };
}
export function refract(p: Part, dir: M.Vector, band: number) {
  const turn = Math.sign(M.Vector.cross(dir, base(p)));
  return M.Vector.rotate(dir, turn * deviation[band] * (p.strength ?? 1));
}
export function opposed(a: Part, b: Part) {
  return (
    b.kind === "prism" &&
    (a.strength ?? 1) === (b.strength ?? 1) &&
    M.Vector.dot(base(a), base(b)) < -0.99999
  );
}
