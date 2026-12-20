import {
  allParts,
  searchParts,
  connectionTip,
  categoryParts,
  quick,
  themes,
  sections,
  suggestion,
  namedCategory,
} from "./part-search.ts";

import { shelfPreview } from "./shelf-preview.ts";
import { defs } from "./registry.ts";
import { icon } from "./icons.ts";
import { tips } from "./guidance.ts";
import { data } from "./storage.ts";

export const newSearch = () => ({
  query: "",
  group: "All",
  scroll: 0,
  details: false,
});
export function toggleFavorite(k: string) {
  if (data.favorites.includes(k))
    data.favorites = data.favorites.filter((id) => id !== k);
  else data.favorites.push(k);
}
const specimens: Record<string, string> = {
  "Water Works": "tank",
  "Air Works": "compressor",
  "Factory Works": "parcel",
  Circuits: "battery",
  "Light & Colour": "prism",
  "Sound & Music": "drum",
  Robotics: "robot",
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
  state = newSearch(),
  allowed?: string[],
  left: (k: string) => number = () => Infinity,
) {
  modal.insertAdjacentHTML(
    "beforeend",
    `<div class="find">${icon("Search")}<input type="search" placeholder="Part or collection…" aria-label="Search parts"></div><div class="filters"></div><div class="shelf"></div>`,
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
  const detail = document.createElement("button");
  detail.textContent = "Details";
  detail.className = "detailsToggle";
  detail.setAttribute("aria-pressed", String(state.details));
  find.after(detail);
  const filters = modal.querySelector<HTMLElement>(".filters")!;
  const shelf = modal.querySelector<HTMLElement>(".shelf")!;
  shelf.classList.toggle("canChoose", !readOnly);
  shelf.classList.toggle("described", state.details);
  shelfPreview(shelf);
  detail.onclick = () => {
    const open = shelf.classList.toggle("described");
    state.details = open;
    detail.setAttribute("aria-pressed", String(open));
  };
  input.value = state.query;
  let group = state.group;
  let active = 0;

  shelf.addEventListener("scroll", () => {
    if (modal.open && shelf.isConnected) state.scroll = shelf.scrollTop;
  });
  const help = document.createElement("div");
  help.className = "findHelp";
  help.setAttribute("role", "status");
  shelf.before(help);
  function highlight() {
    const tiles = shelf.querySelectorAll<HTMLElement>("[data-sample]:enabled");
    shelf.querySelector(".firstMatch")?.classList.remove("firstMatch");
    const tile = tiles[active];
    if (tile && (input.value.trim() || active))
      tile.classList.add("firstMatch");
  }
  const pool = allowed ?? allParts;
  const stock = new Set(pool);
  const rows: [string, string[]][] = [
    ["Quick access", allowed ? ["All"] : quick],
    ...sections,
  ];
  const inGroup = (g: string) =>
    categoryParts(g, data).filter((k) => stock.has(k));
  for (const [label, groups] of rows) {
    const visible = groups.filter((g) => !allowed || inGroup(g).length);
    if (!visible.length) continue;
    const buttons = visible
      .map((g) => {
        const sample = specimens[g];
        const picture = sample
          ? `<img src="${images[stock.has(sample) ? sample : inGroup(g)[0]]}" alt="">`
          : icon(
              g === "Favorites" ? "Star" : g === "Recent" ? "Clock" : "Grid2x2",
            );
        return `<button data-filter="${g}">${picture}<span>${g}</span></button>`;
      })
      .join("");
    filters.insertAdjacentHTML(
      "beforeend",
      `<div role="group" aria-label="${label}" class="filterRow"><strong>${label}</strong>${buttons}</div>`,
    );
  }
  const buttons = Array.from(
    filters.querySelectorAll<HTMLButtonElement>("[data-filter]"),
  );
  if (!buttons.some((b) => b.dataset.filter === group)) group = "All";
  const draw = () => {
    const q = input.value.trim();
    const results = searchParts(q, pool);
    const found = new Set(results);
    for (const button of buttons) {
      const name = button.dataset.filter!;
      const selected = name === group;
      const total = inGroup(name).filter((k) => found.has(k)).length;
      button.classList.toggle("on", selected);
      button.setAttribute("aria-pressed", String(selected));
      button.dataset.count = String(total);
      button.setAttribute(
        "aria-label",
        name + " · " + total + (total === 1 ? " part" : " parts"),
      );
    }
    if (state.query !== input.value || state.group !== group) state.scroll = 0;
    state.group = group;
    state.query = input.value;
    const keys = group === "All" ? results : searchParts(q, inGroup(group));
    const tip = allowed ? undefined : connectionTip(input.value);
    help.textContent = tip ? "Connection · " + tip : "";
    const offer = (label: string, next: string, query: string) => {
      const button = document.createElement("button");
      button.textContent = label;
      button.onclick = () => {
        group = next;
        input.value = query;
        draw();
        shelf.scrollTop = 0;
        input.focus();
      };
      help.append(button);
    };
    help.classList.toggle("noMatches", !keys.length && !tip);
    if (!keys.length && !tip) {
      if (!q) {
        help.textContent =
          group === "Favorites"
            ? "Tap a star beside a part to keep it here."
            : "Place a part to add it to Recent.";
        offer("Browse all", "All", "");
      } else if (results.length) {
        help.textContent = "No matches in " + group + ".";
        const picture = document.createElement("img");
        picture.src = images[results[0]];
        picture.alt = "";
        help.prepend(picture);
        offer("Search all · " + defs[results[0]].name, "All", q);
        const best =
          namedCategory(q) ??
          themes.find((g) => categoryParts(g).includes(results[0])) ??
          defs[results[0]].group;
        offer("Try " + best, best, q);
      } else {
        const guess = suggestion(q, pool);
        help.textContent = allowed
          ? "No matches in these supplies."
          : "No matches. Try a shorter name.";
        if (guess) offer("Try " + guess, "All", guess);
        offer("Clear search", group, "");
      }
    }
    active = tip ? -1 : 0;
    count.textContent = keys.length + (keys.length === 1 ? " part" : " parts");
    shelf.innerHTML = keys
      .map((k) => {
        const d = defs[k],
          star = data.favorites.includes(k);
        return `<div class="tile"><button class="paper" data-sample="${k}" ${left(k) <= 0 ? "disabled" : ""} title="${tips[k] || d.name}" aria-label="${d.name}" data-act="${readOnly ? "info" : "choose"}:${k}"><span class="exhibit"><img draggable="false" src="${images[k]}" alt=""></span><span class="tileLabel">${d.name}${allowed ? " ×" + left(k) : ""}</span><small>${tips[k].split(/[.!?] /)[0]}</small></button><button class="tileInfo" data-act="info:${k}" aria-label="Info about ${d.name}">${icon("Info")} Info</button>${allowed ? "" : `<button data-fav="${k}" aria-pressed="${star}" aria-label="Favorite ${d.name}">${icon("Star")}</button>`}</div>`;
      })
      .join("");
    highlight();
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
    toggleFavorite(k);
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
    const results = shelf.querySelectorAll<HTMLButtonElement>(
      "[data-sample]:enabled",
    );
    if (results.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
      e.preventDefault();
      active =
        (active +
          (e.key === "ArrowDown" ? 1 : active === -1 ? 0 : -1) +
          results.length) %
        results.length;
      highlight();
      results[active].scrollIntoView({ block: "nearest" });
    }
    if (e.key === "Enter" && !e.isComposing) {
      e.preventDefault();
      if (active < 0) {
        help.scrollIntoView({ block: "nearest" });
        return;
      }
      if (!results.length) help.querySelector("button")?.focus();
      else results[active]?.click();
    }
  };
  draw();
  input.focus();
  input.select();
  shelf.scrollTop = state.scroll;
}
