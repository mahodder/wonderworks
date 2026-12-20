import { pumpLimits } from "./water-controls.ts";
import { strokeLimit } from "./hydraulics.ts";
import { cylinder, reservoir, vessel } from "./water-links.ts";
import { icon } from "./icons.ts";
import { surfaces } from "./materials.ts";
import {
  batterySeconds,
  opticalBounds,
  channels,
  bands,
  defs,
  type Part,
} from "./registry.ts";
import { clamp } from "./builder.ts";
const labControls: Record<string, [string, number]> = {
  claw: ["Grip strength ×", 1],
  resistor: ["Resistance × 10 Ω", 1],
  fuse: ["Limit (A)", 1.5],
  transformer: ["Turns ratio", 2],
  capacitor: ["Charge time (s)", 1],
  cell: ["Capacity (s)", 3],
  tesla: ["Reach ×", 1],
  electro: ["Strength ×", 1],
  north: ["Strength ×", 1],
  south: ["Strength ×", 1],
  flashlight: ["Cone width ×", 1],
  photocell: ["Light threshold", 0.3],
  concave: ["Curvature ×", 1],
  convex: ["Curvature ×", 1],
  grating: ["Separation ×", 1],
  fibre: ["Cable bend ×", 1],
  generator: ["Voltage ×", 1],
};
const adjustable = [
  "swing",
  "winch",
  "mixer",
  "teapot",
  "motor",
  "rotor",
  "magnet",
  "fan",
  "belt",
  "lift",
  "piston",
  "sensor",
  "car",
  "robot",
  "wind",
  "gravity",
  "pump",
  "train",
  "toy",
];
export function controls(p: Part) {
  const d = defs[p.kind];
  const speed = [
    "motor",
    "rotor",
    "mixer",
    "swing",
    "winch",
    "car",
    "train",
    "robot",
    "toy",
    "lift",
    "belt",
  ].includes(p.kind);
  const ball = d.group === "Balls" && d.round;
  const slider = (
    key: string,
    label: string,
    val: number,
    min = 0,
    max = 1,
    step = 0.05,
  ) => {
    const ends =
      key === "weight"
        ? ["Light", "Heavy"]
        : key === "bounce"
          ? ["Low", "High"]
          : key === "strength" && speed
            ? [icon("Snail") + " Slow", "Fast " + icon("Rabbit")]
            : key === "strength" && !labControls[p.kind]
              ? ["Less", "More"]
              : key === "spool"
                ? ["Small", "Large"]
                : undefined;
    return `<label class="scaleControl"><span>${label}</span><output>${val}</output><input type="range" id="${key}" value="${val}" min="${min}" max="${max}" step="${step}">${ends ? `<small>${ends[0]}</small><small>${ends[1]}</small>` : ""}</label>`;
  };
  const check = (key: string, label: string, val = false) =>
    `<label>${label}<input type="checkbox" id="${key}" ${val ? "checked" : ""}></label>`;
  return (
    (["parcel", "reader", "stamper", "feeder", "dispatch"].includes(p.kind)
      ? '<label>Parcel label<select id="route">' +
        [
          "Red circle",
          "Blue diamond",
          ...(p.kind === "feeder"
            ? ["Alternate"]
            : p.kind === "dispatch"
              ? ["Either label"]
              : []),
        ]
          .map(
            (s, i) =>
              '<option value="' +
              i +
              '" ' +
              ((p.route ?? 0) === i ? "selected" : "") +
              ">" +
              s +
              "</option>",
          )
          .join("") +
        "</select></label>"
      : "") +
    (p.kind === "diverter" ? check("reverse", "Start right", p.reverse) : "") +
    (p.kind === "batch" || p.kind === "feeder"
      ? slider(
          "batchSize",
          p.kind === "batch" ? "Order size" : "Parcels to drop",
          p.batchSize ?? 3,
          1,
          20,
          1,
        )
      : "") +
    (channels.includes(p.kind)
      ? '<label>Channel<select id="channel">' +
        Array.from(
          { length: 8 },
          (_, i) =>
            "<option " +
            ((p.channel ?? 1) === i + 1 ? "selected" : "") +
            ">" +
            (i + 1) +
            "</option>",
        ).join("") +
        "</select></label>"
      : "") +
    (["laser", "colorsensor", "filter", "flashlight"].includes(p.kind)
      ? '<label>Light colour<select id="band">' +
        bands
          .slice(0, p.kind === "colorsensor" ? 7 : p.kind === "filter" ? 3 : 4)

          .map(
            (s, i) =>
              '<option value="' +
              i +
              '" ' +
              ((p.band ?? 0) === i ? "selected" : "") +
              ">" +
              s +
              "</option>",
          )
          .join("") +
        "</select></label>"
      : "") +
    (["laser", "flashlight"].includes(p.kind)
      ? slider(
          "intensity",
          "Intensity ×",
          p.intensity ?? 1,
          ...opticalBounds.intensity,
          0.1,
        ) +
        slider(
          "beamWidth",
          "Beam width",
          p.beamWidth ?? (p.kind === "laser" ? 4 : 8),
          ...opticalBounds.beamWidth,
          1,
        )
      : "") +
    (p.kind === "polarizer"
      ? slider(
          "polar",
          "Polarisation °",
          p.polar ?? 0,
          ...opticalBounds.polar,
          1,
        )
      : "") +
    (p.kind === "splitter"
      ? slider(
          "split",
          "Reflected share",
          p.split ?? 0.5,
          ...opticalBounds.split,
          0.05,
        )
      : "") +
    (p.kind === "planet"
      ? check("assist", "Start in orbit", p.assist ?? true)
      : "") +
    (p.kind === "lens" ? check("reverse", "Spread rays", p.reverse) : "") +
    (labControls[p.kind]
      ? slider(
          "strength",
          labControls[p.kind][0],
          p.strength ?? labControls[p.kind][1],
          0.1,
          4,
          0.1,
        )
      : "") +
    (p.kind === "electro"
      ? check("reverse", "Reverse polarity", p.reverse)
      : "") +
    (["blackhole", "planet", "whitehole", "lens", "prism"].includes(p.kind)
      ? slider("strength", "Strength ×", p.strength ?? 1, 0.1, 4, 0.1)
      : adjustable.includes(p.kind)
        ? slider(
            "strength",
            p.kind === "winch"
              ? "Built-in speed ×"
              : speed
                ? "Speed ×"
                : p.kind === "sensor"
                  ? "Reach ×"
                  : p.kind === "pump"
                    ? "Pressure ×"
                    : "Power ×",
            p.strength ?? 1,
            0.1,
            4,
            0.1,
          )
        : "") +
    ((adjustable.includes(p.kind) &&
      !["swing", "sensor", "pump", "teapot"].includes(p.kind)) ||
    p.kind === "switch"
      ? check(
          "reverse",
          p.kind === "switch" ? "Start on" : "Reverse",
          p.reverse,
        )
      : "") +
    (["timer", "relay", "pulse", "gate", "counter", "dynamite"].includes(p.kind)
      ? slider(
          "delay",
          p.kind === "counter" ? "Count" : "Delay (s)",
          p.delay ?? (p.kind === "counter" ? 3 : 1),
          p.kind === "counter" ? 1 : 0.1,
          30,
          p.kind === "counter" ? 1 : 0.1,
        )
      : "") +
    (p.kind === "spring"
      ? check("powered", "Powered trampoline", p.powered !== false)
      : "") +
    (p.kind === "winch"
      ? slider("spool", "Spool diameter", p.spool ?? 40, 10, 60, 1) +
        `<label>Shortest rope<input id="minRope" type="number" min="1" max="3200" value="${p.minRope ?? 1}"></label><label>Longest rope<input id="maxRope" type="number" min="1" max="3200" value="${p.maxRope ?? 3200}"></label><p>A smaller spool lifts more slowly and carries more. A drive belt replaces the built-in motor. Wire the winch to release it when powered.</p>`
      : "") +
    (p.kind === "motor"
      ? `<label>Power off<select id="stopMode"><option value="brake">Brake</option><option value="coast" ${p.stopMode === "coast" ? "selected" : ""}>Coast</option><option value="lock" ${p.stopMode === "lock" ? "selected" : ""}>Lock</option></select></label><p>Brake slows the drive using motor torque. Coast lets it spin freely. Lock holds every connected axle.</p>`
      : "") +
    (ball
      ? slider("bounce", "Bounce", p.bounce ?? d.bounce, 0, 1, 0.01) +
        slider("weight", "Weight ×", p.weight ?? 1, 0.1, 4, 0.1)
      : "") +
    (p.kind === "prism" ? check("flip", "Invert prism", p.flip) : "") +
    `<label>Paint<input type="color" id="paint" value="${p.color ?? d.color}"></label>` +
    (p.motion ? check("rest", "Start at rest") : "") +
    (p.kind === "pump"
      ? check("autoFill", "Auto-fill a connected tank or pool", p.autoFill)
      : "") +
    (p.kind === "levelsensor"
      ? check("reverse", "Signal when water is below the marker", p.reverse)
      : "") +
    (p.kind === "airvalve" || p.kind === "tap"
      ? check("reverse", "Start closed", p.reverse)
      : "") +
    (vessel(p.kind)
      ? slider(
          "initialWater",
          "Starting water (%)",
          p.initialWater ?? 0,
          0,
          100,
          1,
        )
      : "") +
    (reservoir(p.kind) ? check("open", "Start drain open", p.open) : "") +
    (p.kind === "cage" ? check("open", "Start open", p.open) : "") +
    check("fixed", "Fixed in place", p.fixed) +
    '<details id="advanced"><summary>Advanced</summary>' +
    (p.kind === "feeder"
      ? slider("delay", "Drop interval (s)", p.delay ?? 1, 0.3, 5, 0.1) +
        check("reverse", "Stop on signal", p.reverse)
      : "") +
    (cylinder(p.kind)
      ? slider("stroke", "Travel", strokeLimit(p), 40, 320, 10) +
        slider("area", "Piston area ×", p.area ?? 1, 0.5, 3, 0.1) +
        "<p>A larger piston pushes harder but needs more air or water to move the same distance.</p>"
      : "") +
    (p.kind === "inflatable"
      ? check("heatVent", "Vent near a flame or light beam", p.heatVent)
      : "") +
    (p.kind === "airtank"
      ? slider("initialAir", "Starting air (%)", p.initialAir ?? 0, 0, 100, 1)
      : "") +
    (p.kind === "compressor"
      ? slider("strength", "Filling speed ×", p.strength ?? 1, 0.1, 4, 0.1)
      : "") +
    (p.kind === "pressureswitch" || p.kind === "airlauncher"
      ? slider(
          "threshold",
          "Trigger pressure (%)",
          p.threshold ?? 60,
          10,
          90,
          1,
        )
      : "") +
    (p.kind === "pressureswitch"
      ? check("reverse", "Signal below trigger", p.reverse)
      : "") +
    (p.kind === "airmotor" || p.kind === "watermotor"
      ? check("reverse", "Reverse rotation", p.reverse)
      : "") +
    (p.kind === "pump"
      ? slider(
          "startAt",
          "Auto-fill starts at (%)",
          p.startAt ?? 35,
          0,
          95,
          5,
        ) +
        slider("stopAt", "Auto-fill stops at (%)", p.stopAt ?? 75, 5, 100, 5)
      : "") +
    (reservoir(p.kind)
      ? slider(
          "drainRate",
          "Drain speed (drops/s)",
          p.drainRate ?? 15,
          1,
          30,
          1,
        )
      : "") +
    (p.kind === "tap"
      ? slider("strength", "Flow ×", p.strength ?? 1, 0.1, 1, 0.1)
      : "") +
    (p.kind === "nozzle"
      ? slider("strength", "Jet speed ×", p.strength ?? 1, 0.1, 2, 0.1)
      : "") +
    (p.kind === "battery"
      ? slider(
          "delay",
          "Seconds for one bulb",
          p.delay ?? batterySeconds,
          0.1,
          30,
          0.1,
        ) +
        slider(
          "initialCharge",
          "Starting charge (%)",
          p.initialCharge ?? 100,
          0,
          100,
          1,
        ) +
        slider(
          "currentLimit",
          "Maximum current (A)",
          p.currentLimit ?? 5,
          0.1,
          10,
          0.1,
        )
      : "") +
    `<label>Rotation °<input id="angle" type="number" value="${p.a}"></label>` +
    (["motor", "rotor", "mixer"].includes(p.kind)
      ? slider("torque", "Torque ×", p.torque ?? 1, 0.05, 4) +
        slider("accel", "Acceleration ×", p.accel ?? 1, 0.05, 4)
      : "") +
    (d.round && !p.fixed
      ? slider(
          "rolling",
          "Rolling drag",
          p.rolling ?? surfaces[p.kind]?.[1] ?? 0.08,
          0,
          4,
          0.01,
        )
      : "") +
    (channels.includes(p.kind) && p.fixed
      ? ""
      : (ball
          ? ""
          : slider("weight", "Weight ×", p.weight ?? 1, 0.1, 4, 0.1) +
            slider("bounce", "Bounce", p.bounce ?? d.bounce, 0, 1, 0.01)) +
        slider("friction", "Friction", p.friction ?? d.friction, 0, 1, 0.001)) +
    check(
      "mirror",
      p.kind === "tipper"
        ? "Pour left"
        : reservoir(p.kind)
          ? "Overflow on left"
          : "Mirror artwork",
      p.mirror,
    ) +
    (p.kind === "prism" ? "" : check("flip", "Flip artwork", p.flip)) +
    check("frozen", "Lock in editor", p.frozen) +
    "</details>"
  );
}
export function update(p: Part) {
  const input = (key: string) =>
    document.getElementById(key) as HTMLInputElement;
  for (const k of [
    "batchSize",
    "initialAir",
    "threshold",
    "initialWater",
    "drainRate",
    "stroke",
    "area",
    "initialCharge",
    "currentLimit",
    "intensity",
    "beamWidth",
    "split",
    "polar",
    "torque",
    "accel",
    "rolling",
    "weight",
    "friction",
    "bounce",
    "delay",
    "strength",
  ] as const)
    if (input(k)) p[k] = clamp(+input(k).value, +input(k).min, +input(k).max);
  for (const k of ["mirror", "flip", "reverse", "frozen"] as const)
    if (input(k)) p[k] = input(k).checked;
  if (p.kind === "pump") {
    p.autoFill = input("autoFill").checked;
    const { low, high } = pumpLimits({
      ...p,
      startAt: +input("startAt").value,
      stopAt: +input("stopAt").value,
    });
    p.startAt = low;
    p.stopAt = high;
  }
  if (p.kind === "winch") {
    p.spool = clamp(+input("spool").value, 10, 60);
    const a = clamp(+input("minRope").value, 1, 3200),
      b = clamp(+input("maxRope").value || 3200, 1, 3200);
    p.minRope = Math.min(a, b);
    p.maxRope = Math.max(a, b);
  }
  if (p.kind === "motor") {
    const mode = input("stopMode").value;
    p.stopMode = mode === "coast" || mode === "lock" ? mode : "brake";
  }
  if (input("channel")) p.channel = +input("channel").value;
  if (input("route")) p.route = +input("route").value;
  if (input("band")) p.band = +input("band").value;
  if (input("powered")) p.powered = input("powered").checked;
  if (input("assist")) p.assist = input("assist").checked;
  if (p.kind === "inflatable") {
    if (input("heatVent").checked) p.heatVent = true;
    else delete p.heatVent;
  }
  if (p.kind === "cage" || reservoir(p.kind)) p.open = input("open").checked;
  p.color = input("paint").value;
}
