import M from "matter-js";
import {
  drives,
  sendsPower,
  takesPower,
  type Part,
  type LinkType,
} from "./registry.ts";
import { offset, anchor } from "./sockets.ts";
import { bound } from "./builder.ts";

export function possible(p: Part, q: Part, type: LinkType) {
  if (p.kind === "pulley" && type === "rope")
    return !q.fixed || q.kind === "pulley";
  if (type === "chain" || type === "rope") return true;
  if (type === "wire")
    return sendsPower.includes(p.kind) && takesPower.includes(q.kind);
  if (type === "drive") return drives.includes(p.kind) && !q.fixed;
  return !p.fixed || !q.fixed;
}
// Preserve only internal endpoints when copying a subset or removing parts.
export function subset(ps: Part[], ids: number[], offset = 0) {
  const mapping = new Map(ids.map((id, i) => [id, i + offset]));
  return ids.map((i) => {
    const p = structuredClone(ps[i]);
    if (p.links)
      p.links = p.links
        .filter((l) => mapping.has(l.to))
        .map((l) => ({ ...l, to: mapping.get(l.to)! }));
    return p;
  });
}
export function translate(
  ps: Part[],
  dx: number,
  dy: number,
  board: { width: number; height: number },
) {
  for (const p of ps) {
    const q = { ...p, x: p.x + dx, y: p.y + dy };
    bound(q, board);
    dx = q.x - p.x;
    dy = q.y - p.y;
  }
  ps.forEach((p) => {
    p.x += dx;
    p.y += dy;
  });
}
export function mechanics(
  ps: Part[],
  bs: M.Body[],
  world: M.World,
  ropeMap = new Map<M.Constraint, import("./registry.ts").Link>(),
) {
  const pulleys: {
    a: M.Constraint;
    b: M.Constraint;
    total: number;
    bridge?: M.Constraint;
  }[] = [];
  const spans = new Map<number, M.Constraint>();
  const bridges: M.Constraint[] = [];
  const ropes: { joint: M.Constraint; length: number; winch?: number }[] = [];
  const drivesMap = new Map<number, [number, number][]>();
  function couple(i: number, j: number, ratio: number) {
    if (!drivesMap.has(j)) drivesMap.set(j, []);
    drivesMap.get(j)!.push([i, 1 / ratio]);
    if (!drivesMap.has(i)) drivesMap.set(i, []);
    drivesMap.get(i)!.push([j, ratio]);
  }
  ps.forEach((p, i) => {
    const loads =
      p.kind === "pulley"
        ? (p.links
            ?.filter((l) => l.type === "rope" && ps[l.to].kind !== "pulley")
            .slice(0, 2) ?? [])
        : [];
    const joints: M.Constraint[] = [];
    for (const link of p.links ?? []) {
      const { to: j, type } = link;
      if (
        (type === "rope" &&
          link.flex &&
          p.kind !== "winch" &&
          p.kind !== "pulley") ||
        type === "wire" ||
        type === "chain" ||
        !ps[j]
      )
        continue;
      if (type === "drive") {
        couple(i, j, 1);
        continue;
      }
      const left = anchor(p, link.from),
        right = anchor(ps[j], link.end);
      const dx = right.x - left.x,
        dy = right.y - left.y,
        hinge =
          type === "hinge" && link.from === undefined && link.end === undefined,
        coil = type === "coil";
      const length =
        type === "hinge"
          ? 0
          : ((type === "rope" || coil ? link.length : undefined) ??
            Math.hypot(dx, dy));
      const joint = M.Constraint.create({
        bodyA: bs[i],
        bodyB: bs[j],
        length,
        pointA: hinge ? { x: dx / 2, y: dy / 2 } : offset(p, link.from),
        pointB: hinge ? { x: -dx / 2, y: -dy / 2 } : offset(ps[j], link.end),
        stiffness: coil
          ? 0.016 *
            (link.tension ?? 1) *
            Math.max(
              0.18,
              Math.min(2, 2.5 * (bs[i].inverseMass + bs[j].inverseMass)),
            )
          : type === "rope"
            ? 0.95 * (link.tension ?? 1)
            : 0.95,
        damping: coil
          ? (link.damping ?? 0.035) * Math.sqrt(link.tension ?? 1)
          : 0.02,
      });
      M.Composite.add(world, joint);
      if (type === "rope") {
        ropeMap.set(joint, link);
        link.length ??= length;
      }
      if (p.kind === "pulley" && type === "rope") {
        if (ps[j].kind === "pulley") {
          bridges.push(joint);
          continue;
        }
        if (!spans.has(i)) spans.set(i, joint);
      }
      if (
        type === "rope" &&
        loads.length === 2 &&
        loads.some((l) => l.to === j)
      )
        joints.push(joint);
      else if (type === "rope")
        ropes.push({
          joint,
          length,
          winch: p.kind === "winch" ? i : undefined,
        });
    }
    if (joints.length === 2)
      pulleys.push({
        a: joints[0],
        b: joints[1],
        total: joints[0].length + joints[1].length,
      });
    if (["gear", "motor", "ratchet", "turbine", "waterwheel"].includes(p.kind))
      ps.forEach((q, j) => {
        if (
          j === i ||
          q.kind !== "gear" ||
          q.fixed ||
          (p.kind === "gear" && j < i)
        )
          return;
        if (Math.abs(Math.hypot(p.x - q.x, p.y - q.y) - (p.w + q.w) / 2) < 12)
          couple(i, j, -p.w / q.w);
      });
  });
  const paired = new Set(pulleys.flatMap((p) => [p.a, p.b]));
  for (const bridge of bridges) {
    const a = spans.get(bridge.bodyA!.plugin.index),
      b = spans.get(bridge.bodyB!.plugin.index);
    if (a && b && !paired.has(a) && !paired.has(b)) {
      pulleys.push({ a, b, bridge, total: a.length + b.length });
      paired.add(a);
      paired.add(b);
    }
  }
  const motorIds = new Set(
    ps.flatMap((p, i) =>
      p.kind === "motor" || p.kind === "rotor" || p.kind === "mixer" ? [i] : [],
    ),
  );
  for (const i of motorIds) if (!drivesMap.has(i)) drivesMap.set(i, []);
  const groups: { members: Map<number, number>; jam: boolean }[] = [];
  const seen = new Set<number>();
  for (const root of [...drivesMap.keys()].sort(
    (a, b) => ps[a].x - ps[b].x || ps[a].y - ps[b].y,
  )) {
    if (seen.has(root)) continue;
    const members = new Map([[root, 1]]);
    let jam = false;
    for (const [i, ratio] of members) {
      seen.add(i);
      for (const [j, f] of drivesMap.get(i) ?? []) {
        if (members.has(j)) {
          if (Math.abs(members.get(j)! - ratio * f) > 1e-6) jam = true;
        } else members.set(j, ratio * f);
      }
    }
    groups.push({ members, jam });
  }
  const walls = M.Composite.allBodies(world).filter((b) => b.isStatic);
  function blocked(b: M.Body, w: number) {
    if (b.circleRadius || !w || !b.plugin.axle) return false;
    const angle = b.angle;
    const obstacles = walls.filter(
      (o) => !o.isSensor && o.collisionFilter.mask,
    );
    const depth = () =>
      M.Query.collides(b, obstacles).reduce((sum, c) => sum + c.depth, 0);
    const before = depth();
    M.Body.setAngle(b, angle + w * 0.5);
    const after = depth();
    M.Body.setAngle(b, angle);
    return after > Math.max(0.025, before + 1e-5);
  }
  let phase = 0;
  return (
    on: boolean[],
    gravity = 1,
    volts?: number[],
    sources?: number[][],
  ) => {
    for (const { a, b, total, bridge } of pulleys) {
      if (bridge && !ropeMap.has(bridge)) continue;
      if (!ropeMap.has(a) || !ropeMap.has(b)) continue;
      const left = a.bodyB!,
        right = b.bodyB!;
      if (left.isStatic || right.isStatic) continue;
      const radial = (j: M.Constraint) => {
        const v = M.Vector,
          axis = v.normalise(
            v.sub(
              v.add(j.bodyB!.position, j.pointB),
              v.add(j.bodyA!.position, j.pointA),
            ),
          );
        return {
          rate: v.dot(axis, v.sub(j.bodyB!.velocity, j.bodyA!.velocity)),
          down: axis.y,
        };
      };
      const l = radial(a),
        r = radial(b);
      const wheelMass = bridge ? 1.5 : 0.75;
      const change = Math.max(
        -4,
        Math.min(
          4,
          ((left.mass * l.rate - right.mass * r.rate) * 0.5 +
            (left.mass * l.down - right.mass * r.down) * 0.06944 * gravity) /
            (left.mass + right.mass + wheelMass),
        ),
      );
      a.length = Math.max(1, Math.min(total - 1, a.length + change));
      b.length = total - a.length;
      ropeMap.get(a)!.length = a.length;
      ropeMap.get(b)!.length = b.length;
    }
    for (const rope of ropes) {
      const { joint, winch } = rope;
      if (paired.has(joint)) continue;
      if (winch !== undefined && on[winch]) {
        const p = ps[winch];
        rope.length = Math.max(
          1,
          Math.min(
            3200,
            rope.length + (p.reverse ? 1 : -1) * (p.strength ?? 1),
          ),
        );
        const link = ropeMap.get(joint);
        if (link) link.length = rope.length;
      }
      joint.length = rope.length;
    }
    ps.forEach((p, i) => {
      if (p.kind === "swing" && !bs[i].isStatic) {
        const goal = on[i]
          ? Math.sin(phase * 0.02 * (p.strength ?? 1)) * 0.65
          : 0;
        M.Body.setAngularVelocity(
          bs[i],
          Math.max(-0.12, Math.min(0.12, (goal - bs[i].angle) * 0.32)),
        );
      }
    });
    phase++;
    for (const { members, jam } of groups) {
      let inertia = 0,
        momentum = 0,
        limit = Infinity,
        locked = jam;
      for (const [i, f] of members) {
        const b = bs[i];
        if (b.isStatic) {
          locked = true;
          continue;
        }
        if (!b.collisionFilter.mask) continue;
        inertia += b.inertia * f * f;
        momentum += b.inertia * b.angularVelocity * f;
        limit = Math.min(limit, 0.3 / Math.abs(f));
      }
      if (!inertia) continue;
      const shared = momentum / inertia;
      let delta = 0;
      for (const [i, f] of members) {
        if (!motorIds.has(i) || !bs[i].collisionFilter.mask) continue;
        const p = ps[i];
        const supply =
          volts && sources?.[i]?.length
            ? Math.min(
                2,
                sources[i].reduce((v, j) => Math.max(v, volts[j]), 0) / 10,
              )
            : 1;
        const goal = on[i]
          ? ((p.reverse ? -1 : 1) * 0.045 * (p.strength ?? 1) * supply) / f
          : 0;
        const cap = Math.min(
          (0.008 * (p.accel ?? 1)) / Math.abs(f),
          (500 * (p.torque ?? 1) * Math.abs(f)) / inertia,
        );
        delta += Math.max(-cap, Math.min(cap, goal - shared));
      }
      const w = Math.max(-limit, Math.min(limit, shared + delta));
      for (const [i, f] of members) {
        if ((ps[i].kind === "ratchet" && w * f < 0) || blocked(bs[i], w * f))
          locked = true;
      }
      for (const [i, f] of members)
        if (!bs[i].isStatic && bs[i].collisionFilter.mask)
          M.Body.setAngularVelocity(bs[i], locked ? 0 : w * f);
    }
  };
}

export function rotateGroup(
  ps: Part[],
  ids: number[],
  p: Part,
  delta: number,
  board: { width: number; height: number },
) {
  const a = (delta * Math.PI) / 180,
    s = Math.sin(a),
    c = Math.cos(a);
  const group = ids.map((i) => ps[i]);
  const proposed = group.map((q) => {
    const dx = q.x - p.x,
      dy = q.y - p.y;
    return {
      ...q,
      x: p.x + c * dx - s * dy,
      y: p.y + s * dx + c * dy,
      a: (q.a + delta) % 360,
    };
  });
  translate(proposed, 0, 0, board);
  proposed.forEach((q, i) => Object.assign(group[i], q));
}
