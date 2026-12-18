import M from "matter-js";

// Only adjacent beads have two dynamic, centre-mounted ends for their entire
// lifetime. Keep sockets, endpoints and every other constraint on Matter's path.
export const beadJoint = Symbol("bead joint");
type Joint = M.Constraint & { [beadJoint]?: boolean };
type Bead = M.Body & { positionPrev: M.Vector; constraintImpulse: M.Vector };
type Solve = (joint: Joint, scale: number) => void;

// Isolate private Matter 0.20 fields here. Fail back to the stock solver on
// upgrades or if another plugin has replaced it.
const api = M.Constraint as typeof M.Constraint & { solve: Solve };
const stock = api.solve;
const supported =
  (M as typeof M & { version?: string }).version === "0.20.0" &&
  typeof stock === "function";

export function withBeadSolver(update: () => void) {
  if (!supported || api.solve !== stock) return update();
  // Matter has no per-engine constraint hook. Limit dispatch to this synchronous
  // step, including its adaptive substeps, and restore it even on callback errors.
  api.solve = solve;
  try {
    update();
  } finally {
    api.solve = stock;
  }
}

function solve(j: Joint, scale: number) {
  if (!j[beadJoint]) return stock(j, scale);
  const a = j.bodyA as Bead,
    b = j.bodyB as Bead;
  // Zero lever arms mean no torque. Preserve Matter's operation order for
  // distance correction, damping and warm-start impulses without temp vectors.
  const x = a.position.x - b.position.x,
    y = a.position.y - b.position.y;
  const length = Math.max(1e-6, Math.sqrt(x * x + y * y));
  const stiffness =
    j.stiffness >= 1 ? j.stiffness * scale : j.stiffness * scale * scale;
  const correction = ((length - j.length) / length) * stiffness;
  const fx = x * correction,
    fy = y * correction;
  const nx = x / length,
    ny = y / length;
  const vx =
    b.position.x - b.positionPrev.x - (a.position.x - a.positionPrev.x);
  const vy =
    b.position.y - b.positionPrev.y - (a.position.y - a.positionPrev.y);
  const speed = nx * vx + ny * vy;
  const damping = j.damping * scale;
  const dx = damping * nx * speed,
    dy = damping * ny * speed;
  const total = a.inverseMass + b.inverseMass;
  const sa = a.inverseMass / total,
    sb = b.inverseMass / total;
  a.constraintImpulse.x -= fx * sa;
  a.constraintImpulse.y -= fy * sa;
  a.position.x -= fx * sa;
  a.position.y -= fy * sa;
  a.positionPrev.x -= dx * sa;
  a.positionPrev.y -= dy * sa;
  b.constraintImpulse.x += fx * sb;
  b.constraintImpulse.y += fy * sb;
  b.position.x += fx * sb;
  b.position.y += fy * sb;
  b.positionPrev.x += dx * sb;
  b.positionPrev.y += dy * sb;
}
