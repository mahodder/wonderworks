import {
  airPart,
  fluidLink,
  outlets,
  inlet,
  pipes,
  reservoir,
} from "./water-links.ts";
import { local, partBounds } from "./builder.ts";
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
import {
  editable,
  linksAt,
  partLabel,
  reverseRope,
  targets,
  routesThrough,
} from "./graph.ts";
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
export function hitList(
  ps: Part[],
  x: number,
  y: number,
  z: number,
  accept: (p: Part, i: number) => boolean,
) {
  const ids: number[] = [];
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i],
      [u, v] = local(p, x, y);
    if (
      Math.abs(u) < p.w / 2 + 10 / z &&
      Math.abs(v) < p.h / 2 + 10 / z &&
      accept(p, i)
    )
      ids.push(i);
  }
  return ids;
}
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
export const linkName = (p: Part, type: LinkType) =>
  type === "wire"
    ? carriesPower(p.kind)
      ? "Power wire"
      : "Signal wire"
    : names[type];
export function existingLinks(ps: Part[], id: number, other?: number) {
  const rows = linksAt(ps, id).filter(
    ({ source, link }) =>
      other === undefined || (source === id ? link.to : source) === other,
  );
  return rows.length
    ? '<section class="existing"><strong>Already connected</strong>' +
        rows
          .map(({ source, index, link: l }) => {
            const label =
              linkName(ps[source], l.type) +
              " · " +
              partLabel(ps, source) +
              " → " +
              partLabel(ps, l.to);
            return (
              "<div>" +
              btn(
                "inspect:" + source + ":" + index,
                "Route",
                label,
                "wide paper",
                true,
              ) +
              (reverseRope(ps, source, l)
                ? btn(
                    "wind:" + source + ":" + index,
                    "RefreshCw",
                    ps[l.to].kind === "winch"
                      ? "Make this rope wind"
                      : "Run rope over pulley",
                    "wide mint",
                    true,
                  )
                : "") +
              "</div>"
            );
          })
          .join("") +
        "</section>"
    : "";
}
const families: [string, LinkType[]][] = [
  ["Electrical", ["wire"]],
  ["Water", ["tube", "hose", "overflow"]],
  ["Air", ["air"]],
  ["Motion", ["drive", "rod"]],
  ["Attachment", ["rope", "chain", "coil", "hinge"]],
];
export function family(k: LinkType) {
  return families.find(([, ks]) => ks.includes(k))![0];
}
export function linkMenu(p: Part, ps: Part[], puzzle: boolean) {
  let body = "";
  const groups = new Map<string, string>();
  for (const k of Object.keys(names) as LinkType[]) {
    if (
      (puzzle && k !== "wire") ||
      (k === "wire" && !sendsPower.includes(p.kind)) ||
      (k === "drive" && !drives.includes(p.kind))
    )
      continue;
    if (!ps.some(targets(ps, p, k))) continue;
    const group = family(k);
    groups.set(
      group,
      (groups.get(group) ?? "") +
        btn(
          "link:" + k,
          k === "wire" ? "Cable" : "Link",
          k === "wire"
            ? carriesPower(p.kind)
              ? "Power wire"
              : "Signal wire"
            : names[k],
          k === "wire" || fluidLink(k) ? "wide mint" : "wide",
          true,
        ),
    );
  }
  if (!groups.size && !linksAt(ps, ps.indexOf(p)).length)
    body =
      ps.length === 1
        ? "<p>Add another part. Choose Try with to find a partner.</p>"
        : "<p>There’s nowhere to connect this part yet. Check the other parts or add a new one.</p>";
  if (!puzzle && airPart(p.kind))
    body +=
      "<p>Start an Air hose at a compressor or air tank. Tap a green inlet. For two paths, add an air splitter.</p>";
  if (!puzzle && (outlets(p.kind) || inlet(p.kind))) {
    const tip =
      p.kind === "gauge"
        ? "Connect a pump on the left. Add a tube or hose on the right to carry water to the next part."
        : p.kind === "watermotor"
          ? "Connect a pump to this motor. Choose Drive belt and tap a generator to spin it."
          : p.kind === "hydrolift" || p.kind === "ram"
            ? "Start at a pump or a high tank. Choose Water tube or Flexible hose and tap this part."
            : reservoir(p.kind)
              ? "Use a Water tube or Flexible hose for the bottom drain. Tap the tank or pool during Play to open it. An Overflow tube carries away extra water when it fills up."
              : p.kind === "tipper" || p.kind === "drain"
                ? "Connect a pump or tank, or let water fall in from above."
                : p.kind === "nozzle"
                  ? "Start a tube or hose at a pump, funnel or fitting. Tap this nozzle. Turn it to aim the stream."
                  : pipes(p).length >= outlets(p.kind)
                    ? "This outlet is in use. Choose the line above, then Move end."
                    : groups.has("Water")
                      ? "Choose Water tube or Flexible hose. Drag from blue to green or tap the next part."
                      : "Add a water nozzle or a fitting with a free inlet. To split a stream, connect a T-junction first.";
    body = "<p>" + tip + "</p>";
  }
  if (sendsPower.includes(p.kind) && !carriesPower(p.kind))
    body +=
      "<p>A blue wire carries a signal. It tells a part when to run. A bulb or motor also needs power from a battery.</p>";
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
  let routes = "";
  if (manualControl(p.kind)) {
    const options = routesThrough(ps, ps.indexOf(p));
    const note = options.length
      ? "A wire skips this control. Choose Route below to send power through it."
      : "Wire a battery to this control, then wire the control to the device.";
    routes =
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
        .join("");
  } else if (p.kind === "windturbine") {
    body =
      "<p>Put the hub in a Wind tunnel or aim an Air jet at it. Choose Power wire and tap a bulb or battery.</p>" +
      body;
  } else if (p.kind === "battery") {
    body =
      "<p>To switch a light on and off, wire Battery → Toggle → Light bulb. To recharge, wire a spinning generator or a lit solar panel to the battery.</p>" +
      body;
  }
  const cards = Array.from(
    groups,
    ([g, content]) =>
      "<strong>" +
      g +
      "</strong>" +
      '<div class="family">' +
      content +
      "</div>",
  ).join("");
  return (
    existingLinks(ps, ps.indexOf(p)) +
    routes +
    cards +
    (body
      ? cards
        ? "<details><summary>How it works</summary>" + body + "</details>"
        : body
      : "")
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
export function toggleMembers(ps: Part[], id: number) {
  const block = members(ps, id);
  if (block.some((i) => ps[i].locked || ps[i].frozen)) return;
  const remove = selection.ids.has(id);
  for (const i of block)
    if (remove) selection.ids.delete(i);
    else selection.ids.add(i);
}
export const selection = {
  single: undefined as Part | undefined,
  box: undefined as { x: number; y: number; w: number; h: number } | undefined,
  smart: undefined as Map<number, string> | undefined,
  preview: -1,
  replacing: "",
  suggestion: undefined as
    { source: number; target: number; type: LinkType } | undefined,
  highlight: [] as import("./link-path.ts").Edge[],
  tracing: false,
  traceId: -1,
  ids: new Set<number>(),
  adjust: undefined as import("./adjust.ts").Adjust | undefined,
  snapLabel: "",
  gesture: undefined as import("./edit-geometry.ts").EditGesture | undefined,
  readout: "",
  multi: false,
  loupe: false,
  cord: undefined as { x: number; y: number; from: number } | undefined,
  link: undefined as LinkType | undefined,
  guideX: NaN,
  guideY: NaN,
};
export function clearSelection() {
  selection.replacing = "";
  selection.suggestion = undefined;
  selection.highlight = [];
  selection.tracing = false;
  selection.traceId = -1;
  selection.smart = undefined;
  selection.preview = -1;
  selection.single = undefined;
  selection.box = undefined;
  selection.adjust = undefined;
  selection.snapLabel = "";
  selection.gesture = undefined;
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
  const highlighted = multi
    ? ids
    : new Set(
        selection.single && selection.single === ps[sel]
          ? [sel]
          : members(ps, sel),
      );
  if (highlighted.size > 1 && !link) {
    const b = partBounds([...highlighted].map((i) => ps[i]));
    c.save();
    c.setLineDash([7 / z, 5 / z]);
    c.strokeRect(b.x - 8 / z, b.y - 8 / z, b.w + 16 / z, b.h + 16 / z);
    c.restore();
  }
  if (selection.box) {
    const { x, y, w, h } = selection.box;
    c.fillStyle = "#65ffd52b";
    c.fillRect(x, y, w, h);
    c.strokeRect(x, y, w, h);
  }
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
