import { fluidLink } from "./water-links.ts";
import { Drum } from "./winch.ts";
import type { Motors, StopCause } from "./motor.ts";
import { driveGroups } from "./drives.ts";
import M from "matter-js";
import type { Part } from "./registry.ts";
import { offset, anchor } from "./sockets.ts";
export function mechanics(
  ps: Part[],
  bs: M.Body[],
  world: M.World,
  motors: Motors,
  drums: Map<number, Drum>,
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

  ps.forEach((p, i) => {
    if (p.kind === "winch") drums.set(i, new Drum(p));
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
        fluidLink(type) ||
        type === "wire" ||
        type === "chain" ||
        !ps[j]
      )
        continue;
      if (type === "drive") continue;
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
      // Keep the original spring length on the run copy for the strain cue.
      if (coil && length >= 1) link.length ??= length;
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
      else if (type === "rope") drums.get(i)?.lines.push({ joint, link });
    }
    if (joints.length === 2)
      pulleys.push({
        a: joints[0],
        b: joints[1],
        total: joints[0].length + joints[1].length,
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
  const { groups, motorIds } = driveGroups(ps);
  const standalone = new Map(drums);
  const trains = groups.map((group) => {
    const reels = [];
    for (const [i, f] of group.members) {
      const state = motors.states.get(i);
      if (state) state.train = group.members;
      if (
        motorIds.has(i) ||
        ["airmotor", "watermotor", "windmill", "waterwheel"].includes(
          ps[i].kind,
        )
      )
        motors.drives.set(i, group.members);
      const drum = drums.get(i);
      if (drum) {
        standalone.delete(i);
        reels.push({ i, f, drum });
      }
    }
    return { ...group, reels };
  });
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
    for (const [i, drum] of standalone) {
      drum.status = "";
      if (on[i]) {
        const turn = drum.allowed(
          ((ps[i].strength ?? 1) *
            (volts && sources?.[i]?.length ? Math.min(2, volts[i] / 10) : 1)) /
            20,
          ropeMap,
        );
        drum.move(turn, ropeMap);
      }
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
    motors.held.clear();
    for (const { members, jam, reels } of trains) {
      let inertia = 0,
        momentum = 0,
        limit = Infinity;
      let cause: StopCause | undefined = jam ? "Jammed" : undefined;
      let hold = false;
      for (const [i, f] of members) {
        const b = bs[i];
        if (drums.has(i)) {
          limit = Math.min(limit, 0.3 / Math.abs(f));
          continue;
        }
        if (b.isStatic) {
          cause ??= "Fixed";
          continue;
        }
        if (!b.collisionFilter.mask) continue;
        if (ps[i].kind === "motor" && !on[i] && ps[i].stopMode === "lock") {
          hold = true;
          cause ??= "Locked";
        }
        inertia += b.inertia * f * f;
        momentum += b.inertia * b.angularVelocity * f;
        limit = Math.min(limit, 0.3 / Math.abs(f));
      }
      const shared = inertia ? momentum / inertia : 0;
      let torque = 0,
        delta = 0,
        braking = 0;
      for (const [i, f] of members) {
        if (!motorIds.has(i) || !bs[i].collisionFilter.mask) continue;
        const p = ps[i];
        if (
          !on[i] &&
          p.kind === "motor" &&
          (p.stopMode === "coast" || p.stopMode === "lock")
        )
          continue;
        const supply =
          volts && sources?.[i]?.length ? Math.min(2, volts[i] / 10) : 1;
        const goal = on[i]
          ? ((p.reverse ? -1 : 1) * 0.045 * (p.strength ?? 1) * supply) / f
          : 0;
        if (on[i])
          torque +=
            Math.sign(goal) * 240 * (p.torque ?? 1) * Math.abs(f) * supply;
        const cap = Math.min(
          (0.008 * (p.accel ?? 1)) / Math.abs(f),
          (500 * (p.torque ?? 1) * Math.abs(f)) / (inertia || Infinity),
        );
        const state = motors.states.get(i);
        if (state)
          state.threshold = Math.max(
            1e-9,
            Math.min(0.00025, Math.abs(goal * f) * 0.05, cap * Math.abs(f)),
          );
        if (!on[i] && state) {
          braking += cap;
          if (Math.abs(shared * f) > 0.0001) state.flash = 48;
        } else delta += Math.max(-cap, Math.min(cap, goal - shared));
      }
      let demand = 0;
      for (const { i, f, drum } of reels) {
        drum.status = "";
        if (!on[i]) {
          cause ??= "Held";
          drum.status = "Held";
          continue;
        }
        const load = drum.load(ropeMap, gravity);
        if (Number.isFinite(load)) demand += load * f * drum.sign;
        else if ((shared + delta) * f * drum.sign > 0) cause ??= "Blocked";
      }
      // Load torque and motor capacity are both reflected to the group's root.
      // A released shaft can be back-driven by a hanging load.
      if (demand && !cause) {
        if (torque * demand > 0 && Math.abs(torque) < Math.abs(demand)) {
          cause = "Overload";
          for (const { drum } of reels) drum.status = "Overload";
        } else if (!torque && !braking && inertia) {
          const unwind = Math.sign(demand);
          const room = Math.max(0, 0.09 + shared * unwind);
          delta -= unwind * Math.min(room, 0.003, Math.abs(demand) / inertia);
        }
      }
      const driven = shared + delta;
      let w =
        Math.sign(driven) *
        Math.min(limit, Math.max(0, Math.abs(driven) - braking));
      if (!cause)
        for (const { f, drum } of reels) {
          const turn = drum.allowed((w * f) / 2, ropeMap);
          w = (turn * 2) / f;
          if (drum.status) cause = drum.status;
        }
      for (const [i, f] of members) {
        if (ps[i].kind === "ratchet" && w * f < 0) cause ??= "Ratchet";
        else if (blocked(bs[i], w * f)) cause ??= "Blocked";
      }
      if (!cause)
        for (const { f, drum } of reels) drum.move((w * f) / 2, ropeMap);
      for (const [i, f] of members) {
        if (drums.has(i)) continue;
        const state = motors.states.get(i);
        if (state) state.cause = cause;
        if (!bs[i].isStatic && bs[i].collisionFilter.mask) {
          if (hold) motors.held.set(bs[i], bs[i].angle);
          M.Body.setAngularVelocity(bs[i], cause ? 0 : w * f);
        }
      }
    }
  };
}
