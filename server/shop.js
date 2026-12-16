import { rides, frames, plates, rideArt } from "../shared/life.js";
import { wear, groups, goals, owns, progress } from "../shared/shop.js";
const list = { ride: rides, ...wear, frame: frames, plate: plates };
const costs = [
  0, 5500, 22500, 18000, 28000, 12000, 9800, 35000, 44000, 56000, 62000, 75000,
  29500, 110000, 145000, 210000, 185000, 245000, 130000, 320000, 128000, 168000,
  160000, 260000, 420000,
];
const base = {};
for (const [type, names] of Object.entries(list)) {
  names.forEach((name, id) => {
    if (owns({}, type, id)) return;
    const n = type === "frame" ? id - 3 : id;
    const price =
      type === "ride"
        ? costs[id]
        : wear[type]
          ? id * (type === "outfit" ? 6500 : 1550)
          : type === "frame"
            ? n * 4200
            : n * 2200;
    const hidden =
      type === "ride"
        ? id > 16 || [9, 11, 14, 15].includes(id)
        : wear[type]
          ? id > 4
          : n > 10;
    let mode = hidden ? "hidden" : "sale",
      value = price;
    if (!hidden && type === "frame" && n === 1) {
      mode = "seasons";
      value = 5;
    }
    if (type === "plate" && n === 1) {
      mode = "free";
      value = 0;
    }
    if (type === "outfit" && id === 2) {
      mode = "casts";
      value = 10;
    }
    const art =
      type === "ride"
        ? rideArt(id)
        : wear[type]
          ? type + id
          : (type === "frame" ? "ring" : "banner") + id;
    const key = type + "-" + id;
    base[key] = {
      type,
      key,
      id,
      name,
      group: groups[type],
      art,
      price,
      mode,
      value,
    };
  });
}
export function inventory(w) {
  return Object.values(base).map((o) => ({ ...o, ...w.shop?.[o.key] }));
}
export function configure(w, b) {
  const { key, mode, value, revision } = b;
  if (
    typeof key !== "string" ||
    !Object.hasOwn(base, key) ||
    typeof mode !== "string" ||
    !Object.hasOwn(goals, mode) ||
    !Number.isSafeInteger(value) ||
    (["free", "hidden"].includes(mode)
      ? value !== 0
      : value < 1 || value > 999999999)
  )
    return { error: "Kiểm tra món và điều kiện", skipWrite: true };
  if (revision !== (w.shopRevision ?? 0))
    return { error: "Danh mục vừa đổi, hãy làm mới", skipWrite: true };
  w.shop ??= {};
  w.shop[key] = { mode, value };
  w.shopRevision = revision + 1;
  return { revision: w.shopRevision };
}
export function storefront(w, player) {
  return Object.fromEntries(
    inventory(w)
      .filter(
        (o) => o.mode !== "hidden" && (!player || !owns(player, o.type, o.id)),
      )
      .map(({ key, mode, value }) => [key, { mode, value }]),
  );
}
export function remember(p) {
  p.owned ??= [];
  for (const type of Object.keys(groups)) {
    const id = p[type];
    if (id && !owns({ owned: p.owned }, type, id))
      p.owned.push(type + "-" + id);
  }
}
export function acquire(w, p, b, check) {
  const o = inventory(w).find((o) => o.key === b.key);
  check(
    o && o.mode !== "hidden" && o.mode === b.mode && o.value === b.value,
    "Shop vừa thay đổi, hãy xem lại",
  );
  check(!owns(p, o.type, o.id), "Đã sở hữu");
  if (o.mode === "sale") {
    check(p.money >= o.value, "Không đủ Xu");
    p.money -= o.value;
  } else if (o.mode !== "free")
    check(progress(p, o.mode) >= o.value, "Chưa đạt điều kiện");
  remember(p);
  p.owned.push(o.key);
  return "Đã nhận " + o.name;
}
