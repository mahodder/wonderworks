import { defs } from "./registry.ts";
import {
  allParts,
  searchParts,
  sections,
  categoryParts,
} from "./part-search.ts";

export function supplies(images: Record<string, string>) {
  return `<div class="supplySearch"><input type="search" aria-label="Find supplies" placeholder="Find supplies"><select aria-label="Supply category"><option value="">All parts</option>${sections.map(([label, list]) => `<optgroup label="${label}">${list.map((g) => `<option>${g}</option>`).join("")}</optgroup>`).join("")}</select><button type="button" aria-pressed="false">Selected supplies</button></div>
<div class="supplySummary" role="status"></div>
<div class="stock">${[...allParts]
    .sort((a, b) => defs[a].name.localeCompare(defs[b].name))
    .map(
      (
        k,
      ) => `<div class="supplyRow"><img src="${images[k]}" alt=""><label for="stock-${k}">${defs[k].name}</label>
<button data-amount="-1" aria-label="Remove one ${defs[k].name}">−</button><input type="number" id="stock-${k}" data-stock="${k}" min="0" max="100" value="${k === "plank" ? 3 : 0}"><button data-amount="1" aria-label="Add one ${defs[k].name}">+</button></div>`,
    )
    .join("")}</div>`;
}
export function bindSupplies(modal: HTMLDialogElement) {
  const find = modal.querySelector<HTMLInputElement>(".supplySearch input")!;
  const group = modal.querySelector<HTMLSelectElement>(".supplySearch select")!;
  const toggle = modal.querySelector<HTMLButtonElement>(
    ".supplySearch button",
  )!;
  const stock = modal.querySelector<HTMLElement>(".stock")!;
  const summary = modal.querySelector<HTMLElement>(".supplySummary")!;
  const rows = new Map(
    Array.from(
      stock.querySelectorAll<HTMLInputElement>("[data-stock]"),
      (el) => [el.dataset.stock!, el],
    ),
  );
  let selected = false;
  function update(filter = false) {
    const chosen = Array.from(rows).filter(([, el]) => el.valueAsNumber > 0);
    summary.textContent = chosen.length
      ? chosen
          .slice(0, 3)
          .map(([k, el]) => defs[k].name + " ×" + el.value)
          .join(" · ") +
        (chosen.length > 3 ? " +" + (chosen.length - 3) + " more" : "")
      : "Choose at least one part below.";
    toggle.textContent = "Selected (" + chosen.length + ")";
    if (!filter) return;
    const pool = group.value
      ? categoryParts(group.value)
      : Array.from(rows.keys());
    const matches = searchParts(find.value, pool).filter(
      (k) => !selected || rows.get(k)!.valueAsNumber > 0,
    );
    for (const el of rows.values()) el.parentElement!.hidden = true;
    for (const k of matches) {
      const row = rows.get(k)!.parentElement!;
      row.hidden = false;
      stock.append(row);
    }
    if (!matches.length) {
      summary.textContent = "No parts match your search. ";
      const clear = document.createElement("button");
      clear.type = "button";
      clear.textContent = "Show all supplies";
      clear.onclick = () => {
        selected = false;
        toggle.setAttribute("aria-pressed", "false");
        find.value = group.value = "";
        update(true);
        find.focus();
      };
      summary.append(clear);
    }
    stock.scrollTop = 0;
  }
  stock.oninput = () => update();
  stock.onclick = (e) => {
    const button = (e.target as Element).closest<HTMLButtonElement>(
      "[data-amount]",
    );
    if (!button) return;
    const el = button.parentElement!.querySelector("input")!;
    el.value = String(
      Math.max(
        0,
        Math.min(100, (Number(el.value) || 0) + Number(button.dataset.amount)),
      ),
    );
    update();
  };
  group.onchange = () => update(true);
  find.oninput = () => update(true);
  toggle.onclick = () => {
    selected = !selected;
    toggle.setAttribute("aria-pressed", String(selected));
    find.value = group.value = "";
    update(true);
  };
  update();
}
