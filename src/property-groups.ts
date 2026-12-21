import { defs, type Part } from "./registry.ts";
import { partLabel } from "./graph.ts";
const promote: Record<string, string[]> = {
  battery: ["initialCharge", "delay"],
  airtank: ["initialAir"],
  compressor: ["strength"],
  feeder: ["delay"],
  pump: ["startAt", "stopAt"],
  ram: ["stroke"],
  hydrolift: ["stroke"],
  airpiston: ["stroke"],
  watermotor: ["reverse"],
  airmotor: ["reverse"],
  airlauncher: ["threshold"],
  pressureswitch: ["threshold", "reverse"],
  inflatable: ["heatVent"],
  nozzle: ["strength"],
  tap: ["strength"],
};
const orient: Record<string, string> = {
  feeder: "Drop upward",
  airnozzle: "Reverse jet direction",
  cage: "Release through the floor",
  airlauncher: "Reverse launch direction",
  nozzle: "Reverse jet direction",
};
export function groupSettings(panel: HTMLElement, ps: Part[], id: number) {
  const p = ps[id],
    root = panel.querySelector<HTMLElement>(".partSettings")!;
  const advanced = root.querySelector("#advanced")!;
  const field = (key: string) =>
    root.querySelector<HTMLInputElement>("#" + key);
  const row = (key: string) => field(key)?.closest<HTMLElement>(".settingRow");
  const section = (name: string) => {
    const group = document.createElement("div");
    group.className = "propGroup";
    group.innerHTML = "<h3>" + name + "</h3>";
    return group;
  };
  const how = section("How it works"),
    look = section("Size and appearance"),
    place = section("Placement");
  for (const key of promote[p.kind] ?? [])
    if (row(key)) advanced.before(row(key)!);
  const first = [...root.children].filter((el) => el !== advanced);
  root.prepend(how, look, place);
  for (const el of first) {
    const key = el.querySelector("input[id], select[id]")?.id;
    if (key === "fixed" || key === "rest") place.append(el);
    else if (key === "width" || key === "height" || key === "paint")
      look.append(el);
    else how.append(el);
  }
  if (p.kind === "pump") {
    for (const key of ["startAt", "stopAt"])
      row(key)!.classList.add("fillLimit");
  }
  if (!how.querySelector("input,select")) how.remove();
  const name = (key: string, text: string) => {
    const input = field(key);
    if (input) {
      input.closest("label")!.firstChild!.textContent = text;
      const reset = row(key)!.querySelector("button")!;
      reset.title = "Restore " + text;
      reset.setAttribute("aria-label", reset.title);
    }
  };
  name("fixed", "Stay in place during Play");
  name("frozen", "Lock editing on the board");
  if (orient[p.kind]) name("flip", orient[p.kind]);
  if (p.kind === "winch") {
    name("reverse", "Pay out rope");
    how.querySelector("h3")!.after(row("spool")!, row("reverse")!);
  }
  if (p.kind === "motor") name("reverse", "Reverse rotation");
  if (p.kind === "battery")
    field("delay")!.closest("label")!.querySelector("span")!.textContent =
      "Runtime with one bulb (s)";
  const drive = ps.findIndex((q) =>
    q.links?.some((l) => l.type === "drive" && l.to === id),
  );
  if (p.kind === "winch" && drive >= 0) {
    how
      .querySelector("h3")!
      .insertAdjacentHTML(
        "afterend",
        "<p class=advice>" +
          partLabel(ps, drive) +
          " turns this winch. Change its speed to lift faster or slower. Built-in speed works when you remove the belt.</p>",
      );
  }
  if (p.kind === "pump") {
    const line = p.links?.find((l) => l.type === "tube" || l.type === "hose");
    const tank = line && ["tank", "basin"].includes(ps[line.to].kind);
    how.insertAdjacentHTML(
      "beforeend",
      '<p class="fillLimit advice">' +
        (tank
          ? "Auto-fill watches " + partLabel(ps, line.to) + "."
          : "For Auto-fill, connect this pump straight to a tank or pool with a tube or hose.") +
        "</p>",
    );
  }
  if (p.kind === "laser" || p.kind === "flashlight")
    row("paint")!.insertAdjacentHTML(
      "afterend",
      "<p>Paint changes the outside of the part. Light colour changes the beam.</p>",
    );
  if (!defs[p.kind].round)
    row("height")!.insertAdjacentHTML(
      "afterend",
      '<label>Keep proportions<input type="checkbox" data-proportions></label>',
    );
  const power = section("Power and movement");
  for (const key of ["currentLimit", "torque", "accel", "area"])
    if (advanced.contains(row(key) ?? null)) power.append(row(key)!);
  if (power.querySelector("input")) {
    advanced.querySelector("summary")!.after(power);
    if (row("area")) {
      const description = advanced.querySelector(":scope > p");
      if (description) power.append(description);
    }
  }
  const materials = section("Material"),
    orientation = section("Orientation and lock");
  advanced.append(materials, orientation);
  for (const key of ["rolling", "friction", "bounce", "weight"])
    if (advanced.contains(row(key) ?? null)) materials.append(row(key)!);
  for (const key of ["angle", "mirror", "flip", "frozen"])
    if (advanced.contains(row(key) ?? null)) orientation.append(row(key)!);
  if (!materials.querySelector("input")) materials.remove();
  const info: Record<string, string> = {
    torque: "More torque helps the motor turn a heavier load.",
    accel: "Increase acceleration to reach full speed sooner.",
    rolling: "More drag makes rolling parts slow down sooner.",
    currentLimit:
      "If a motor stops under a heavy load, try raising Maximum current.",
  };
  for (const [key, text] of Object.entries(info))
    row(key)?.insertAdjacentHTML("afterend", "<p>" + text + "</p>");
}
