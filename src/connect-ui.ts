import { adjustable } from "./sockets.ts";
import type { Link } from "./registry.ts";
import { btn } from "./icons.ts";
import { existingLinks, linkName } from "./assembly.ts";
import { blocked, drum, pairOptions, partLabel } from "./graph.ts";
import {
  carriesPower,
  electricLoad,
  type Part,
  type LinkType,
} from "./registry.ts";
import {
  inlet,
  outlets,
  airInlet,
  airOutlets,
  reservoir,
} from "./water-links.ts";

type Option = ReturnType<typeof pairOptions>[number];
const effect: Record<LinkType, string> = {
  tube: "Carry water",
  hose: "Carry water in a curved hose",
  overflow: "Catch extra water when full",
  wire: "Supply power",
  drive: "Transfer spin",
  air: "Send compressed air",
  coil: "Stretch and bounce",
  rod: "Keep a fixed distance",
  hinge: "Pivot together",
  rope: "Pull with a rope",
  chain: "Hang from a chain",
};
export function purpose(ps: Part[], o: Option) {
  const p = ps[o.source],
    q = ps[o.target];
  if (o.type === "rope" && drum(p))
    return p.kind === "winch" ? "Wind the rope" : "Run over the pulley";
  if (o.type === "wire" && !carriesPower(p.kind)) return "Send a signal";
  if (o.type === "tube")
    return reservoir(p.kind)
      ? "Drain from the bottom"
      : reservoir(q.kind)
        ? "Fill the tank or pool"
        : "Carry water";
  return effect[o.type];
}
export function positionTip(p: Part, q: Part) {
  const has = (k: string) => [p.kind, q.kind].includes(k);
  if (has("levelsensor") && (reservoir(p.kind) || reservoir(q.kind)))
    return "Put the sensor’s mark inside a tank or pool. Wire the sensor to the part you want to control.";
  if (has("gear") && (p.kind === q.kind || has("motor")))
    return "Move the parts until the gear teeth touch. One can turn the other without a belt.";
  if (has("laser") && (has("receiver") || has("mirror")))
    return "Aim the beam at the other part. No cable needed.";
  return "";
}
function rank(ps: Part[], o: Option) {
  if (o.type === "rope" && drum(ps[o.source])) return 0;
  if (o.type === "drive" && ps[o.target].kind === "generator") return 0;
  if (["air", "wire", "tube", "drive"].includes(o.type)) return 1;
  if (["overflow", "hose"].includes(o.type)) return 2;
  return 3;
}
export function choices(
  ps: Part[],
  a: number,
  b: number,
  allowed: (k: LinkType) => boolean,
) {
  return pairOptions(ps, [a, b], true)
    .filter((o) => allowed(o.type))
    .sort((x, y) => rank(ps, x) - rank(ps, y));
}
export function fitTip(ps: Part[], a: number, b: number) {
  for (const [s, t] of [
    [a, b],
    [b, a],
  ]) {
    const p = ps[s],
      q = ps[t];
    if (outlets(p.kind) && inlet(q.kind)) return blocked(ps, p, q, "tube");
    if (airOutlets(p.kind) && airInlet(q.kind)) return blocked(ps, p, q, "air");
  }
  return "";
}
export function partnerList(
  ps: Part[],
  id: number,
  allowed: (k: LinkType) => boolean,
) {
  const rows = new Map<number, string>();
  const other: number[] = [];
  for (let i = 0; i < ps.length; i++) {
    if (i === id) continue;
    const o = choices(ps, id, i, allowed)[0];
    if (o && rank(ps, o) < 3) rows.set(i, purpose(ps, o));
    else if (o && (!ps[i].fixed || !ps[id].fixed)) other.push(i);
  }
  if (!rows.size) for (const i of other) rows.set(i, "Attach");
  return rows;
}
export function targetButton(
  ps: Part[],
  i: number,
  action: string,
  caption = "",
) {
  return (
    '<div data-preview="' +
    i +
    '">' +
    btn(
      action,
      "Target",
      partLabel(ps, i) + (caption ? " · " + caption : ""),
      "wide",
      true,
    ) +
    "</div>"
  );
}
export function pairSheet(
  ps: Part[],
  a: number,
  b: number,
  allowed: (k: LinkType) => boolean,
) {
  const options = choices(ps, a, b, allowed);
  const already = existingLinks(ps, a, b);
  const tip =
    positionTip(ps[a], ps[b]) ||
    (!already && !options.some((o) => rank(ps, o) < 3) ? fitTip(ps, a, b) : "");
  const buttons = options.map((o, index) => {
    const name = linkName(ps[o.source], o.type).replace(" wire", " Wire");
    const label =
      name + " · " + partLabel(ps, o.source) + " → " + partLabel(ps, o.target);
    const signal =
      o.type === "wire" &&
      !carriesPower(ps[o.source].kind) &&
      electricLoad(ps[o.target].kind) &&
      !ps.some(
        (p) =>
          carriesPower(p.kind) &&
          p.links?.some((l) => l.type === "wire" && l.to === o.target),
      );
    return (
      '<div class="pairChoice">' +
      btn(
        "join:" + index,
        o.type === "wire" ? "Cable" : "Link",
        label,
        "wide pairLink" + (rank(ps, o) < 3 ? " mint" : ""),
        true,
      ) +
      "<small>" +
      purpose(ps, o) +
      (signal ? " · Also supply power from a battery." : "") +
      "</small></div>"
    );
  });
  const count = options.filter((o) => rank(ps, o) < 3).length;
  const extras = options.find(
    (o) =>
      o.type === "rope" &&
      drum(ps[o.source]) &&
      !drum(ps[o.target]) &&
      !ps[o.target].locked &&
      !ps[o.target].frozen,
  );
  const tether = extras
    ? btn(
        "tether:" + extras.target + ":" + extras.source,
        "Link",
        "Plain tether · No winding",
        "wide",
        true,
      )
    : "";
  return (
    already +
    (tip ? "<p>" + tip + "</p>" : "") +
    buttons.slice(0, count).join("") +
    (options.length > count || tether
      ? "<details " +
        (count || tip || already ? "" : "open") +
        "><summary>Other connections</summary>" +
        buttons.slice(count).join("") +
        tether +
        "</details>"
      : "") +
    (!already && !options.length && !tip
      ? "<p>These parts can’t connect yet. Try another part.</p>"
      : "")
  );
}

export function adjustments(
  ps: Part[],
  source: number,
  l: Link,
  action: string,
) {
  if (!adjustable(l.type) && l.type !== "drive") return "";
  const controls =
    l.type === "drive"
      ? '<label>Belt<select id="linkBelt">' +
        ["open", "crossed", "direct"]
          .map(
            (k) =>
              "<option " +
              (k === (l.belt ?? "direct") ? "selected" : "") +
              ">" +
              k +
              "</option>",
          )
          .join("") +
        "</select></label>"
      : (["from", "end"] as const)
          .map((key) => {
            const id = key === "from" ? source : l.to;
            const motor = ps[id].kind === "motor" && l.type === "rod";
            const f = l[key];
            const stops = motor
              ? [-1, -0.75, 0, 0.75, 1]
              : [-1, -0.5, 0, 0.5, 1];
            if (f !== undefined && !stops.includes(f)) stops.push(f);
            return (
              "<label>" +
              partLabel(ps, id) +
              '<select id="link-' +
              key +
              '"><option value="">Auto</option>' +
              stops
                .map(
                  (value) =>
                    '<option value="' +
                    value +
                    '" ' +
                    (f === value ? "selected" : "") +
                    ">" +
                    (value === 0
                      ? "● Center"
                      : value === -1
                        ? motor
                          ? "◀ Left rim"
                          : "◀ First end"
                        : value === 1
                          ? motor
                            ? "Right rim ▶"
                            : "Other end ▶"
                          : Math.round(value * 100) + "%") +
                    "</option>",
                )
                .join("") +
              "</select></label>"
            );
          })
          .join("") +
        (l.type === "rope" || l.type === "coil"
          ? '<label>Length<input id="lineLength" type="number" placeholder="Auto" min="1" max="3200" step="any" value="' +
            (l.length ?? "") +
            '"></label><label>Tension<input type="range" id="lineTension" min=".05" max="1" step=".05" value="' +
            (l.tension ?? 1) +
            '"></label>' +
            (l.type === "coil"
              ? '<label>Damping<input type="range" id="lineDamping" min="0" max=".5" step=".005" value="' +
                (l.damping ?? 0.035) +
                '"></label>'
              : "")
          : "");
  return (
    '<details class="adjustLink"><summary>Advanced</summary>' +
    controls +
    btn(action, "SlidersHorizontal", "Apply", "wide mint", true) +
    "</details>"
  );
}
export function adjusted(root: HTMLElement, l: Link) {
  const result = { ...l };
  const get = (id: string) => root.querySelector<HTMLInputElement>("#" + id);
  if (l.type === "drive") {
    const belt = get("linkBelt")!.value;
    if (belt === "open" || belt === "crossed") result.belt = belt;
    else delete result.belt;
  } else {
    for (const key of ["from", "end"] as const) {
      const v = get("link-" + key)!.value;
      if (v === "") delete result[key];
      else result[key] = +v;
    }
    const length = get("lineLength");
    if (length) {
      if (!length.reportValidity()) return;
      if (!length.value) delete result.length;
      else result.length = +length.value;
      const tension = get("lineTension")!;
      if (+tension.value !== +tension.defaultValue)
        result.tension = +tension.value;
      const damping = get("lineDamping");
      if (damping && +damping.value !== +damping.defaultValue)
        result.damping = +damping.value;
    }
  }
  return result;
}
