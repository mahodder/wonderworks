import { drives, type Part, type Link } from "./registry.ts";

export function meshPair(p: Part, q: Part) {
  return (
    !p.fixed &&
    !q.fixed &&
    ((p.kind === "gear" && rims.has(q.kind)) ||
      (q.kind === "gear" && rims.has(p.kind)))
  );
}
const rims = new Set([
  "gear",
  "motor",
  "ratchet",
  "turbine",
  "waterwheel",
  "airmotor",
  "watermotor",
]);
export function beltRatio(p: Part, q: Part, mode: Link["belt"]) {
  return mode ? ((mode === "crossed" ? -1 : 1) * p.w) / q.w : 1;
}

// Signed angular speeds relative to the first axle in each component.
export function driveGroups(ps: Part[]) {
  const drivesMap = new Map<number, [number, number][]>();
  function couple(i: number, j: number, ratio: number) {
    if (!drivesMap.has(j)) drivesMap.set(j, []);
    drivesMap.get(j)!.push([i, 1 / ratio]);
    if (!drivesMap.has(i)) drivesMap.set(i, []);
    drivesMap.get(i)!.push([j, ratio]);
  }

  const gears = ps.flatMap((p, i) => (p.kind === "gear" ? [i] : []));
  ps.forEach((p, i) => {
    for (const l of p.links ?? [])
      if (l.type === "drive" && ps[l.to])
        couple(i, l.to, beltRatio(p, ps[l.to], l.belt));
    if (!rims.has(p.kind)) return;
    for (const j of gears) {
      const q = ps[j];
      if ((p.kind === "gear" && j <= i) || !meshPair(p, q)) continue;
      if (Math.abs(Math.hypot(p.x - q.x, p.y - q.y) - (p.w + q.w) / 2) < 12)
        couple(i, j, -p.w / q.w);
    }
  });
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

  return { groups, motorIds };
}

export function rotationPreview(ps: Part[], id: number) {
  if (
    !drives.includes(ps[id].kind) &&
    !ps.some((p) => p.links?.some((l) => l.type === "drive" && l.to === id))
  )
    return;
  const { groups, motorIds } = driveGroups(ps);
  const group = groups.find((g) => g.members.has(id));
  if (!group) return;
  const { members, jam } = group;
  const motors = [...members.keys()].filter((i) => motorIds.has(i));
  const sign = (i: number) =>
    Math.sign(members.get(i)!) * (ps[i].reverse ? -1 : 1);
  // Independently switched freewheeling motors can take turns driving a hoist.
  // Preview the selected input without assuming both switches are on.
  const alternating =
    motors.length > 1 &&
    motors.every(
      (i) =>
        ps[i].stopMode === "coast" &&
        ps.some((p) => p.links?.some((l) => l.type === "wire" && l.to === i)),
    );
  const direction = motors.length
    ? sign(motors.includes(id) ? id : motors[0])
    : Math.sign(members.get(id)!);
  const blocked =
    jam ||
    [...members].some(
      ([i, f]) =>
        (ps[i].fixed && ps[i].kind !== "winch") ||
        (motors.length && ps[i].kind === "ratchet" && direction * f < 0),
    );
  return {
    members,
    blocked,
    relative: !motors.length || alternating,
    direction:
      !alternating && motors.some((i) => sign(i) !== direction) ? 0 : direction,
  };
}
