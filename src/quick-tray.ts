import { defs } from "./registry.ts";
import { collections } from "./part-search.ts";
import { btn as b } from "./icons.ts";

export const groups = [
  "All",
  "Favorites",
  "Recent",
  ...Object.keys(collections),
  "Balls",
  "Build",
  "Machines",
  "Power",
  "Effects",
  "Toys",
  "Action",
  "Science",
];
export function trayItems(
  keys: string[],
  stock: number[] | undefined,
  kind: string,
  images: Record<string, string>,
) {
  return (
    keys
      .map((k, i) => {
        const count = stock?.[i];
        return `<button class="part paper ${kind === k ? "on" : ""}" data-kind="${k}" aria-pressed="${kind === k}" ${count === 0 ? 'disabled title="Already placed. Move it or use Undo."' : ""}><img draggable="false" src="${images[k]}" alt=""><span>${defs[k].name.replace("Electromagnet", "Electro<wbr>magnet")}</span>${count === undefined ? "" : "<small>×" + count + "</small>"}</button>`;
      })
      .join("") ||
    b("browse", "Search", "Find parts to add here", "paper", true)
  );
}
export function bindPaging(footer: HTMLElement) {
  const row = footer.querySelector<HTMLElement>("#tray");
  if (!row) return;
  const prev = footer.querySelector<HTMLButtonElement>("[data-act=prev]")!;
  const next = footer.querySelector<HTMLButtonElement>("[data-act=next]")!;
  const sync = () => {
    prev.disabled = row.scrollLeft < 1;
    next.disabled = row.scrollLeft + row.clientWidth >= row.scrollWidth - 1;
  };
  const fit = () => {
    const find = footer.querySelector<HTMLElement>(".stockFind");
    if (find) find.hidden = true;
    prev.hidden = next.hidden = true;
    const min = window.innerWidth <= 1000 ? 74 : 92;
    row.style.setProperty("--tile-width", min + "px");
    const fits = row.scrollWidth <= row.clientWidth + 1;
    prev.hidden = next.hidden = fits;
    if (find) find.hidden = fits;
    const width = row.clientWidth - 6;
    const cards = Math.max(1, Math.floor((width + 4) / (min + 4)));
    row.style.setProperty(
      "--tile-width",
      Math.min(min + 19, Math.floor((width + 4) / cards) - 4) + "px",
    );
    sync();
  };
  row.onscroll = sync;
  fit();
}
export function pageParts(
  row: HTMLElement,
  direction: number,
  smooth: boolean,
) {
  const stride =
    row.children[1] instanceof HTMLElement
      ? row.children[1].offsetLeft - (row.children[0] as HTMLElement).offsetLeft
      : row.clientWidth;
  if (stride <= 0) return;
  const index =
    Math.round(row.scrollLeft / stride) +
    direction * Math.max(1, Math.floor(row.clientWidth / stride));
  row.scrollTo({ left: index * stride, behavior: smooth ? "smooth" : "auto" });
}
