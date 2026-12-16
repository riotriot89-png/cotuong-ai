import { orchardXP, awardXP } from "../shared/rice.js";
import { bulkDecor } from "../shared/orchard.js";
import { timing, jobAt } from "../shared/workers.js";
import { fees, villaPrice, fishTypes, pondRecipe } from "../shared/seasons.js";

import {
  edge,
  widen,
  catalog,
  initialLand,
  expansion,
  placementError,
  production,
  produce,
} from "../shared/land.js";
import { plots, crops } from "../shared/rice.js";
export const landActions = [
  "build",
  "relocate",
  "store",
  "expand",
  "tend",
  "pickup",
  "upgrade",
  "fertilize",
];
export function manage(p, b, t, check, pay, work, need, put) {
  const land = widen((p.land ??= initialLand()));
  const { action, x, y, turn = 0 } = b;
  if (action === "expand") {
    check(land.size < edge, "Đất đã mở tối đa");
    pay(expansion(land.size));
    land.size += 4;
    return "Mở đất lên " + land.size + " × " + land.size;
  }
  if (action === "build") {
    const { kind } = b;
    check(
      typeof kind === "string" &&
        Object.hasOwn(catalog, kind) &&
        catalog[kind][3] > 0,
      "Không thể mua công trình này",
    );
    if (["warehouse", "cottage"].includes(kind))
      check(
        !land.pieces.some((o) => o.kind === kind),
        "Công trình đã có, hãy chọn nâng cấp",
      );
    const count = b.count ?? 1;
    check(
      Number.isSafeInteger(count) &&
        count >= 1 &&
        count <= (bulkDecor(kind) ? 50 : 1),
      "Số lượng không hợp lệ",
    );
    const o = { kind, x, y, turn, id: land.next };
    if (kind === "warehouse") o.level = 1;
    const error = placementError(land, o);
    check(!error, error);
    check(
      land.pieces.length + count <= 1200 || kind === "warehouse",
      "Đã đạt giới hạn 1200 vật thể",
    );
    if (kind === "bed") {
      const cells = plots(p);
      check(cells.length < 96, "Đã có 96 luống");
      o.cell = cells.length;
    }
    pay(catalog[kind][3] * count);
    if (kind === "bed") {
      p.plots = plots(p);
      p.plots.push({ stage: 0, ready: 0 });
    }
    land.pieces.push(o);
    land.next++;
    for (let i = 1; i < count; i++)
      land.pieces.push({ ...o, id: land.next++, stored: true });
    if (count > 1)
      return (
        "Đã mua " + count + " · Còn " + (count - 1) + " trong kho xây dựng"
      );
    return "Đã đặt " + catalog[kind][0];
  }
  const o = land.pieces.find((o) => o.id === b.id);
  check(o, "Không tìm thấy vật thể");
  const name = o.kind === "bed" ? "luống " + (o.cell + 1) : catalog[o.kind][0];
  if (action === "relocate") {
    const error = placementError(land, { ...o, x, y, turn, stored: false });
    check(!error, error);
    Object.assign(o, { x, y, turn, stored: false });
    return "Đã đặt lại " + name;
  }
  check(!o.stored, "Vật thể đang ở trong kho");
  if (action === "store") {
    check(
      !["house", "bed", "warehouse", "cottage"].includes(o.kind),
      "Công trình này chỉ có thể dời",
    );
    check(!o.until, "Hãy thu sản phẩm trước");
    o.stored = true;
    return "Cất " + name + " vào kho";
  }
  if (action === "fertilize") {
    check(o.kind === "bed", "Chọn luống để bón phân");
    const cell = plots(p)[o.cell];
    check(
      cell.stage === 3 && cell.ready > t && !cell.fertilized,
      "Mỗi vụ chỉ bón một lần khi cây đang lớn",
    );
    const cost = need("compost", 1);
    cell.cost = cost == null || cell.cost == null ? null : cell.cost + cost;
    cell.fertilized = true;
    cell.ready = Math.max(t, cell.ready - 12000);
    return "Đã bón phân, rút ngắn 12 giây";
  }
  if (action === "upgrade" && o.kind === "warehouse") {
    const price = fees[o.level];
    check(price, "Kho đã đạt tối đa");
    pay(price);
    o.level++;
    return "Mở rộng kho · cấp " + o.level;
  }
  if (action === "upgrade" && o.kind === "cottage") {
    check(!o.upgraded, "Nhà đã đạt tối đa");
    pay(villaPrice);
    o.upgraded = true;
    return "Xây nhà lầu · chống ngập và bão";
  }
  let recipe = pondRecipe(o) || production[o.kind];
  if (action === "tend" && o.kind === "pond") {
    check(!o.until, "Ao đang nuôi cá");
    const species = b.species ?? "tilapia";
    check(
      typeof species === "string" && Object.hasOwn(fishTypes, species),
      "Giống cá không hợp lệ",
    );
    recipe = fishTypes[species];
  }
  check(recipe, "Công trình không sản xuất");
  const [item, n, seconds, feed, food = "corn"] = recipe;
  if (action === "upgrade") {
    check(!o.until, "Thu sản phẩm trước khi nâng cấp");
    check(!o.upgraded, "Đã nâng cấp");
    pay(catalog[o.kind][3]);
    o.upgraded = true;
    return "Nâng cấp " + name + " · thêm 50% sản lượng (làm tròn lên)";
  }
  if (action === "tend") {
    check(!o.until, "Đã bắt đầu lượt này");
    if (feed) {
      check(
        p.items[food] >= feed,
        "Cần " + feed + " kg " + crops[food].name.toLowerCase(),
      );
      o.cost = need(food, feed);
    } else o.cost = 0;
    work(5);
    o.duration = timing(p, t, seconds * 1000, jobAt(o.kind));
    o.until = t + o.duration;
    if (o.kind === "pond") {
      o.species = item;
      return "Thả " + produce[item].toLowerCase();
    }
    return feed
      ? "Đã cho ăn"
      : o.kind === "hive"
        ? "Đã chăm ong"
        : "Đã chăm cây";
  }
  check(action === "pickup" && o.until && t >= o.until, "Chưa đến lúc thu");
  const total = o.upgraded ? Math.ceil(n * 1.5) : n;
  put(item, total, o.cost);
  delete o.species;
  delete o.cost;
  delete o.until;
  delete o.duration;
  return (
    "Thu " +
    total +
    " " +
    produce[item] +
    (orchardXP[item] ? awardXP(p, orchardXP[item]) : "")
  );
}
