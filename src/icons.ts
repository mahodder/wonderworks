import { workshopIcon } from "./workshop-icons.ts";
import {
  Ellipsis,
  Eraser,
  StepBack,
  Target,
  Clapperboard,
  Hammer,
  Search,
  Repeat,
  Route,
  Cable,
  Link,
  Group,
  Ungroup,
  Library,
  Trophy,
  Share2,
  Download,
  Upload,
  UserRound,
  RefreshCw,
  Lock,
  Unlock,
  Layers,
  Puzzle,
  FolderOpen,
  Cog,
  Volume2,
  VolumeX,
  Clock,
  ChevronRight,
  ChevronLeft,
  Lightbulb,
  House,
  Undo2,
  Redo2,
  Save,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Trash2,
  Copy,
  Pin,
  PinOff,
  RotateCw,
  X,
  Maximize,
  Minimize,
  Grid2x2,
  Magnet,
  ChevronUp,
  ChevronDown,
  CircleHelp,
  Info,
  Star,
  Plus,
  Pencil,
  Settings,
  Move,
  SlidersHorizontal,
  Boxes,
  Rabbit,
  Snail,
  BookOpen,
} from "lucide";
const icons = {
  Move,
  Ellipsis,
  Eraser,
  StepBack,
  Target,
  Clapperboard,
  Hammer,
  Search,
  Repeat,
  Route,
  Cable,
  Link,
  Group,
  Ungroup,
  Library,
  Trophy,
  Share2,
  Download,
  Upload,
  UserRound,
  RefreshCw,
  Lock,
  Unlock,
  Layers,
  Puzzle,
  FolderOpen,
  Cog,
  Volume2,
  VolumeX,
  Clock,
  ChevronRight,
  ChevronLeft,
  Lightbulb,
  House,
  Undo2,
  Redo2,
  Save,
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Trash2,
  Copy,
  Pin,
  PinOff,
  RotateCw,
  X,
  Maximize,
  Minimize,
  Grid2x2,
  Magnet,
  ChevronUp,
  ChevronDown,
  CircleHelp,
  Info,
  Star,
  Plus,
  Pencil,
  Settings,
  SlidersHorizontal,
  Boxes,
  Rabbit,
  Snail,
  BookOpen,
};
export function icon(key: keyof typeof icons) {
  return (
    workshopIcon(key) ??
    `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">${icons[
      key
    ]
      .map(
        ([tag, attrs]) =>
          "<" +
          tag +
          " " +
          Object.entries(attrs)
            .map(([k, v]) => k + '="' + v + '"')
            .join(" ") +
          "/>",
      )
      .join("")}</svg>`
  );
}
export function btn(
  action: string,
  symbol: keyof typeof icons,
  label: string,
  cls = "",
  text = false,
) {
  return `<button data-act="${action}" class="${cls}" title="${label}" aria-label="${label}">${icon(symbol)}${text ? "<span>" + label + "</span>" : ""}</button>`;
}
export function home(muted: boolean) {
  return `<div class="corner">${btn("book", "BookOpen", "Discovery Book", "bookLink paper", true)}${btn("mute", muted ? "VolumeX" : "Volume2", muted ? "Enable sound" : "Mute")}${btn("config", "Settings", "Settings")}</div>
 <div class="menuStack">
 <h1 aria-label="WonderWorks"><span>Wonder</span><span>W<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="currentColor" stroke="none">${Array.from({ length: 10 }, (_, i) => '<rect x="27" y="1" width="10" height="14" rx="2" transform="rotate(' + i * 36 + ' 32 32)"/>').join("")}<circle cx="32" cy="32" r="25"/><circle cx="32" cy="32" r="13" fill="#67351c"/><circle cx="32" cy="33" r="8" fill="#ffde7b"/><path d="M28 36L36 29" stroke="#98501c"/></g></svg>rks</span></h1>
 ${btn("creative", "Hammer", "Creative Workshop", "choice yellow", true)}
 ${btn("puzzles", "Puzzle", "Puzzle Workshop", "choice mint", true)}
 ${btn("challenges", "Trophy", "Invention Challenges", "choice challenge", true)}
 ${btn("saves", "FolderOpen", "My Creations", "choice paper", true)}
 ${btn("examples", "Lightbulb", "Example Machines", "link", true)}
 </div>${btn("help", "CircleHelp", "How to play", "help")}`;
}

export const esc = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
