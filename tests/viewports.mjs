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

// Campaign levels, challenges, examples and legacy machines use a 1000 × 600 world.
export function creativeScale({ width, height }) {
  return boardLayout(width, height, 1000, 600).z;
}

// Measure the painted rails independently of the camera implementation.
export async function checkFit(page, ratio) {
  await page.waitForFunction((ratio) => {
    const wood = document.querySelector("#scenery").getBoundingClientRect();
    const box = document.querySelector("#field canvas").getBoundingClientRect();
    const w = (wood.width * 3226) / 3840,
      h = (wood.height * 2000) / 2160;
    return (
      Math.abs(w / h - ratio) < 0.002 &&
      Math.abs(
        w - Math.min(box.width * 0.96, ((box.height * 2000) / 2160) * ratio),
      ) < 1.5
    );
  }, ratio);
}
