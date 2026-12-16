import { check, deliveryPay } from "./economy.js";
import { shareOfCost } from "../shared/trade.js";
const valid = (n) => Number.isSafeInteger(n) && n >= 0;

// Runs inside the storage transaction. A failed postcondition aborts the entire write.
export function safeguard(w, p, b, run) {
  const a = b.action,
    sale = a === "sell" || a === "order";
  const lot = a === "take" ? w.offers.find((o) => o.id === b.id) : null;
  const seller = lot ? w.users.find((o) => o.p.id === lot.owner)?.p : null;
  const neighbor =
    a === "social" ? w.users.find((o) => o.p.id === b.target)?.p : null;
  const neighborMoney = neighbor?.money;
  const money = p.money,
    version = p.version,
    other = seller?.money,
    sales = p.sales ?? 0;
  const refund = a === "returnSeed" ? (shareOfCost(p, "seed", 1) ?? 0) : 0;
  const item = sale ? b.item : a === "returnSeed" ? "seed" : "paddy";
  const quantity = typeof item === "string" ? p.items[item] : undefined;
  check(
    valid(money) && valid(sales) && valid(version) && version === b.version,
    "Dữ liệu đã đổi, hãy làm mới.",
  );
  if (a === "take")
    check(
      seller &&
        seller !== p &&
        valid(other) &&
        valid(lot.price) &&
        lot.price > 0,
      "Lô hàng không hợp lệ",
    );
  const msg = run();
  check(
    valid(p.money) &&
      valid(p.version) &&
      p.version > version &&
      Object.values(p.items).every(valid) &&
      valid(p.sales ?? 0),
    "Giao dịch không hợp lệ",
  );
  const delta = p.money - money;
  if (lot) {
    check(
      valid(seller.money) &&
        seller.money - other === lot.price &&
        delta === -lot.price &&
        p.items.paddy === (quantity ?? 0) + 6 &&
        !w.offers.includes(lot),
      "Chuyển Xu không hợp lệ",
    );
  } else if (a === "acquire") {
    check(
      delta === (b.mode === "sale" ? -b.value : 0) &&
        delta <= 0 &&
        p.owned.includes(b.key),
      "Sai giao dịch shop",
    );
  } else if (sale) {
    check(
      delta > 0 &&
        delta === b.unit * b.quantity &&
        quantity - p.items[item] === b.quantity,
      "Sai tiền bán hàng",
    );
  } else if (a === "returnSeed") {
    check(
      valid(refund) && delta === refund && quantity - p.items.seed === 1,
      "Sai tiền trả giống",
    );
  } else if (a === "deliver") {
    check(delta === deliveryPay && !p.shift, "Sai tiền giao hàng");
  } else if (["social", "appearance", "list", "cancel"].includes(a)) {
    check(
      delta === 0 && neighbor?.money === neighborMoney,
      "Không thể chuyển Xu",
    );
  } else check(delta <= 0, "Không thể ghi tăng Xu");
  check((p.sales ?? 0) === sales + (sale ? delta : 0), "Sai doanh thu");
  if (a === "sweep") {
    const rows = w.ledger.slice(-b.cells.length);
    check(
      rows.length === b.cells.length &&
        rows.every((row) => row[1] === p.id && row[2] === b.task) &&
        rows.reduce((sum, row) => sum + row[3], 0) === delta,
      "Sai sổ thu chi nhiều ô",
    );
  } else if (delta) {
    const row = w.ledger.at(-1);
    check(
      p.history[0]?.delta === delta &&
        row?.[1] === p.id &&
        row[2] === a &&
        row[3] === delta,
      "Sai sổ thu chi",
    );
  }
  return msg;
}
