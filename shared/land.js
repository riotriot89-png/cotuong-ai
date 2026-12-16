import { decor, spans, fishStock } from "./orchard.js";
import { fees } from "./seasons.js";
export const edge = 96,
  unit = 72,
  gate = (edge / 2) * (edge + 1);
export const catalog = {
  bed: ["Luống mới", 2, 2, 12000],
  warehouse: ["Kho nông sản", 3, 2, fees[0]],
  cottage: ["Nhà vườn", 4, 3, 38000],
  path: ["Đường đá", 1, 1, 300],
  fence: ["Hàng rào", 1, 1, 500],
  flowers: ["Bồn hoa", 1, 1, 800],
  palm: ["Dừa", 1, 1, 1500],
  mango: ["Xoài", 1, 1, 5500],
  well: ["Giếng", 2, 2, 7500],
  pond: ["Ao cá", 3, 2, 14000],
  coop: ["Chuồng gà", 3, 2, 8500],
  barn: ["Chuồng bò", 4, 3, 24000],
  sty: ["Chuồng heo", 3, 3, 16500],
  goatpen: ["Chuồng dê", 3, 3, 21500],
  duckpond: ["Nhà vịt", 3, 2, 12000],
  hive: ["Thùng ong", 2, 2, 19500],
  hutch: ["Chuồng thỏ", 2, 2, 14500],
  house: ["Nhà ở", 4, 3, 0],
  ...Object.fromEntries(
    Object.entries(decor).map(([k, v]) => [k, v.slice(0, 4)]),
  ),
  mill: ["Xưởng xay", 3, 3, 0],
};
export const production = {
  mango: ["mango", 3, 240, 0],
  palm: ["coconut", 2, 300, 0],
  pond: ["fish", 3, 100, 1],
  coop: ["eggs", 5, 60, 1],
  barn: ["milk", 4, 100, 2],
  sty: ["compost", 3, 80, 1],
  goatpen: ["goatmilk", 4, 115, 2, "cabbage"],
  duckpond: ["duckegg", 5, 75, 1, "corn"],
  hive: ["honey", 2, 150, 0],
  hutch: ["wool", 3, 95, 2, "carrot"],
};
export const produce = {
  mango: "Xoài",
  coconut: "Dừa",
  fish: "Cá",
  ...Object.fromEntries(Object.entries(fishStock).map(([k, v]) => [k, v[0]])),
  eggs: "Trứng",
  milk: "Sữa",
  compost: "Phân hữu cơ",
  goatmilk: "Sữa dê",
  duckegg: "Trứng vịt",
  honey: "Mật ong",
  wool: "Len thỏ",
};
export function initialLand() {
  const pieces = [];
  function add(kind, x, y, cell) {
    pieces.push({ id: pieces.length + 1, kind, x, y, turn: 0, cell });
  }
  for (let i = 0; i < 6; i++)
    add("bed", 14 + (i % 3) * 3, 21 + Math.floor(i / 3) * 3, i);
  add("house", 15, 16);
  add("coop", 23, 17);
  add("mango", 13, 18);
  add("palm", 22, 15);
  add("flowers", 15, 19);
  add("flowers", 18, 19);
  for (let i = 14; i < 27; i++) add("path", i, 20);
  for (let i = 13; i < 19; i++) add("fence", i, 14);
  add("duckpond", 21, 9);
  add("hutch", 9, 20);
  add("hive", 24, 29);
  return widen({ size: 24, pieces, next: pieces.length + 1 });
}
// Translate placed and stored objects from the previous coordinate systems.
// Never charge for, shrink or expand an existing lot during migration.
export const offset = (edge - 40) / 2;
export function widen(land) {
  if (land.edge === edge) return land;
  const shift = (edge - (land.edge ?? 40)) / 2;
  for (const o of land.pieces) {
    o.x += shift;
    o.y += shift;
  }
  land.edge = edge;
  return land;
}
export const expansion = (size) =>
  size === 16 ? 7500 : size === 20 ? 12500 : 15000 * ((size - 20) / 4) ** 2;
export function dimensions(o) {
  const [, w, h] = catalog[o.kind];
  return o.turn % 2 ? [h, w] : [w, h];
}
export function centerOf(o) {
  const [w, h] = dimensions(o);
  return [(o.x + w / 2) * unit, (o.y + h / 2) * unit];
}
export function inside(size, x, y) {
  const a = (edge - size) / 2;
  return x >= a && y >= a && x < edge - a && y < edge - a;
}
export function footprint(o) {
  const [w, h] = dimensions(o),
    cells = [];
  for (let i = 0; i < w; i++)
    for (let j = 0; j < h; j++) cells.push((o.y + j) * edge + o.x + i);
  return cells;
}
export function grid(land, skip) {
  const cells = Array(edge * edge).fill(null);
  for (const o of land.pieces)
    if (!o.stored && o.id !== skip) for (const n of footprint(o)) cells[n] = o;
  return cells;
}
export const passable = (o) =>
  !o || spans.includes(o.kind) || o.kind === "path" || o.kind === "flowers";
export function neighbors(n) {
  return [n - 1, n + 1, n - edge, n + edge].filter(
    (i) => i >= 0 && i < edge * edge && Math.abs((i % edge) - (n % edge)) <= 1,
  );
}
export function flood(size, cells, start = gate) {
  const prev = new Int16Array(edge * edge).fill(-1),
    queue = [start];
  prev[start] = start;
  for (let head = 0; head < queue.length; head++) {
    const n = queue[head];
    for (const j of neighbors(n))
      if (
        prev[j] === -1 &&
        inside(size, j % edge, Math.floor(j / edge)) &&
        passable(cells[j])
      ) {
        prev[j] = n;
        queue.push(j);
      }
  }
  return prev;
}
export function placementError(land, o) {
  if (![o.x, o.y, o.turn].every(Number.isInteger) || o.turn < 0 || o.turn > 1)
    return "Vị trí không hợp lệ";
  const [w, h] = dimensions(o);
  if (
    !inside(land.size, o.x, o.y) ||
    !inside(land.size, o.x + w - 1, o.y + h - 1)
  )
    return "Hãy mở rộng đất trước";
  const cells = grid(land, o.id);
  for (const n of footprint(o)) {
    if (cells[n]) return "Vị trí đã có công trình";
    if (n === gate && !passable(o)) return "Cần giữ lối vào nông trại";
    cells[n] = o;
  }
  const prev = flood(land.size, cells);
  for (const p of [
    ...land.pieces.filter((p) => !p.stored && p.id !== o.id),
    o,
  ]) {
    if (passable(p) || p.kind === "fence" || Object.hasOwn(decor, p.kind))
      continue;
    if (!footprint(p).some((n) => neighbors(n).some((i) => prev[i] !== -1)))
      return "Cần chừa lối đi đến " + catalog[p.kind][0];
  }
  return "";
}
