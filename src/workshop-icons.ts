// Small enamel inlays share the same 24-unit grid as the line icons.
const faces: Record<string, string> = {
  House:
    '<path fill="#ffdc91" d="M4 10v11h16V10"/><path fill="#ef7542" d="m1 10 11-9 11 9-2 3-9-7-9 7Z"/><path fill="#40b8af" d="M9 21v-7h6v7Z"/>',
  Hammer:
    '<path fill="#e89245" d="m2 18 12-12 4 4L6 22Z"/><path fill="#c3e4e4" d="m7 5 4-3 4 1 8 8-5 5-3-3 1-2-5-5Z"/><path stroke="#fff9d9" d="m14 5 4 4"/>',
  Save: '<path fill="#51bdb4" d="M3 2h14l4 4v16H3Z"/><path fill="#ffdfa1" d="M7 2h9v7H7Z"/><path fill="#fff6d5" d="M7 21v-8h10v8Z"/><path d="M13 4v3M10 16h4"/>',
  Magnet:
    '<path fill="#ff6b53" d="M2 3h6v10a4 4 0 0 0 8 0V3h6v10a10 10 0 0 1-20 0Z"/><path fill="#d3eeec" d="M2 3h6v5H2Zm14 0h6v5h-6Z"/><path stroke="#ffdb77" d="m12 2-2 4h4l-2 4"/>',
  Pencil:
    '<path fill="#ffd060" d="M2 22l2-7L18 1l5 5L9 20Z"/><path fill="#ff7c68" d="m15 4 3-3 5 5-3 3Z"/><path fill="#ffe8c8" d="m2 22 2-7 5 5Z"/><path d="m7 16 10-10"/>',
  Search:
    '<path stroke-width="7" d="m15 15 6 6"/><path stroke="#d97c37" stroke-width="4" d="m15 15 6 6"/><circle fill="#ffcf60" cx="10" cy="10" r="9"/><circle fill="#6dd5d4" cx="10" cy="10" r="6"/><path stroke="white" d="M7 10q0-3 3-3"/>',
  Play: '<path fill="#155655" stroke="#113536" d="M5 3Q5 1 7 2L21 11Q22 12 21 13L7 22Q5 23 5 21Z"/><path stroke="#72d7b3" d="M8 6l8 5"/>',
  Pause:
    '<rect fill="#215554" x="4" y="3" width="6" height="18" rx="2"/><rect fill="#215554" x="14" y="3" width="6" height="18" rx="2"/>',
  FolderOpen:
    '<path fill="#df7739" d="M2 20V3h8l3 3h8v14Z"/><path fill="#fff6ce" d="M5 6h12v10H5Z"/><path fill="#ffbf45" d="m2 20 4-10h17l-4 10Z"/>',
  Trophy:
    '<path fill="none" stroke="#653919" stroke-width="3" d="M6 5H2q0 8 7 8m9-8h4q0 8-7 8"/><path fill="#ffc539" d="M5 2h14q0 12-5 13v3h4v4H6v-4h4v-3Q5 14 5 2Z"/><path stroke="#fff5ae" d="M8 5q0 5 2 6"/>',
  Puzzle:
    '<path fill="#fccc59" d="M3 4h6a3 3 0 1 1 6 0h5v6a3 3 0 1 1 0 6v5h-6a3 3 0 1 0-6 0H3v-6a3 3 0 1 0 0-6Z"/><path stroke="#fff7bf" d="M6 6h5"/>',
  Library:
    '<path fill="#ffcc63" d="M2 3h6v18H2Z"/><path fill="#76dbce" d="M8 5h5v16H8Z"/><path fill="#fa7953" d="m13 4 5-1 4 17-5 1Z"/><path d="M3 8h4m2 9h3m5-2 3-1"/>',
};
export function workshopIcon(key: string) {
  const face = faces[key];
  return face
    ? `<svg class="inlay" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#3b271d" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">${face}</svg>`
    : undefined;
}
