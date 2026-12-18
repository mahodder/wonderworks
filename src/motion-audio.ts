import type { Run } from "./physics.ts";
import { rolling } from "./registry.ts";
import { material } from "./timbres.ts";

// Keep the loudest moving source per family. A hundred balls cost one roll loop.
export function motionLayers(r: Run) {
  const sounds = new Map<string, { level: number; pitch: number; x: number }>();
  function add(key: string, level: number, pitch: number, x: number) {
    if (level > (sounds.get(key)?.level ?? 0.001))
      sounds.set(key, {
        level,
        pitch: Math.min(2.1, Math.max(0.44, pitch)),
        x,
      });
  }
  for (const [body, contacts] of r.contacts) {
    const i = body.plugin.index,
      k = r.parts[i]?.kind;
    if (!k || body.isStatic || r.gone.has(i)) continue;
    for (const { other, normal } of contacts) {
      const speed = Math.abs(
        (body.velocity.x - other.velocity.x) * normal.y -
          (body.velocity.y - other.velocity.y) * normal.x,
      );
      if (speed < 0.36) continue;
      const surface = material(r.parts[other.plugin.index]?.kind);
      const tone =
        surface === "metal"
          ? 1.26
          : surface === "bounce"
            ? 0.72
            : surface === "wood"
              ? 0.92
              : 1;
      const level =
        Math.min(0.077, (speed - 0.35) * 0.013) *
        (surface === "bounce" ? 0.6 : 1);
      const pitch = (0.61 + speed * 0.097) * tone,
        x = body.position.x;
      if (rolling.has(k)) add(k + "Loop", level, pitch, x);
      else if (body.circleRadius) {
        if (k !== "gear" && k !== "motor")
          add(k === "marble" ? "marbleLoop" : "roll", level, pitch, x);
      } else if (other.isStatic) add("scrape", level * 0.62, pitch, x);
    }
  }
  r.parts.forEach((p, i) => {
    if (r.gone.has(i)) return;
    const k = p.kind,
      x = r.bodies[i].position.x,
      on = r.circuit.active[i];
    if (k === "motor" || k === "gear" || k === "generator") {
      if (k === "motor" && r.motors.states.get(i)?.warning) {
        add("motorLoop", 0.039, 0.48, x);
        return;
      }
      const speed = Math.abs(r.bodies[i].angularVelocity) * 75;
      add(
        "motorLoop",
        Math.min(0.062, (speed - 0.5) * 0.009),
        0.65 + speed * 0.09,
        x,
      );
    } else if (k === "fan" || k === "belt") {
      const level = r.animation.get(i)?.level ?? 0;
      add(
        k + "Loop",
        level * 0.059,
        (0.5 + level * 0.5) * Math.sqrt(p.strength ?? 1),
        x,
      );
    } else if (k === "laser" && on) add("laserLoop", 0.029, 1, x);
    else if (k === "blackhole" && on)
      add("blackholeLoop", 0.087, 0.82 + 0.17 * (p.strength ?? 1), x);
    else if (k === "rocket" && r.actions.visual.get(i))
      add("rocketLoop", 0.116, 1, x);
    else if (k === "dynamite" && r.actions.start.has(i))
      add("fuseLoop", 0.08, 1, x);
  });
  return sounds;
}
