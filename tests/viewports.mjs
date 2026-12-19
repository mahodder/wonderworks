import { boardLayout } from "../src/board.ts";
// CSS pixels. Keep tablet touch coverage in both orientations. Keyboard
// and mouse checks use laptop and desktop windows.
export const tablet = { width: 768, height: 1024 };
export const tabletWide = { width: tablet.height, height: tablet.width };
export const largeTablet = { width: 820, height: 1180 };
export const largeTabletWide = {
  width: largeTablet.height,
  height: largeTablet.width,
};
export const chromebook = { width: 1366, height: 768 };
export const desktop = { width: 1280, height: 800 };

// Examples and imported machines without a saved frame retain a 1000 × 600 world.
export function creativeScale({ width, height }) {
  return boardLayout(width, height, 1000, 600, true).z;
}
