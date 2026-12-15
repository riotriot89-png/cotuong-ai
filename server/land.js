import { receive } from "./trade.js";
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
export function manage(p, b, t, check, pay, work, need) {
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
    const o = { kind, x, y, turn, id: land.next };
    const error = placementError(land, o);
    check(!error, error);
    check(land.pieces.length < 400, "Đã đạt giới hạn 400 vật thể");
    if (kind === "bed") {
      const cells = plots(p);
      check(cells.length < 48, "Đã có 48 luống");
      o.cell = cells.length;
    }
    pay(catalog[kind][3]);
    if (kind === "bed") {
      p.plots = plots(p);
      p.plots.push({ stage: 0, ready: 0 });
    }
    land.pieces.push(o);
    land.next++;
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
      !["house", "bed"].includes(o.kind),
      "Chỉ có thể di chuyển nhà và luống",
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
  const recipe = production[o.kind];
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
    o.until = t + seconds * 1000;
    return feed
      ? "Đã cho ăn"
      : o.kind === "hive"
        ? "Đã chăm ong"
        : "Đã chăm cây";
  }
  check(action === "pickup" && o.until && t >= o.until, "Chưa đến lúc thu");
  const total = o.upgraded ? Math.ceil(n * 1.5) : n;
  receive(p, item, total, o.cost);
  delete o.cost;
  delete o.until;
  return "Thu " + total + " " + produce[item];
}
