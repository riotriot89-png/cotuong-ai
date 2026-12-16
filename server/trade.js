import { fruit } from "../shared/rice.js";
import { fishStock } from "../shared/orchard.js";
import { buyers, goods, items, period, shareOfCost } from "../shared/trade.js";
// A shared cycle of lean and busy sessions, with independent bids per buyer.
// Orchard fruit shares a narrower price cycle so a higher tier always earns more per kg.
const cycle = [74, 108, 53, 24, 66, 97, 131, 80, 46, 95, 115, 64];
function hash(n) {
  let x = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}
function bid(item, id, turn) {
  const fresh = Object.hasOwn(fruit, item);
  const key = fresh ? items.indexOf("guava") : items.indexOf(item);
  const popular = buyers[id].likes.includes(item);
  const wave = cycle[(turn + key * 5) % cycle.length];
  const pulse = hash(turn * 64 + key * 3 + id);
  const ratio = Math.max(14, wave + (popular ? 8 : -9) + (pulse % 34) - 17);
  const limit = (popular ? 12 : 5) + ((pulse >>> 12) % 10);
  return {
    ratio: fresh ? Math.round(100 + (ratio - 90) * 0.45) : ratio,
    limit,
  };
}
export function market(p, prices, t) {
  const turn = Math.floor(t / period);
  const sold = p.trading?.turn === turn ? p.trading.sold : {};
  const quotes = {};
  for (const k of items) {
    quotes[k] = buyers.map((buyer, id) => {
      const { ratio, limit } = bid(k, id, turn);
      const unit = Math.max(50, Math.round((prices[k] * ratio) / 5000) * 50);
      return { unit, remaining: limit - (sold[k + id] || 0) };
    });
  }
  return {
    turn,
    until: (turn + 1) * period,
    quotes,
    orders: requests(p, turn, quotes),
  };
}
export function sell(w, p, b, t, prices, check, need) {
  const { item, quantity, buyer } = b;
  check(
    typeof item === "string" && Object.hasOwn(goods, item),
    "Mặt hàng không hợp lệ",
  );
  check(Number.isInteger(buyer) && buyers[buyer], "Chọn thương lái");
  const { turn, quotes } = market(p, prices, t);
  const quote = quotes[item][buyer];
  check(
    b.turn === turn && b.unit === quote.unit,
    "Giá đã đổi. Xem lại báo giá trước khi bán.",
  );
  check(
    Number.isSafeInteger(quantity) &&
      quantity > 0 &&
      quantity <= quote.remaining,
    "Số lượng vượt mức thu mua",
  );
  check(quantity <= p.items[item], "Không đủ hàng trong kho");
  const cost = shareOfCost(p, item, quantity);
  const amount = quote.unit * quantity;
  check(
    cost === null || amount >= cost || b.acceptLoss === true,
    "Xác nhận bán dưới giá vốn",
  );
  need(item, quantity);
  if (p.trading?.turn !== turn) p.trading = { turn, sold: {} };
  const key = item + buyer;
  p.trading.sold[key] = (p.trading.sold[key] || 0) + quantity;
  p.money += amount;
  if (item === "paddy" || item === "rice") {
    w.supply = prices.stock + quantity;
    w.last = t;
  }
  const margin = amount - cost;
  const result =
    cost === null
      ? "chưa rõ vốn"
      : margin === 0
        ? "hòa vốn"
        : (margin > 0 ? "lãi " : "lỗ ") +
          Math.abs(margin).toLocaleString("vi-VN") +
          " Xu";
  return (
    buyers[buyer].name +
    " mua " +
    quantity +
    " " +
    goods[item][1] +
    " " +
    goods[item][0].toLowerCase() +
    " · " +
    result
  );
}

// Keep integer Xu by assigning rounding differences to the remaining inventory.
// Legacy mixed lots keep an unknown cost until emptied.
export function receive(p, item, n, cost) {
  const old = p.items[item] || 0;
  p.basis ??= {};
  const prior = old ? p.basis[item] : 0;
  p.basis[item] = prior == null || cost == null ? null : prior + cost;
  p.items[item] = old + n;
}
export function consume(p, item, n) {
  const cost = shareOfCost(p, item, n);
  p.items[item] -= n;
  if (cost !== null) p.basis[item] -= cost;
  return cost;
}

// Each farm receives a stable basket for one session, independent of refreshes
// or inventory changes. The server recomputes the payout at delivery time.
function requests(p, turn, quotes) {
  let seed = turn;
  for (const ch of p.id || "") seed = hash(seed ^ ch.charCodeAt(0));
  const next = (n) => hash(++seed) % n;
  const pools = [
    ["paddy", "corn", "tomato", "carrot", "wheat"],
    ["paddy", "corn", "tomato", "carrot", "wheat"],
    ["fish", ...Object.keys(fishStock)],
    [
      "milk",
      "eggs",
      "mango",
      "goatmilk",
      "duckegg",
      "honey",
      "wool",
      "coconut",
      "compost",
    ],
    ["bread", "jam", "soup", "rice"],
    ["pumpkin", "cabbage", "eggplant", "potato", "strawberry", "watermelon"],
  ];
  const chosen = new Set();
  return pools.map((pool, index) => {
    const available = pool.filter((k) => !chosen.has(k)),
      item = available[next(available.length)];
    chosen.add(item);
    const quantity =
      1 +
      next(
        index === 2 || index === 4 || ["honey", "coconut"].includes(item)
          ? 2
          : 3,
      );
    const ref = Math.max(...quotes[item].map((q) => q.unit));
    const bonus = next(5) ? 6 + next(10) : 0;
    // A supply change can move a live bid. Keep the actual paid price on the receipt.
    const paid = p.filled?.turn === turn ? p.filled.units[index] : undefined;
    const done = paid !== undefined;
    const unit = paid ?? Math.round((ref * (100 + bonus)) / 100);
    next(8); // Keep later orders stable for sessions spanning the merchant change.
    return {
      index,
      item,
      quantity,
      bonus,
      ref,
      unit,
      done,
      customer: buyers.findIndex((b) => b.likes.includes(item)),
    };
  });
}
export function fulfill(p, b, w, t, rates, check, need) {
  const { turn, orders } = market(p, rates, t);
  check(
    b.turn === turn && Number.isInteger(b.index) && orders[b.index],
    "Đơn đã đổi",
  );
  const { item, quantity, unit, done } = orders[b.index];
  check(!done, "Đơn đã giao");
  check(
    b.item === item && b.quantity === quantity && b.unit === unit,
    "Giá đơn đã thay đổi",
  );
  check(p.items[item] >= quantity, "Chưa đủ hàng");
  const cost = shareOfCost(p, item, quantity);
  const total = unit * quantity;
  check(
    cost == null || cost <= total || b.acceptLoss === true,
    "Cần xác nhận bán lỗ",
  );
  need(item, quantity);
  p.money += total;
  if (p.filled?.turn !== turn) p.filled = { turn, units: {} };
  p.filled.units[b.index] = unit;
  if (item === "paddy" || item === "rice") {
    w.supply = rates.stock + quantity;
    w.last = t;
  }
  return (
    "Giao " +
    quantity +
    " " +
    goods[item][1] +
    " " +
    goods[item][0].toLowerCase() +
    " · " +
    (cost == null
      ? "chưa rõ vốn"
      : (total < cost ? "lỗ " : "lãi ") +
        Math.abs(total - cost).toLocaleString("vi-VN") +
        " Xu")
  );
}
