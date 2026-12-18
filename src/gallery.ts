import type { Cover } from "./inventions.ts";
import type { Save } from "./storage.ts";
export type GalleryAction =
  | { type: "rename"; value: string; cover?: Cover }
  | { type: "folder"; value: string }
  | { type: "favorite" | "delete" }
  | { type: "duplicate"; id: number };

// Indices always refer to the complete list, even in a filtered view.
export function editGallery(
  saves: readonly Save[],
  index: number,
  action: GalleryAction,
): Save[] | undefined {
  if (!Number.isInteger(index) || index < 0 || index >= saves.length) return;
  const item = saves[index];
  const next = saves.slice();
  switch (action.type) {
    case "delete":
      next.splice(index, 1);
      break;
    case "duplicate":
      next.unshift({
        ...structuredClone(item),
        id: action.id,
        title: item.title + " copy",
      });
      break;
    case "rename":
      next[index] = {
        ...item,
        title: action.value.trim() || item.title,
        ...(action.cover ? { cover: action.cover } : {}),
      };
      break;
    case "folder":
      next[index] = { ...item, folder: action.value.trim() };
      break;
    case "favorite":
      next[index] = { ...item, favorite: !item.favorite };
      break;
  }
  return next;
}
