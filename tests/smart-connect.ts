import test from "node:test";
import assert from "node:assert/strict";
import { part as p } from "../src/registry.ts";
import {
  targets,
  pairOptions,
  partLabel,
  linksAt,
  flipRope,
  reverseRope,
  blocked,
} from "../src/graph.ts";
import { Run } from "../src/physics.ts";
test("A receiving bulb sees its incoming wire and never appears as a duplicate target", () => {
  const ps = [p("battery", 100, 100), p("lamp", 300, 100), p("lamp", 300, 300)];
  ps[0].links = [{ type: "wire", to: 1 }];
  assert.notEqual(partLabel(ps, 1), partLabel(ps, 2));
  assert.equal(linksAt(ps, 1)[0].source, 0);
  assert(!targets(ps, ps[0], "wire")(ps[1]));
  ps[2].locked = true;
  assert(targets(ps, ps[0], "wire")(ps[2]));
  assert(!pairOptions(ps, [0, 2]).length);
  assert(
    pairOptions(ps, [2, 0], true).some(
      (o) => o.source === 0 && o.type === "wire",
    ),
  );
  assert(!targets(ps, ps[2], "rope")(ps[0]));
});
test("A legacy tether is repaired explicitly with its physical sockets intact", () => {
  const ps = [p("motor", 180, 100), p("winch", 520, 100), p("crate", 520, 400)];
  ps[0].links = [{ type: "drive", to: 1, belt: "open" }];
  ps[2].links = [{ type: "rope", to: 1, from: 0.5, end: 0, tension: 0.9 }];
  assert(!targets(ps, ps[1], "rope")(ps[2]));
  assert(reverseRope(ps, 2, ps[2].links[0]));
  assert.equal(new Run(ps).drums.get(1)!.lines.length, 0);
  flipRope(ps, 2, 0);
  assert.deepEqual(ps[1].links, [
    { type: "rope", to: 2, from: 0, end: 0.5, tension: 0.9 },
  ]);
  assert.equal(new Run(ps).drums.get(1)!.lines.length, 1);
});
test("Occupied inlet identifies its source", () => {
  const ps = [p("pump", 40, 50), p("pump", 150, 50), p("tank", 450, 380)];
  ps[0].links = [{ type: "tube", to: 2 }];
  assert.match(blocked(ps, ps[1], ps[2], "hose"), /Water pump 1/);
});
import { moveLink, replacements } from "../src/graph.ts";
import { edges, lineHits, paths } from "../src/link-path.ts";
import { traceLinks, traceAdvice } from "../src/trace.ts";
import { waterPath, validWaterLinks } from "../src/water-links.ts";
test("Moving either endpoint preserves link fields, rejects duplicate destinations and leaves locks alone", () => {
  const ps = ["crate", "plank", "crate", "crate"].map((k, i) =>
    p(k, 100 + i * 150, 150),
  );
  const link = {
    type: "coil" as const,
    to: 1,
    damping: 0.23,
    tension: 0.7,
    length: 183,
    from: 0.5,
    end: -0.5,
  };
  ps[0].links = [link];
  ps[2].locked = true;
  assert.deepEqual(replacements(ps, 0, 0, true), [3]);
  const frozen = structuredClone(ps);
  assert(!moveLink(ps, 0, 0, true, 2));
  assert.deepEqual(ps, frozen);
  assert(moveLink(ps, 0, 0, true, 3));
  assert(moveLink(ps, 3, 0, false, 0));
  assert.deepEqual(ps[3].links, [{ ...frozen[0].links![0], to: 0 }]);
  ps[0].links = [{ type: "coil", to: 1 }];
  assert(!targets(ps, ps[1], "coil")(ps[0]));
});
test("Hose replacement reserves a single inlet and cannot create a cycle", () => {
  const ps = ["pump", "tap", "tap", "tank", "pump"].map((k, i) =>
    p(k, 90 + i * 160, 200),
  );
  ps[0].links = [{ type: "hose", to: 1 }];
  ps[1].links = [{ type: "tube", to: 2 }];
  assert.deepEqual(replacements(ps, 0, 0, true), [3, 4]);
  assert(!moveLink(ps, 0, 0, true, 2));
  assert(moveLink(ps, 0, 0, false, 3));
  assert(validWaterLinks(ps));
  const pt = waterPath(ps[0], ps[3], ps[0].links[0]).point(0.5);
  assert(lineHits(ps, pt.x, pt.y, 1).some((e) => e.source === 0));
});
test("Belt hit areas follow both runs, wires follow their curve and rope follows slack", () => {
  const ps = [p("motor", 150, 150), p("wheel", 750, 150)];
  ps[0].links = [
    { type: "drive", to: 1, belt: "open" },
    { type: "wire", to: 1 },
    { type: "rope", to: 1, length: 730 },
  ];
  for (const e of edges(ps))
    for (const path of paths(ps, e)) {
      const pt =
        path.length === 2
          ? { x: 450, y: (path[0].y + path[1].y) / 2 }
          : path[Math.floor(path.length / 2)];
      assert(lineHits(ps, pt.x, pt.y, 1).some((a) => a.link === e.link));
    }
});
test("Trace follows a control path without including siblings or mutating the design", () => {
  const ps = ["battery", "switch", "lamp", "lamp"].map((k, i) =>
    p(k, 100 + i * 180, 200),
  );
  ps[0].links = [
    { type: "wire", to: 1 },
    { type: "wire", to: 3 },
  ];
  ps[1].links = [{ type: "wire", to: 2 }];
  const before = structuredClone(ps),
    r = new Run(ps);
  for (let i = 0; i < 50; i++) r.step();
  assert.deepEqual(
    traceLinks(r.parts, 2).map((e) => e.source),
    [1, 0],
  );
  assert(traceAdvice(r, 2, traceLinks(r.parts, 2)).length);
  assert.deepEqual(ps, before);
  ps[2].links = [{ type: "wire", to: 0 }];
  assert.equal(traceLinks(ps, 0).length, 4);
});
