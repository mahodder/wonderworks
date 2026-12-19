// The 3840 × 2160 artwork has 307 px side cabinets and 80 px top/bottom rails.
export const usableWidth = 1 - (2 * 307) / 3840,
  usableHeight = 1 - (2 * 80) / 2160;
export function frameRatio(w: number, h: number) {
  return Math.max(
    0.4,
    Math.min(2.5, +((w * usableWidth) / (h * usableHeight)).toFixed(5)),
  );
}
export function dimensions(portrait = false, scale = 1, frame?: number) {
  const fitted = frame !== undefined && frame >= 0.4 && frame <= 2.5;
  const ratio = fitted ? Math.max(frame, 1 / frame) : 1000 / 600;
  const long = Math.max(1000, Math.round(600 * ratio)) * scale;
  const short = Math.max(600, Math.round(1000 / ratio)) * scale;
  return (fitted ? frame < 1 : portrait)
    ? { width: short, height: long }
    : { width: long, height: short };
}
export function miniView(portrait = false, scale = 1, frame?: number) {
  const { width, height } = dimensions(portrait, scale, frame);
  const z = Math.min(360 / width, 216 / height);
  return { z, x: (360 - width * z) / 2, y: (216 - height * z) / 2 };
}

// Scale the whole painted frame with the physics surface. During Play the
// tray's height becomes available, so crop the outer shelves before adding
// any surround. Keep both brass rails visible and one uniform world scale.
export function boardLayout(w: number, h: number, W: number, H: number) {
  // Fit every mode to its existing world, including fixed puzzle layouts.
  const z = Math.min((w * 0.96) / W, (h * usableHeight) / H);
  const innerWidth = W * z;
  const innerHeight = H * z;
  return {
    z,
    width: innerWidth / usableWidth,
    height: innerHeight / usableHeight,
    innerWidth,
    innerHeight,
  };
}
