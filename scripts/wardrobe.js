// Browser-only art tool. Run on the local Vite server, never from gameplay.
// Returns a WebP data URL for the catalogue and admin panel.
import { tailor } from "../src/tailor.js";
import { wear } from "../shared/shop.js";

export function swatch(part, id, model = "f") {
  if (!Object.hasOwn(wear, part) || !Number.isInteger(id) || !wear[part][id])
    throw Error("Unknown item");
  const src = document.createElement("canvas");
  src.width = src.height = 720;
  const c = src.getContext("2d");
  c.translate(360, 600);
  c.scale(5, 5);
  tailor(c, { [part]: id, model }, 0, 0, false, part);
  const pixels = c.getImageData(0, 0, 720, 720).data;
  let left = 720,
    top = 720,
    right = 0,
    bottom = 0;
  for (let i = 3; i < pixels.length; i += 4) {
    if (!pixels[i]) continue;
    const x = (i >> 2) % 720,
      y = Math.floor((i >> 2) / 720);
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x);
    bottom = Math.max(bottom, y);
  }
  if (left > right) throw Error("Empty item");
  const icon = document.createElement("canvas");
  icon.width = icon.height = 180;
  const size = Math.max(right - left, bottom - top) * 1.09;
  const ctx = icon.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(
    src,
    (left + right - size) / 2,
    (top + bottom - size) / 2,
    size,
    size,
    0,
    0,
    180,
    180,
  );
  return icon.toDataURL("image/webp", 1);
}
