import { defs } from "./registry.ts";
import { icon } from "./icons.ts";
import { data } from "./storage.ts";
import { tips } from "./guidance.ts";

export function catalogue(
  modal: HTMLDialogElement,
  images: Record<string, string>,
  save: () => void,
  readOnly = false,
) {
  modal.insertAdjacentHTML(
    "beforeend",
    `<div class="find">${icon("Search")}<input type="search" placeholder="Search ${Object.keys(defs).length} parts" aria-label="Search parts"></div><div class="filters"></div><div class="shelf"></div>`,
  );
  const input = modal.querySelector("input")!;
  const filters = modal.querySelector<HTMLElement>(".filters")!;
  const shelf = modal.querySelector<HTMLElement>(".shelf")!;
  shelf.classList.toggle("canChoose", !readOnly);
  let group = "All";
  const groups = [
    "All",
    "Favorites",
    ...(data.recent.length ? ["Recent"] : []),
    ...new Set(Object.values(defs).map((d) => d.group)),
  ];
  const draw = () => {
    filters.innerHTML = groups
      .map(
        (g) =>
          `<button data-filter="${g}" aria-pressed="${group === g}" class="${group === g ? "on" : ""}">${g}</button>`,
      )
      .join("");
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
              controller:
                "robot robotics automation program sequence code computer",
              robot: "robotics automation programmable",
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
    shelf.innerHTML =
      keys
        .map((k) => {
          const d = defs[k],
            star = data.favorites.includes(k);
          return `<div class="tile"><button class="paper" title="${tips[k] || d.name}" data-act="${readOnly ? "info" : "choose"}:${k}"><img src="${images[k]}" alt="">${d.name}</button><button class="tileInfo" data-act="info:${k}" aria-label="Info about ${d.name}">${icon("Info")} Info</button><button data-fav="${k}" aria-pressed="${star}" aria-label="Favorite ${d.name}">${icon("Star")}</button></div>`;
        })
        .join("") ||
      "<p>" +
        (group === "Favorites" && !data.favorites.length
          ? "Tap the star beside a part to keep it here."
          : "No parts found. Try another name or category.") +
        "</p>";
  };
  filters.onclick = (e) => {
    const g = (e.target as HTMLElement).dataset.filter;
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
