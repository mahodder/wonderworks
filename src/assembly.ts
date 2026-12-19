import {
  airPart,
  fluidLink,
  outlets,
  inlet,
  pipes,
  reservoir,
} from "./water-links.ts";
import { local } from "./builder.ts";
import {
  defs,
  sendsPower,
  carriesPower,
  electricLoad,
  manualControl,
  drives,
  type Part,
  type LinkType,
} from "./registry.ts";
import { pairOptions, targets, routesThrough } from "./graph.ts";
import { btn } from "./icons.ts";
export const names: Record<LinkType, string> = {
  tube: "Water tube",
  hose: "Flexible hose",
  air: "Air hose",
  overflow: "Overflow tube",
  wire: "Wire",
  rope: "Rope",
  chain: "Chain",
  coil: "Spring",
  hinge: "Hinge",
  rod: "Rigid rod",
  drive: "Drive belt",
};
export function hit(
  ps: Part[],
  x: number,
  y: number,
  z: number,
  accept: (p: Part, i: number) => boolean = () => true,
) {
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i],
      [a, b] = local(p, x, y);
    if (
      Math.abs(a) < p.w / 2 + 6 / z &&
      Math.abs(b) < p.h / 2 + 6 / z &&
      accept(p, i)
    )
      return i;
  }
  return -1;
}
export function linkMenu(p: Part, ps: Part[], puzzle: boolean) {
  let body =
    "<p>Choose a connection, then tap the other part. Green dots show available ends.</p>";
  for (const k of Object.keys(names) as LinkType[]) {
    if (
      (puzzle && k !== "wire") ||
      (k === "wire" && !sendsPower.includes(p.kind)) ||
      (k === "drive" && !drives.includes(p.kind))
    )
      continue;
    if (!ps.some(targets(ps, p, k))) continue;
    body += btn(
      "link:" + k,
      k === "wire" ? "Cable" : "Link",
      k === "wire"
        ? carriesPower(p.kind)
          ? "Power wire"
          : "Signal wire"
        : names[k],
      k === "wire" || fluidLink(k) ? "wide mint" : "wide",
      true,
    );
  }
  if (!body.includes("button"))
    body =
      "<p>Add a second part first. Start wires at a power source or sensor. Mechanical links need at least one movable part.</p>";
  if (!puzzle && airPart(p.kind))
    body +=
      "<p>Start an Air hose at a compressor or air tank. Choose a green inlet. Use a splitter for two paths.</p>";
  if (!puzzle && (outlets(p.kind) || inlet(p.kind))) {
    const tip =
      p.kind === "gauge"
        ? "Connect a pump to the left side. Choose a tube or hose here to send the water to another part."
        : p.kind === "watermotor"
          ? "Connect a pump to this motor. Choose Drive belt here to spin a generator."
          : p.kind === "hydrolift" || p.kind === "ram"
            ? "Start at a pump or a high tank. Choose Water tube or Flexible hose and tap this part."
            : reservoir(p.kind)
              ? "Water tube and Flexible hose connect the bottom drain. Tap the tank or pool in Play to open it. Overflow tube carries extra drops when full."
              : p.kind === "tipper" || p.kind === "drain"
                ? "Connect a pump or a tank to this part, or aim falling drops into the top."
                : p.kind === "nozzle"
                  ? "Start a tube or hose at a pump, funnel or fitting and choose this nozzle. Rotate it to aim."
                  : pipes(p).length >= outlets(p.kind)
                    ? "This outlet is connected. Remove a line below to change its destination."
                    : body.includes("Water tube")
                      ? "Choose a clear tube or a curvy hose. Drag from blue to green, or tap the next part."
                      : "Add a water nozzle or a fitting with a free inlet. To split a stream, connect a T-junction first.";
    body = "<p>" + tip + "</p>" + (body.includes("button") ? body : "");
  }
  if (sendsPower.includes(p.kind) && !carriesPower(p.kind))
    body +=
      "<p>A blue signal tells a device when to run. For a bulb or motor, also wire a battery to the device.</p>";
  if (electricLoad(p.kind))
    body +=
      "<p>Gold wires supply power. Blue wires tell this part when to run. Connect both to use a sensor.</p>";
  if (p.kind === "watercontact")
    body =
      "<p>Wire a battery to the pads, then wire the pads to a bulb. Aim drops here to let power through. Only try this in the game.</p>" +
      body;
  if (p.kind === "levelsensor")
    body =
      "<p>Place the centre mark inside a tank or pool. Move it up to wait for more water. A pump also needs a gold power wire.</p>" +
      body;
  if (manualControl(p.kind)) {
    const options = routesThrough(ps, ps.indexOf(p));
    const note = options.length
      ? "A direct wire goes around this control. Move that wire to the control so it can stop the power."
      : "Wire a battery to this control, then wire the control to the device.";
    body =
      "<p>" +
      note +
      "</p>" +
      options
        .map(({ supply, target, second }, i) =>
          btn(
            "series:" + i,
            "Cable",
            "Route " +
              defs[ps[supply].kind].name +
              " → " +
              defs[p.kind].name +
              " → " +
              (second === undefined ? "" : defs[ps[second].kind].name + " → ") +
              defs[ps[target].kind].name,
            "wide mint",
            true,
          ),
        )
        .join("") +
      body;
  } else if (p.kind === "windturbine") {
    body =
      "<p>Put the hub in a Wind tunnel or aim an Air jet at it. Choose Power wire and tap a bulb or battery.</p>" +
      body;
  } else if (p.kind === "battery") {
    body =
      "<p>For on and off, wire Battery → Toggle → Bulb. To recharge, wire a spinning generator, turbine or lit solar panel to the battery.</p>" +
      body;
  }
  return (
    body +
    (p.links ?? [])
      .map((l, i) =>
        btn(
          "cut:" + i,
          "X",
          "Remove " + names[l.type] + " · " + defs[ps[l.to].kind].name,
          "wide paper",
          true,
        ),
      )
      .join("")
  );
}
export function pairMenu(ps: Part[], ids: number[]) {
  const choices = pairOptions(ps, ids);
  if (!choices.length)
    return "<p>No new connections fit. Try another pair or unlock the parts in Properties.</p>";
  const [a, b] = ids;
  const label = (i: number) =>
    defs[ps[i].kind].name +
    (ps[a].kind === ps[b].kind ? (i === a ? " (first)" : " (second)") : "");
  return (
    "<p>Choose a connection. The arrow shows where it starts and ends.</p>" +
    choices
      .map(({ type, source, target }, index) =>
        btn(
          "join:" + index,
          type === "wire" ? "Cable" : "Link",
          (type === "wire"
            ? carriesPower(ps[source].kind)
              ? "Power Wire"
              : "Signal Wire"
            : names[type]) +
            " · " +
            label(source) +
            " → " +
            label(target),
          "wide pairLink" +
            (type === "wire" || type === "drive" || fluidLink(type)
              ? " mint"
              : ""),
          true,
        ),
      )
      .join("")
  );
}
export function members(ps: Part[], id: number) {
  const group = ps[id]?.group;
  return group
    ? ps.flatMap((p, i) => (p.group === group ? [i] : []))
    : id >= 0
      ? [id]
      : [];
}
export const selection = {
  ids: new Set<number>(),
  readout: "",
  multi: false,
  loupe: false,
  cord: undefined as { x: number; y: number; from: number } | undefined,
  link: undefined as LinkType | undefined,
  guideX: NaN,
  guideY: NaN,
};
export function clearSelection() {
  selection.readout = "";
  selection.ids.clear();
  selection.multi = false;
  selection.link = undefined;
  selection.cord = undefined;
  selection.guideX = selection.guideY = NaN;
}
export function hints(
  c: CanvasRenderingContext2D,
  ps: Part[],
  sel: number,
  z: number,
) {
  const { link, ids, multi, guideX, guideY } = selection;
  c.save();
  c.lineWidth = 2 / z;
  c.strokeStyle = "#9ff9e0";
  if (Number.isFinite(guideX) || Number.isFinite(guideY)) {
    c.setLineDash([5 / z, 5 / z]);
    c.beginPath();
    if (Number.isFinite(guideX)) {
      c.moveTo(guideX, 0);
      c.lineTo(guideX, 2000);
    }
    if (Number.isFinite(guideY)) {
      c.moveTo(0, guideY);
      c.lineTo(2000, guideY);
    }
    c.stroke();
    c.setLineDash([]);
  }
  const highlighted = multi ? ids : new Set(members(ps, sel));
  const accepts =
    link && !fluidLink(link) && ps[sel] && targets(ps, ps[sel], link);
  ps.forEach((p, i) => {
    if (accepts && accepts(p)) {
      c.beginPath();
      c.arc(p.x, p.y, 8 / z, 0, 7);
      c.fillStyle = "#067663";
      c.fill();
      c.stroke();
      c.fillStyle = "#fff7ab";
      c.beginPath();
      c.arc(p.x, p.y, 3.5 / z, 0, 7);
      c.fill();
    }
    if (highlighted.has(i) && (i !== sel || multi || link)) {
      c.save();
      c.translate(p.x, p.y);
      c.rotate((p.a * Math.PI) / 180);
      c.strokeRect(
        -p.w / 2 - 3 / z,
        -p.h / 2 - 3 / z,
        p.w + 6 / z,
        p.h + 6 / z,
      );
      c.restore();
    }
  });
  c.restore();
}
