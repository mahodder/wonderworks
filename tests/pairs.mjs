// Separate, slower smoke sweep. Every unordered pair including a kind with itself.
import { Run } from "../src/physics.ts";
import { part, defs } from "../src/registry.ts";
import assert from "node:assert/strict";
const kinds = Object.keys(defs);
let count = 0,
  fastest = 0,
  example = "";
for (const [i, a] of kinds.entries())
  for (const b of kinds.slice(i)) {
    const x = part(a, 500, 220),
      y = part(b, 500, 220 + (defs[a].h + defs[b].h) / 2 + 15);
    if (x.fixed && !y.fixed) {
      x.y = y.y;
      y.y = 220;
    }
    const r = new Run([x, y]);
    count++;
    for (let t = 0; t < 120; t++) {
      r.step();
      for (const body of r.bodies) {
        const { x, y } = body.position;
        assert(
          Number.isFinite(
            body.speed + x + y + body.angle + body.angularVelocity,
          ),
          a + " + " + b + " tick " + t,
        );
        assert(
          x >= 0 && y >= 0 && x <= 1000 && y <= 600,
          a + " + " + b + " escaped at " + t,
        );
        if (body.speed > fastest) {
          fastest = body.speed;
          example = a + " + " + b;
        }
      }
    }
  }
console.log(count, "pairs at 120 ticks each, maximum speed", fastest, example);
assert(fastest < 60, "Unexpected launch in " + example);
