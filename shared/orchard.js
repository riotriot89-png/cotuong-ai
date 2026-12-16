// Name, tile footprint, cost, width and height of the painted sprite.
export const decor = {
  peach: ["Đào hồng", 1, 1, 3900, 131, 132],
  apricot: ["Mai vàng", 1, 1, 4200, 108, 108],
  bonsai: ["Tùng bonsai", 1, 1, 4800, 98, 100],
  bougain: ["Hoa giấy", 1, 1, 2600, 86, 85],
  bamboo: ["Khóm tre", 1, 1, 1900, 98, 123],
  lotus: ["Chậu sen", 1, 1, 1400, 78, 61],
  orchid: ["Lan tím", 1, 1, 1800, 76, 91],
  rose: ["Hồng bụi", 1, 1, 950, 75, 51],
  pavilion: ["Thủy đình", 3, 3, 16000, 203, 204],
  bench: ["Ghế gỗ", 2, 1, 1700, 110, 88],
  lantern: ["Đèn lồng", 1, 1, 1300, 68, 102],
  fountain: ["Hồ sen", 2, 2, 6500, 143, 129],
  wheel: ["Guồng nước", 2, 2, 8800, 137, 142],
  gate: ["Cổng nguyệt", 2, 1, 7600, 137, 136],
  slate: ["Đá lát", 1, 1, 400, 124, 72],
  arch: ["Cổng hoa", 2, 1, 4500, 121, 128],
};
export const spans = ["gate", "arch", "slate"];
export const fishStock = {
  // Name, quantity, seconds, feed quantity, feed type, reference price
  tilapia: ["Cá rô phi", 4, 85, 1, "corn", 4800],
  carp: ["Cá chép", 5, 155, 2, "wheat", 7150],
  snakehead: ["Cá lóc", 3, 145, 2, "corn", 9700],
  catfish: ["Cá trê", 5, 120, 2, "corn", 5500],
  redfish: ["Diêu hồng", 4, 135, 2, "wheat", 7900],
  koi: ["Cá koi", 2, 260, 3, "wheat", 26900],
  gourami: ["Cá sặc", 4, 65, 1, "corn", 3700],
  grasscarp: ["Cá trắm", 5, 165, 2, "cabbage", 7500],
  prawn: ["Tôm càng", 4, 210, 2, "wheat", 11900],
  crab: ["Cua đồng", 5, 180, 2, "potato", 8250],
};
export const bulkDecor = (kind) =>
  typeof kind === "string" &&
  (Object.hasOwn(decor, kind) || ["flowers", "path", "fence"].includes(kind));
