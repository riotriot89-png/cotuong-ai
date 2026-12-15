import { buyers, goods, items, period, shareOfCost } from "../shared/trade.js";
// A shared cycle of lean and busy sessions, with independent bids per buyer.
// Each product has a different phase. No mutable timer or background job.
const cycle = [74, 108, 53, 24, 66, 97, 131, 80, 46, 95, 115, 64];
function hash(n) {
  let x = Math.imul(n ^ (n >>> 16), 0x45d9f3b);
  x = Math.imul(x ^ (x >>> 16), 0x45d9f3b);
  return (x ^ (x >>> 16)) >>> 0;
}
function bid(item, id, turn) {
  const key = items.indexOf(item);
  const popular = buyers[id].likes.includes(item);
  const wave = cycle[(turn + key * 5) % cycle.length];
  const pulse = hash(turn * 64 + key * 3 + id);
  const ratio = Math.max(14, wave + (popular ? 8 : -9) + (pulse % 34) - 17);
  const limit = (popular ? 12 : 5) + ((pulse >>> 12) % 10);
  return { ratio, limit };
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
  return { turn, until: (turn + 1) * period, quotes };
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
