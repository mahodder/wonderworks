import { shelfPreview } from "./shelf-preview.ts";
import { defs } from "./registry.ts";
import { icon } from "./icons.ts";
import { tips } from "./guidance.ts";
import { data } from "./storage.ts";

const specimens: Record<string, string> = {
  Balls: "marble",
  Build: "crate",
  Machines: "gear",
  Power: "lamp",
  Effects: "cat",
  Toys: "train",
  Action: "rocket",
  Science: "planet",
};
export function catalogue(
  modal: HTMLDialogElement,
  images: Record<string, string>,
  save: () => void,
  readOnly = false,
) {
  modal.insertAdjacentHTML(
    "beforeend",
    `<div class="find">${icon("Search")}<input type="search" placeholder="Find a part…" aria-label="Search parts"></div><div class="filters"></div><div class="shelf"></div>`,
  );
  const find = modal.querySelector<HTMLElement>(".find")!;
  const input = find.querySelector("input")!;
  find.insertAdjacentHTML(
    "beforeend",
    '<span role="status" class="resultCount"></span>',
  );
  const count = find.querySelector(".resultCount")!;
  const heading = modal.querySelector("h2")!;
  heading.insertAdjacentHTML("afterbegin", icon("Library"));
  heading.after(find);
  const filters = modal.querySelector<HTMLElement>(".filters")!;
  const shelf = modal.querySelector<HTMLElement>(".shelf")!;
  shelf.classList.toggle("canChoose", !readOnly);
  shelfPreview(shelf);
  let group = "All";
  const groups = [
    "All",
    "Favorites",
    ...(data.recent.length ? ["Recent"] : []),
    ...new Set(Object.values(defs).map((d) => d.group)),
  ];
  const draw = () => {
    if (!filters.childElementCount)
      filters.innerHTML = groups
        .map(
          (g) =>
            `<button data-filter="${g}" aria-pressed="${group === g}" class="${group === g ? "on" : ""}">${specimens[g] ? `<img src="${images[specimens[g]]}" alt="">` : icon(g === "Favorites" ? "Star" : g === "Recent" ? "Clock" : "Grid2x2")}<span>${g}</span></button>`,
        )
        .join("");
    for (const button of filters.querySelectorAll("button")) {
      const selected = button.dataset.filter === group;
      button.classList.toggle("on", selected);
      button.setAttribute("aria-pressed", String(selected));
    }
    const terms = input.value.toLowerCase().trim().split(/\s+/);
    const keys = (group === "Recent" ? data.recent : Object.keys(defs)).filter(
      (k) => {
        const d = defs[k];
        if (
          group === "Favorites"
            ? !data.favorites.includes(k)
            : group !== "Recent" &&
              group !== "All" &&
              group !== d.group &&
              !(group === "Action" && k === "balloon")
        )
          return false;
        const haystack = [
          k,
          d.name,
          d.group,
          (
            {
              windturbine: "modern wind power renewable electricity generator windmill blades",
              controller:
                "robot robotics automation program sequence code computer",
              robot: "robotics automation programmable",
              watercontact:
                "rain splash water switch wet circuit bridge electricity",
              levelsensor: "float water high low automatic tank pool detector",
              tank: "water storage reservoir fill overflow drain weight tube hose",
              basin:
                "water storage reservoir tank fill overflow drain tube hose",
              drain: "water grate plumbing sink tube hose",
              tipper: "water tip pour spill weight tube hose",
              bucket: "water fill weight",
              ram: "water hydraulic piston ram push cylinder tube hose pressure",
              hydrolift:
                "water hydraulic lift jack elevator platform tube hose pressure",
              compressor: "air pneumatic pressure hose compressor",
              airtank: "air pneumatic pressure hose airtank",
              airvalve: "air pneumatic pressure hose airvalve",
              airsplit: "air pneumatic pressure hose airsplit",
              airnozzle: "air pneumatic pressure hose airnozzle",
              airpiston: "air pneumatic pressure hose airpiston",
              airmotor: "air pneumatic pressure hose airmotor",
              inflatable: "air pneumatic pressure hose inflatable",
              airlauncher: "air pneumatic pressure hose airlauncher",
              airwhistle: "air pneumatic pressure hose airwhistle",
              pressureswitch: "air pneumatic pressure hose pressureswitch",
              parcel: "factory sorting parcel delivery conveyor parcel",
              reader: "factory sorting parcel delivery conveyor reader",
              diverter: "factory sorting parcel delivery conveyor diverter",
              dispatch: "factory sorting parcel delivery conveyor dispatch",
              feeder: "factory sorting parcel delivery conveyor feeder",
              stamper: "factory sorting parcel delivery conveyor stamper",
              batch: "factory sorting parcel delivery conveyor batch",
              watermotor:
                "water turbine wheel hydraulic motor drive generator tube pressure",
              gauge: "water pressure meter hydraulic tube dial",
              pump: "water pressure hydraulic tube hose plumbing auto-fill automatic tank",
              nozzle: "water tube hose plumbing jet",
              elbow: "water tube hose plumbing bend",
              junction: "water tube hose plumbing split",
              tap: "water tube hose plumbing valve",
              funnel: "water tube hose plumbing collect",
              popgun: "revolver gun pistol",
              laser: "lazer optics",
              filter: "color optical",
              polarizer: "polariser polarizing optics",
              grating: "rainbow spectrum",
              combiner: "mix light colors colours",
              fibre: "fiber cable",
              flashlight: "torch",
              electro: "electric coil",
              tesla: "coil lightning",
              north: "positive pole",
              south: "negative pole",
              copper: "conductor metal",
              photocell: "light sensitive sensor",
              ammeter: "current meter",
              voltmeter: "voltage meter",
              colorsensor: "color sensor detector",
              planet: "orbit gravity",
              forcefield: "shield barrier",
              splitter: "laser splitter",
              wormhole: "worm hole portal",
              tnt: "plunger dynamite",
              glove: "punch",
              scissors: "cut rope",
              teapot: "steam",
            } as Record<string, string>
          )[k],
        ]
          .join(" ")
          .toLowerCase();
        return terms.every((word) => haystack.includes(word));
      },
    );
    count.textContent = keys.length + (keys.length === 1 ? " part" : " parts");
    shelf.innerHTML =
      keys
        .map((k) => {
          const d = defs[k],
            star = data.favorites.includes(k);
          return `<div class="tile"><button class="paper" data-sample="${k}" title="${tips[k] || d.name}" aria-label="${d.name}" data-act="${readOnly ? "info" : "choose"}:${k}"><span class="exhibit"><img draggable="false" src="${images[k]}" alt=""></span><span>${d.name}</span></button><button class="tileInfo" data-act="info:${k}" aria-label="Info about ${d.name}">${icon("Info")} Info</button><button data-fav="${k}" aria-pressed="${star}" aria-label="Favorite ${d.name}">${icon("Star")}</button></div>`;
        })
        .join("") ||
      "<p>" +
        (group === "Favorites" && !data.favorites.length
          ? "Tap the star beside a part to keep it here."
          : "No parts found. Try another name or category.") +
        "</p>";
  };
  filters.onclick = (e) => {
    const g = (e.target as HTMLElement).closest<HTMLElement>("[data-filter]")
      ?.dataset.filter;
    if (g) {
      group = g;
      draw();
      shelf.scrollTop = 0;
      filters.querySelector<HTMLButtonElement>("[aria-pressed=true]")!.focus();
    }
  };
  shelf.onclick = (e) => {
    const k = (e.target as HTMLElement).closest<HTMLElement>("[data-fav]")
      ?.dataset.fav;
    if (!k) return;
    if (data.favorites.includes(k))
      data.favorites = data.favorites.filter((id) => id !== k);
    else data.favorites.push(k);
    save();
    draw();
    shelf
      .querySelector<HTMLButtonElement>('[data-fav="' + k + '"]')
      ?.focus({ preventScroll: true });
  };
  input.oninput = () => {
    draw();
    shelf.scrollTop = 0;
  };
  input.onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      shelf.querySelector<HTMLButtonElement>("[data-act]")?.click();
    }
  };
  draw();
  input.focus();
}
