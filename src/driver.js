import { seated } from "./tailor";
import { brush } from "./brush";
// Render width, saddle, grip, footrest and hubs in pixels of the cropped art.
const seats = [
  null,
  [97, 124, 67, 177, 39, 151, 163, 70, 165, 250, 165, 42],
  [95, 136, 83, 202, 61, 162, 169, 78, 166, 277, 170, 29],
  [120, 216, 124, 269, 94, 246, 184, 109, 215, 337, 209, 26],
  [110, 113, 86, 163, 71, 171, 142, 81, 179, 266, 204, 33],
  [130, 203, 100, 252, 57, 236, 135],
  [124, 146, 38, 203, 50, 159, 139],
  [94, 143, 77, 201, 55, 175, 174, 77, 176, 288, 178, 33],
  [96, 143, 91, 210, 59, 180, 185, 84, 181, 296, 182, 32],
  [94, 117, 83, 169, 64, 149, 172, 61, 193, 266, 198, 27],
  [96, 138, 101, 193, 59, 182, 190, 79, 201, 284, 200, 28],
  [96, 137, 84, 192, 50, 142, 174, 84, 177, 293, 174, 30],
  [95, 115, 60, 177, 27, 141, 157, 66, 174, 272, 177, 31],
];
export const hubs = seats.map((row) => {
  if (!row || row.length < 8) return null;
  const [w, , , , , , , ax, ay, bx, by, r] = row;
  return { w, ax, ay, bx, by, r };
});
export function openRide(c, sprite, p, t, moving) {
  const id = p.ride,
    [width, x, y, hx, hy, fx, fy] = seats[id];
  const scale = width / sprite.width,
    unit = id === 4 ? 0.72 : id === 5 ? 0.82 : 0.8;
  const height = scale * sprite.height;
  c.drawImage(sprite, -width / 2, -height, width, height);
  c.save();
  c.translate(x * scale - width / 2, y * scale - height - 2);
  c.scale(unit, unit);
  const pedal = id === 1 && moving ? 1 : 0;
  const stroke = id === 5 ? Math.sin(t / 430) : 0;
  const grip = {
    x: ((hx - x) * scale) / unit + stroke * 6,
    y: ((hy - y) * scale) / unit + 2 + stroke * 2,
  };
  const foot = {
    x: ((fx - x) * scale) / unit + pedal * Math.cos(t / 174) * 6,
    y: ((fy - y) * scale) / unit + pedal * Math.sin(t / 174) * 6,
  };
  if (id === 6) {
    const { line } = brush(c);
    const reins = "M" + grip.x + " " + grip.y + "Q44 26 71 13";
    line(reins, "#52271c", 2.5);
    line(reins, "#e6a42a", 1.2);
  }
  seated(c, p, t, {
    foot,
    grip,
    lean: id === 11 ? 0.28 : 0.15 + stroke * 0.15,
  });
  c.restore();
  if (id === 5) {
    c.save();
    c.beginPath();
    c.rect(-width / 2, -height * 0.34, width, height);
    c.clip();
    c.drawImage(sprite, -width / 2, -height, width, height);
    c.restore();
    c.save();
    c.translate(
      x * scale - width / 2 + grip.x * unit,
      y * scale - height - 2 + grip.y * unit,
    );
    c.scale(unit, unit);
    c.rotate(0.65 + stroke * 0.22);
    const { line } = brush(c);
    line("M0 2V58", "#53271b", 3.6);
    line("M0 2V58", "#daa458", 2.2);
    line("M0 43V63", "#693017", 7);
    line("M0 43V63", "#be7430", 5);
    c.restore();
  }
}
// Glass openings in a normalized 313 by 310 drawing space.
const windows = [
  [115, 43, 189, 123],
  [121, 29, 170, 99],
  [121, 42, 169, 108],
  [146, 75, 184, 126],
  [204, 128, 237, 160],
  [164, 117, 199, 147],
  [108, 72, 154, 154],
  [195, 124, 237, 162],
  [187, 148, 229, 185],
  [141, 133, 180, 165],
  [117, 100, 174, 165],
  [136, 131, 168, 157],
];
export function cabin(c, p, t, w, h) {
  const [left, top, right, bottom] = windows[p.ride - 13];
  const x = (left / 313 - 0.5) * w,
    y = (top / 310 - 1) * h;
  const width = ((right - left) * w) / 313,
    height = ((bottom - top) * h) / 310;
  const open = p.ride === 19;
  const scale = open ? 0.68 : Math.min((width + 3) / 49, height / 49);
  c.save();
  c.beginPath();
  if (open) c.rect(x - 24, y - 40, width + 32, height + 40);
  else {
    c.moveTo(x, y);
    c.lineTo(x + width * 0.64, y);
    c.quadraticCurveTo(x + width, y + height * 0.07, x + width, y + height);
    c.lineTo(x, y + height * 0.9);
  }
  c.clip();
  c.save();
  c.translate(x + width * 0.49, y + height * 0.5 + scale * 44);
  c.scale(scale, scale);
  seated(c, p, t, { cabin: true });
  c.restore();
  if (!open) {
    const tint = c.createLinearGradient(x, y, x + width, y + height);
    tint.addColorStop(0, "#ffc37e22");
    tint.addColorStop(0.38, "#ffffff41");
    tint.addColorStop(0.41, "#7fbdea11");
    tint.addColorStop(1, "#15344855");
    c.fillStyle = tint;
    c.fillRect(x, y, width, height);
  }
  c.restore();
}
