import { randomUUID } from "node:crypto";
export class Rule extends Error {}
export function check(ok, msg) {
  if (!ok) throw new Rule(msg);
}
export function newWorld() {
  return { users: [], supply: 0, last: 0, offers: [], ledger: [] };
}
export function player(name, coat, now) {
  return {
    id: randomUUID(),
    name,
    coat,
    money: 35000,
    energy: 100,
    rest: now,
    items: { seed: 1, paddy: 0, rice: 0, fish: 0 },
    plot: 0,
    ready: 0,
    shift: null,
    mill: false,
    staff: false,
    batch: 0,
    harvests: 0,
    version: 0,
    place: "",
    at: 0,
    history: [],
  };
}
export function prices(w, t) {
  const stock = Math.max(0, w.supply - Math.floor((t - w.last) / 60000));
  return {
    paddy: Math.max(2200, 4800 - stock * 50),
    rice: Math.max(11500, 17300 - stock * 70),
    fish: 7200 + (Math.floor(t / 120000) % 5) * 400,
    stock,
  };
}
export function stamina(p, t) {
  return Math.min(100, p.energy + Math.floor((t - p.rest) / 5000));
}
const places = {
  home: ["sleep", "open", "hire", "mill", "collect"],
  field: ["hoe", "sow", "water", "harvest"],
  dock: ["shift", "fish", "catch"],
  market: ["deliver", "seed", "sell", "list", "take", "cancel"],
};
function log(p, t, msg, delta) {
  p.history.unshift({ t, msg, delta });
  p.history.length = Math.min(p.history.length, 20);
  p.version++;
}
export function act(w, p, b, t) {
  const a = b.action,
    i = p.items,
    start = p.money,
    price = prices(w, t);
  check(b.version === p.version, "Dữ liệu đã đổi, hãy làm mới.");
  const site = Object.keys(places).find((k) => places[k].includes(a));
  check(site, "Thao tác không hợp lệ");
  check(
    t - p.at >= (site === p.place ? 350 : 1800),
    "Chưa đủ thời gian di chuyển",
  );
  p.energy = stamina(p, t);
  p.rest = t;
  function pay(amount) {
    check(p.money >= amount, "Không đủ tiền");
    p.money -= amount;
  }
  function work(n) {
    check(p.energy >= n, "Hãy về nhà nghỉ ngơi");
    p.energy -= n;
  }
  function need(item, n) {
    check(i[item] >= n, "Thiếu nguyên liệu");
    i[item] -= n;
  }
  let msg = "";
  switch (a) {
    case "sleep":
      check(p.energy < 100, "Đã đầy thể lực");
      p.energy = 100;
      msg = "Nghỉ ngơi tại nhà";
      break;
    case "shift":
    case "fish":
      check(!p.shift, "Đang có việc dở dang");
      work(12);
      p.shift = { type: a, end: t + (a === "fish" ? 18000 : 9000) };
      msg = a === "fish" ? "Thả lưới" : "Nhận kiện hàng ở bến";
      break;
    case "catch":
    case "deliver":
      check(
        p.shift?.type === (a === "catch" ? "fish" : "shift") &&
          t >= p.shift.end,
        "Chưa xong việc",
      );
      p.shift = null;
      if (a === "catch") {
        i.fish += 2;
        msg = "Kéo lưới được 2 cá";
      } else {
        p.money += 12500;
        msg = "Giao hàng tại chợ";
      }
      break;
    case "seed":
      pay(9000);
      i.seed++;
      msg = "Mua giống lúa";
      break;
    case "hoe":
      check(!p.plot, "Đất đã cuốc");
      work(8);
      p.plot = 1;
      msg = "Cuốc đất";
      break;
    case "sow":
      check(p.plot === 1, "Cần cuốc đất");
      need("seed", 1);
      work(5);
      p.plot = 2;
      msg = "Gieo lúa";
      break;
    case "water":
      check(p.plot === 2, "Cần gieo lúa");
      work(6);
      p.plot = 3;
      p.ready = t + 45000;
      msg = "Tưới ruộng";
      break;
    case "harvest":
      check(p.plot === 3 && t >= p.ready, "Lúa chưa chín");
      work(10);
      p.plot = p.ready = 0;
      {
        const n = 6 + Math.min(3, Math.floor(p.harvests++ / 5));
        i.paddy += n;
        msg = "Gặt " + n + " kg lúa";
      }
      break;
    case "open":
      check(!p.mill, "Đã có xưởng");
      pay(165000);
      p.mill = true;
      msg = "Mở xưởng xay xát";
      break;
    case "hire":
      check(p.mill && !p.staff && !p.batch, "Cần xưởng đang rảnh");
      pay(25000);
      p.staff = true;
      msg = "Tuyển thợ xay";
      break;
    case "mill":
      check(p.mill && !p.batch, "Xưởng chưa sẵn sàng");
      need("paddy", 6);
      pay(p.staff ? 9000 : 5000);
      work(p.staff ? 0 : 14);
      p.batch = t + (p.staff ? 12000 : 42000);
      msg = "Bắt đầu xay 6 kg lúa";
      break;
    case "collect":
      check(p.batch && t >= p.batch, "Chưa xay xong");
      i.rice += 4;
      p.batch = 0;
      msg = "Nhập kho 4 kg gạo";
      break;
    case "sell": {
      const k = b.item;
      check(["rice", "paddy", "fish"].includes(k), "Mặt hàng không hợp lệ");
      const n = i[k];
      check(n > 0, "Kho trống");
      need(k, n);
      p.money += n * price[k];
      if (k !== "fish") {
        w.supply = price.stock + n;
        w.last = t;
      }
      msg =
        "Bán " + n + " " + { rice: "kg gạo", paddy: "kg lúa", fish: "cá" }[k];
      break;
    }
    case "list":
      check(
        Number.isInteger(b.price) && b.price >= 12000 && b.price <= 60000,
        "Giá từ 12.000 đến 60.000 đồng",
      );
      check(!w.offers.some((o) => o.owner === p.id), "Đã có lô rao bán");
      need("paddy", 6);
      w.offers.push({
        id: randomUUID(),
        name: p.name,
        owner: p.id,
        price: b.price,
      });
      msg = "Ký gửi 6 kg lúa";
      break;
    case "take":
    case "cancel": {
      const o = w.offers.find((x) => x.id === b.id);
      check(o, "Lô này đã đóng");
      if (a === "cancel") {
        check(o.owner === p.id, "Không phải lô của bạn");
        msg = "Rút lô lúa";
      } else {
        check(o.owner !== p.id, "Không thể mua lô của mình");
        pay(o.price);
        const seller = w.users.find((x) => x.p.id === o.owner).p;
        seller.money += o.price;
        log(seller, t, "Bán lúa cho " + p.name, o.price);
        msg = "Mua lúa của " + seller.name;
      }
      i.paddy += 6;
      w.offers = w.offers.filter((x) => x !== o);
      break;
    }
  }
  p.place = site;
  p.at = t;
  log(p, t, msg, p.money - start);
  w.ledger.push([t, p.id, a, p.money - start, b.id || null]);
  if (w.ledger.length > 1000) w.ledger.shift();
  return msg;
}
