import { allParts, searchParts, connectionTip } from "./part-search.ts";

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
  const groups = [
    "All",
    ...(allowed ? [] : ["Favorites"]),
    ...(!allowed && data.recent.length ? ["Recent"] : []),
    ...new Set((allowed ?? allParts).map((k) => defs[k].group)),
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
    if (state.query !== input.value || state.group !== group) state.scroll = 0;
    state.group = group;
    state.query = input.value;
    const pool = allowed ?? allParts;
    const keys = searchParts(
      input.value,
      group === "Recent"
        ? data.recent
        : pool.filter((k) =>
            group === "Favorites"
              ? data.favorites.includes(k)
              : group === "All" ||
                group === defs[k].group ||
                (group === "Action" && k === "balloon"),
          ),
    );
    const tip = allowed ? undefined : connectionTip(input.value);
    help.textContent = tip ? "Connection · " + tip : "";
    const matches =
      keys.length || !input.value.trim() ? [] : searchParts(input.value, pool);
    if (matches.length && group !== "All") {
      const recover = document.createElement("button");
      recover.textContent = "Search all · " + defs[matches[0]].name;
      recover.onclick = () => {
        group = "All";
        draw();
        shelf.scrollTop = 0;
        input.focus();
      };
      help.append(recover);
    }
    active = tip ? -1 : 0;
    count.textContent = keys.length + (keys.length === 1 ? " part" : " parts");
    shelf.innerHTML =
      keys
        .map((k) => {
          const d = defs[k],
            star = data.favorites.includes(k);
          return `<div class="tile"><button class="paper" data-sample="${k}" ${left(k) <= 0 ? "disabled" : ""} title="${tips[k] || d.name}" aria-label="${d.name}" data-act="${readOnly ? "info" : "choose"}:${k}"><span class="exhibit"><img draggable="false" src="${images[k]}" alt=""></span><span class="tileLabel">${d.name}${allowed ? " ×" + left(k) : ""}</span><small>${tips[k].split(/[.!?] /)[0]}</small></button><button class="tileInfo" data-act="info:${k}" aria-label="Info about ${d.name}">${icon("Info")} Info</button>${allowed ? "" : `<button data-fav="${k}" aria-pressed="${star}" aria-label="Favorite ${d.name}">${icon("Star")}</button>`}</div>`;
        })
        .join("") ||
      (help.childNodes.length
        ? ""
        : "<p>" +
          (group === "Favorites" && !data.favorites.length
            ? "Tap the star beside a part to keep it here."
            : "No parts found. Try another name or category.") +
          "</p>");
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
      results[active]?.click();
    }
  };
  draw();
  input.focus();
  input.select();
  shelf.scrollTop = state.scroll;
}
