import { editable, linksAt, partLabel } from "./graph.ts";
import { type Part, type Link, type LinkType } from "./registry.ts";
import { linkName } from "./assembly.ts";
import { adjustable } from "./sockets.ts";

export function connectionSettings(
  ps: Part[],
  id: number,
  allowed: (k: LinkType) => boolean,
) {
  const links = linksAt(ps, id);
  if (!links.length) return "";
  return (
    "<h3>Connections</h3>" +
    links
      .map(({ source, index, link: l }) => {
        const p = ps[source],
          target = ps[l.to],
          incoming = source !== id;
        const suffix = incoming ? "In" + source + "_" + index : String(index);
        const title =
          linkName(p, l.type) +
          " · " +
          partLabel(ps, source) +
          " → " +
          partLabel(ps, l.to);
        const can = editable(p) && allowed(l.type);
        let fields = "";
        if (!can) fields = "<p>This connection is locked.</p>";
        else if (l.type === "drive") {
          fields =
            '<label>Belt<select id="belt' +
            suffix +
            '">' +
            ["open", "crossed", "direct"]
              .map(
                (v) =>
                  '<option value="' +
                  v +
                  '" ' +
                  (v === (l.belt ?? "direct") ? "selected" : "") +
                  ">" +
                  v +
                  "</option>",
              )
              .join("") +
            "</select></label>";
        } else if (adjustable(l.type)) {
          const crank =
            l.type === "rod" && (p.kind === "motor" || target.kind === "motor");
          fields =
            (l.type === "rope" || l.type === "coil"
              ? '<label>Length<input type="number" id="len' +
                suffix +
                '" min="1" max="3200" value="' +
                (l.length ?? "") +
                '" placeholder="Auto"></label>' +
                '<label class="scaleControl"><span>Tension</span><input id="ten' +
                suffix +
                '" type="range" min=".05" max="1" step=".05" value="' +
                (l.tension ?? 1) +
                '"></label>' +
                (l.type === "coil"
                  ? '<label class="scaleControl"><span>Spring damping</span><input id="damp' +
                    suffix +
                    '" type="range" min="0" max=".5" step=".005" value="' +
                    (l.damping ?? 0.035) +
                    '"></label>'
                  : ["winch", "pulley"].includes(p.kind)
                    ? ""
                    : '<label>Flexible rope<input id="flex' +
                      suffix +
                      '" type="checkbox" ' +
                      (l.flex ? "checked" : "") +
                      "></label>")
              : "") +
            "<details " +
            (crank ? "open" : "") +
            "><summary>" +
            (crank ? "Crank" : "Attachment points") +
            "</summary>" +
            (["from", "end"] as const)
              .map(
                (k, i) =>
                  "<label>" +
                  (i ? "End" : "Start") +
                  ' (%)<input id="' +
                  k +
                  suffix +
                  '" type="number" min="-100" max="100" placeholder="Auto" value="' +
                  (l[k] === undefined ? "" : +(100 * l[k]!).toFixed(4)) +
                  '"></label>',
              )
              .join("") +
            "<p>Zero is the centre. Use −100 or 100 to reach either end.</p></details>";
        }
        return (
          '<section class="propLink" data-owner="' +
          source +
          '" data-index="' +
          index +
          '"><button type="button" class="propRoute">' +
          title +
          "</button>" +
          fields +
          "</section>"
        );
      })
      .join("")
  );
}
export function applyLinkField(
  parts: Part[],
  row: HTMLElement,
  key: string,
  v: string | boolean,
) {
  const source = Number(row.dataset.owner),
    index = Number(row.dataset.index);
  const p = parts[source];
  const link: Link = { ...p.links![index] };
  const links = p.links!.slice();
  links[index] = link;
  parts[source] = { ...p, links };
  if (key.startsWith("belt")) {
    if (v === "open" || v === "crossed") link.belt = v;
    else delete link.belt;
  } else if (key.startsWith("flex")) link.flex = !!v;
  else if (key.startsWith("len")) {
    if (v === "") delete link.length;
    else link.length = +v;
  } else if (key.startsWith("ten")) link.tension = +v;
  else if (key.startsWith("damp")) link.damping = +v;
  else {
    const pin = key.startsWith("from") ? "from" : "end";
    if (v === "") delete link[pin];
    else link[pin] = +v / 100;
  }
}
export function updateBelts(panel: HTMLElement, ps: Part[]) {
  for (const field of panel.querySelectorAll<HTMLSelectElement>(
    ".propLink select",
  )) {
    const row = field.closest<HTMLElement>(".propLink")!,
      p = ps[Number(row.dataset.owner)],
      q = ps[p.links![Number(row.dataset.index)].to];
    const ratio = +(p.w / q.w).toFixed(2);
    field.options[0].text = "Open · " + ratio + "×";
    field.options[1].text = "Crossed · −" + ratio + "×";
    field.options[2].text = "Direct · 1×";
  }
}
