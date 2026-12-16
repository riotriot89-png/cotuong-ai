import { fees, villaPrice } from "./seasons.js";
import { catalog, expansion, initialLand } from "./land.js";
export const rides = [
  "Đi bộ",
  "Xe đạp",
  "Xe Cub",
  "Ba gác",
  "Máy kéo",
  "Xuồng ba lá",
  "Trâu đồng",
  "Dream nâu",
  "Wave xanh",
  "Vespa vàng",
  "Vision đỏ",
  "Exciter",
  "Xe điện",
  "Xe đô thị",
  "Sedan trắng",
  "SUV rừng",
  "Bán tải",
  "Nhà di động",
  "Xe chở rơm",
  "Mui trần",
  "Xe chở cam",
  "Xe kem",
  "Taxi",
  "Jeep",
  "Xe cổ",
];
export const rideArt = (id, model) => "ride" + id + (id >= 13 ? "" : model);
export const rideSpeed = [
  1, 1.22, 1.39, 1.28, 1.16, 1, 1.12, 1.36, 1.42, 1.34, 1.4, 1.52, 1.31, 1.4,
  1.5, 1.44, 1.37, 1.31, 1.29, 1.51, 1.34, 1.29, 1.46, 1.44, 1.47,
];
export const pets = ["Không nuôi", "Chó Vàng", "Mèo Tam Thể"];
export const titles = [
  "Người về quê",
  "Bạn nhà nông",
  "Chủ vườn",
  "Người giữ mùa",
  "Cần thủ",
  "Thương gia",
];
export const rares = ["Kim Vĩ", "Ngọc Long", "Tinh Vân", "Hỏa Long"];
export const frames = [
  "Mộc",
  "Nắng mật",
  "Ngọc bích",
  "Đào phai",
  "Mùa vàng",
  "Rồng ngọc",
  "Hoa đào",
  "Thiên vũ",
  "Phượng lửa",
  "Tinh tú",
  "Hải châu",
  "Nhật quang",
  "Trúc xanh",
  "Dạ vũ",
  "Song ngư",
  "Sen hồng",
  "Mãnh hổ",
  "Thỏ ngọc",
  "Lôi vân",
  "Tết đỏ",
  "Sói trăng",
  "Hồ điệp",
  "Bạch long",
  "Khổng tước",
];
export const plates = ["Không viền", ...frames.slice(4)];
frames.push(
  "Dâu ngọt",
  "Cá heo",
  "Mật ong",
  "Táo đỏ",
  "Mèo trăng",
  "Cáo thu",
  "Tử đằng",
  "Ếch sen",
);
export const age = (p, t) =>
  1 +
  Math.max(
    0,
    Math.floor((t - (p.born ?? p.history?.at(-1)?.t ?? t)) / 86400000),
  );
export const tree = (p, t) => [3, 7, 30].filter((n) => age(p, t) >= n).length;
export function stats(p, t) {
  const land = p.land ?? initialLand();
  let worth = p.money + (p.mill ? 165000 : 0);
  for (const piece of land.pieces) {
    const price = catalog[piece.kind][3];
    worth += price;
    if (piece.upgraded) worth += piece.kind === "cottage" ? villaPrice : price;
    if (piece.kind === "warehouse")
      worth += fees.slice(1, piece.level || 1).reduce((a, b) => a + b, 0);
  }
  for (let size = 24; size < land.size; size += 4) worth += expansion(size);
  const days = age(p, t),
    fish = (p.album ?? []).reduce((a, b) => a + b, 0),
    sales = p.sales || 0,
    hearts = p.hearts?.length || 0;
  const badges = [
    true,
    !!p.helps,
    land.size > 24,
    (p.seasons ?? p.harvests) >= 5,
    fish > 0,
    sales >= 50000,
  ];
  return { worth, days, fish, sales, hearts, badges };
}
export function ranking(list, key) {
  const ordered = list
    .filter((o) => o[key] > 0)
    .sort(
      (a, b) =>
        b[key] - a[key] ||
        a.name.localeCompare(b.name, "vi") ||
        a.id.localeCompare(b.id),
    );
  let rank = 0;
  return ordered.map((o, i) => {
    if (!i || o[key] !== ordered[i - 1][key]) rank = i + 1;
    return { ...o, rank };
  });
}
export function canFeed(o) {
  return (
    !o.stored &&
    ["coop", "barn", "sty", "duckpond", "goatpen", "hutch"].includes(o.kind) &&
    !o.until
  );
}
