import type { Save, Design } from "./storage.ts";
import { btn as b, esc } from "./icons.ts";
import { coverImage, nameEditor } from "./invention-view.ts";
export function galleryView(data: {
  saves: Save[];
  draft?: Design;
  previous?: Design;
  older: Design[];
}) {
  return (
    (data.saves.length
      ? `<label>Show<select id="shelfFilter"><option value="all">All creations</option><option value="fav">Starred</option><option value="puzzle">My puzzles</option><option value="remix">Remixes</option>${Array.from(
          new Set(data.saves.map((s) => s.folder).filter(Boolean)),
        )
          .map(
            (f) => '<option value="f' + esc(f!) + '">' + esc(f!) + "</option>",
          )
          .join("")}</select></label>`
      : "") +
    (data.draft
      ? b("resume", "Pencil", "Continue draft", "wide mint", true)
      : "") +
    (data.previous
      ? b("recover", "RotateCcw", "Recover previous draft", "wide", true)
      : "") +
    (data.older.length
      ? b("recovery", "BookOpen", "Draft history", "wide", true)
      : "") +
    b("import", "Upload", "Import file or code", "wide", true) +
    data.saves
      .map(
        (s, i) =>
          `<div class="row" data-saved="${i}"><button style="min-width:0" class="wide" data-act="load:${i}"><img alt="" src="${coverImage(s)}"><span>${s.favorite ? "★ " : ""}${s.puzzle ? "Puzzle · " : ""}${esc(s.title)}</span></button>${b("manage:" + i, "Settings", "Manage creation")}</div>`,
      )
      .join("") +
    b("new", "Plus", "New creation", "wide paper", true)
  );
}
export function manageView(item: Save, i: number) {
  return (
    nameEditor(item) +
    b("rename:" + i, "Pencil", "Update name & picture", "wide", true) +
    '<div class="galleryTools">' +
    b("remix:" + i, "Layers", "Remix a copy", "wide mint", true) +
    b("share:" + i, "Share2", "Share", "wide paper", true) +
    b("previewSave:" + i, "Play", "Preview machine", "wide", true) +
    (item.parts.length
      ? b("keepKit:" + i, "Boxes", "Add to components", "wide", true)
      : "") +
    "</div>" +
    b(
      "favSave:" + i,
      "Star",
      item.favorite ? "Unstar" : "Star creation",
      "wide",
      true,
    ) +
    '<div class="row"><input type="text" id="folderName" maxlength="28" placeholder="Folder name" aria-label="Folder name" value="' +
    esc(item.folder ?? "") +
    '">' +
    b("folder:" + i, "FolderOpen", "Move", "mint", true) +
    "</div>" +
    b("clone:" + i, "Copy", "Duplicate", "wide", true) +
    b("remove:" + i, "Trash2", "Delete", "wide", true)
  );
}
export function filterGallery(
  modal: HTMLDialogElement,
  saves: Save[],
  value: string,
) {
  modal.querySelectorAll<HTMLElement>("[data-saved]").forEach((row) => {
    const s = saves[+row.dataset.saved!];
    row.hidden = !(
      value === "all" ||
      (value === "fav" && s.favorite) ||
      (value === "puzzle" && s.puzzle) ||
      (value === "remix" && s.remixOf) ||
      value === "f" + s.folder
    );
  });
}
