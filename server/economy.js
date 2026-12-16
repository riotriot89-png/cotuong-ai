import { acquire } from "./shop.js";
import {
  workers,
  timing,
  present,
  contract,
  slots,
  cropJobs,
} from "../shared/workers.js";
import { fishStock } from "../shared/orchard.js";
import {
  storage,
  season,
  protection,
  guardCost,
  risk,
} from "../shared/seasons.js";
import { goods, dishes } from "../shared/trade.js";
import { sell, receive, consume, fulfill } from "./trade.js";
import { manage, landActions } from "./land.js";
import { initialLand } from "../shared/land.js";
import { plots, crops } from "../shared/rice.js";
import { rares } from "../shared/life.js";
import { randomUUID, randomInt } from "node:crypto";
export const deliveryPay = 12500;
export class Rule extends Error {}
export function check(ok, msg) {
  if (!ok) throw new Rule(msg);
}
export function newWorld() {
  return { users: [], supply: 0, last: 0, offers: [], ledger: [] };
}
export function player(name, coat, now, model = "f") {
  return {
    id: randomUUID(),
    born: now,
    name,
    coat,
    model: model === "m" ? "m" : "f",
    money: 35000,
    energy: 100,
    rest: now,
    items: { seed: 1, paddy: 0, rice: 0, fish: 0 },
    basis: { seed: 0 },
    plots: plots(),
    land: initialLand(),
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
const pondPrices = Object.fromEntries(
  Object.entries(fishStock).map(([k, v]) => [k, v[5]]),
);
export function prices(w, t) {
  const stock = Math.max(0, w.supply - Math.floor((t - w.last) / 60000));
  return {
    paddy: Math.max(2200, 4800 - stock * 50),
    rice: Math.max(11500, 17300 - stock * 70),
    milk: 5300,
    eggs: 2400,
    corn: 4000,
    tomato: 4200,
    mango: 3800,
    coconut: 3600,
    compost: 1800,
    ...pondPrices,
    fish: 7200 + (Math.floor(t / 120000) % 5) * 400,
    carrot: 2900,
    cabbage: 3450,
    pumpkin: 4750,
    strawberry: 7650,
    potato: 3100,
    watermelon: 4950,
    eggplant: 4250,
    wheat: 3150,
    goatmilk: 6450,
    duckegg: 3100,
    honey: 8950,
    wool: 6800,
    bread: 5200,
    jam: 17100,
    soup: 7900,
    stock,
  };
}
export function stamina(p, t) {
  return Math.min(100, p.energy + Math.floor((t - p.rest) / 5000));
}
const places = {
  kitchen: ["cook", "serve"],
  estate: ["recruit", "order", ...landActions, "eat", "guard", "returnSeed"],
  home: ["sleep", "open", "hire", "mill", "collect"],
  field: ["hoe", "sow", "water", "harvest"],
  pen: ["feed", "gather"],
  dock: ["shift", "fish", "catch"],
  market: ["deliver", "seed", "sell", "list", "take", "cancel"],
};
function log(p, t, msg, delta) {
  p.history.unshift({ t, msg, delta });
  p.history.length = Math.min(p.history.length, 20);
  p.version++;
}
// Receipts can fail for lack of space. Commit the whole action only after
// every item fits, including combined milk/egg and multi-plot receipts.
const receipts = new Set([
  "collect",
  "serve",
  "pickup",
  "catch",
  "seed",
  "harvest",
  "gather",
]);
export function act(w, p, b, t) {
  if (!receipts.has(b.action)) return perform(w, p, b, t);
  const draft = structuredClone(p);
  const result = perform(w, draft, b, t);
  for (const key of Object.keys(p)) if (!(key in draft)) delete p[key];
  Object.assign(p, draft);
  return result;
}
function perform(w, p, b, t, weather = risk(p, t)) {
  const a = b.action,
    start = p.money,
    price = prices(w, t);
  check(b.version === p.version, "Dữ liệu đã đổi, hãy làm mới.");
  if (a === "acquire") {
    const msg = acquire(w, p, b, check);
    log(p, t, msg, p.money - start);
    w.ledger.push([t, p.id, a, p.money - start, b.key]);
    if (w.ledger.length > 1000) w.ledger.shift();
    return msg;
  }
  if (a === "appearance") {
    check(
      ["m", "f"].includes(b.model) && [0, 1, 2, 3].includes(b.coat),
      "Ngoại hình không hợp lệ",
    );
    if (b.charm !== undefined) {
      check([0, 1, 2].includes(b.charm), "Phụ kiện không hợp lệ");
      p.charm = b.charm;
    }
    p.model = b.model;
    p.coat = b.coat;
    p.version++;
    return "Đã lưu nhân vật";
  }
  if (a === "sweep") {
    check(
      ["hoe", "water", "sow", "harvest"].includes(b.task),
      "Thao tác không hợp lệ",
    );
    check(
      Array.isArray(b.cells) &&
        b.cells.length > 0 &&
        b.cells.length <= 12 &&
        new Set(b.cells).size === b.cells.length,
      "Chọn 1–12 ô khác nhau",
    );
    const draft = structuredClone(p),
      local = { ...w, ledger: [] };
    for (const cell of b.cells) {
      perform(
        local,
        draft,
        {
          action: b.task,
          cell,
          crop: b.crop,
          version: draft.version,
          ack: b.ack,
        },
        t,
        weather,
      );
      draft.at = t - 350;
    }
    draft.at = t;
    Object.assign(p, draft);
    w.ledger.push(...local.ledger);
    w.ledger = w.ledger.slice(-1000);
    return "Đã làm xong " + b.cells.length + " luống";
  }
  const site = Object.keys(places).find((k) => places[k].includes(a));
  check(site, "Thao tác không hợp lệ");
  check(
    t - p.at >=
      (site === p.place || site === "estate" || p.place === "estate"
        ? 350
        : 1800),
    "Chưa đủ thời gian di chuyển",
  );
  let cell;
  if (site === "field") {
    if (weather && season(t).event.action === a)
      check(b.ack === season(t).turn, "Thời tiết vừa đổi · hãy xem dự báo");
    const n = b.cell === undefined ? 0 : b.cell;
    check(
      Number.isInteger(n) && n >= 0 && n < plots(p).length,
      "Ô ruộng không hợp lệ",
    );
    p.plots = plots(p);
    delete p.plot;
    delete p.ready;
    cell = p.plots[n];
  }
  p.energy = stamina(p, t);
  p.rest = t;
  function pay(amount) {
    check(p.money >= amount, "Không đủ Xu");
    p.money -= amount;
  }
  function work(n) {
    check(p.energy >= n, "Hãy về nhà nghỉ ngơi");
    p.energy -= n;
  }
  function need(item, n) {
    check(p.items[item] >= n, "Thiếu nguyên liệu");
    return consume(p, item, n);
  }
  function room(n) {
    const { free } = storage(p, w.offers);
    check(
      free >= n,
      "Kho thiếu " + (n - free) + " chỗ · Bán hàng hoặc mở rộng kho",
    );
  }
  function put(item, n, cost) {
    room(n);
    receive(p, item, n, cost);
  }
  let msg = "";
  if (a === "order") {
    msg = fulfill(p, b, w, t, price, check, need);
  } else if (a === "recruit") {
    const crew = present(p, t);
    check(
      Number.isInteger(b.worker) && workers[b.worker],
      "Người làm không hợp lệ",
    );
    check(!crew.some((o) => o.id === b.worker), "Đang trong ca");
    check(crew.length < slots(p), "Đã đủ người trong ca");
    const [name, , , , salary] = workers[b.worker];
    pay(salary);
    p.crew = [...crew, { id: b.worker, until: t + contract }];
    msg = "Thuê " + name + " · 15 phút";
  } else if (a === "guard") {
    const s = season(t);
    check(b.turn === s.turn && s.phase !== "calm", "Chưa tới lúc phòng tránh");
    check(!protection(p, s), "Nông trại đã được bảo vệ");
    work(guardCost);
    p.guarded = s.turn;
    msg = s.event.protect + " · bảo vệ hết đợt";
  } else if (a === "returnSeed") {
    const refund = need("seed", 1) ?? 0;
    p.money += refund;
    msg = "Trả giống · " + refund.toLocaleString("vi-VN") + " Xu";
  } else if (a === "eat") {
    check(
      typeof b.item === "string" && Object.hasOwn(dishes, b.item),
      "Món ăn không hợp lệ",
    );
    check(p.energy < 100, "Đã đầy thể lực");
    need(b.item, 1);
    const restored = Math.min(100 - p.energy, dishes[b.item].energy);
    p.energy += restored;
    msg = goods[b.item][0] + " · +" + restored + " TL";
  } else if (site === "estate")
    msg = manage(p, b, t, check, pay, work, need, put);
  else
    switch (a) {
      case "cook": {
        check(!p.cooking, "Bếp đang bận");
        check(
          typeof b.item === "string" && Object.hasOwn(dishes, b.item),
          "Món ăn không hợp lệ",
        );
        const recipe = dishes[b.item];
        const inputs = Object.entries(recipe.inputs);
        for (const [k, n] of inputs)
          check(p.items[k] >= n, "Thiếu " + goods[k][0].toLowerCase());
        work(4);
        const costs = inputs.map(([k, n]) => need(k, n));
        p.cooking = {
          item: b.item,
          until: t + timing(p, t, recipe.seconds * 1000, "kitchen"),
          cost: costs.includes(null) ? null : costs.reduce((a, b) => a + b, 0),
        };
        msg = "Đang nấu " + goods[b.item][0].toLowerCase();
        break;
      }
      case "serve": {
        check(p.cooking && t >= p.cooking.until, "Món chưa xong");
        const { item, cost } = p.cooking;
        put(item, dishes[item].qty, cost);
        msg = "Nhận " + dishes[item].qty + " " + goods[item][0].toLowerCase();
        delete p.cooking;
        break;
      }
      case "feed":
        check(!p.fed, "Đàn vật nuôi đã ăn");
        check(p.items.corn >= 2, "Cần 2 kg bắp");
        work(6);
        p.feedCost = need("corn", 2);
        p.fed = t + timing(p, t, 60000, "pen");
        msg = "Đã cho đàn vật nuôi ăn";
        break;
      case "gather":
        check(p.fed && t >= p.fed, "Chưa đến giờ thu sản phẩm");
        p.fed = 0;
        const milk = p.feedCost == null ? null : Math.round(p.feedCost / 2);
        put("milk", 2, milk);
        put("eggs", 4, milk == null ? null : p.feedCost - milk);
        delete p.feedCost;
        msg = "Thu 2 lít sữa và 4 quả trứng";
        break;
      case "sleep":
        check(p.energy < 100, "Đã đầy thể lực");
        p.energy = 100;
        msg = "Nghỉ ngơi tại nhà";
        break;
      case "shift":
      case "fish":
        check(!p.shift, "Đang có việc dở dang");
        work(12);
        p.shift = {
          type: a,
          end: t + timing(p, t, a === "fish" ? 18000 : 9000, "dock"),
        };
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
          put("fish", 2, 0);
          msg = "Kéo lưới được 2 cá";
          p.casts = (p.casts || 0) + 1;
          if (p.casts === 1 || randomInt(4) === 0) {
            const n = p.casts === 1 ? 0 : randomInt(100);
            const i = n < 42 ? 0 : n < 73 ? 1 : n < 93 ? 2 : 3;
            p.album ??= [0, 0, 0, 0];
            p.album[i]++;
            msg += " · +1 " + rares[i] + " vào hồ kính";
          }
        } else {
          p.money += deliveryPay;
          msg = "Giao hàng tại chợ";
        }
        break;
      case "seed":
        pay(9000);
        put("seed", 1, 9000);
        msg = "Mua giống lúa";
        break;
      case "hoe":
        check(!cell.stage, "Đất đã cuốc");
        work(weather === "flood" ? 12 : 8);
        cell.stage = 1;
        msg = "Cuốc đất";
        break;
      case "sow":
        check(cell.stage === 1, "Cần cuốc đất");
        check(
          Object.hasOwn(crops, b.crop ?? "paddy") &&
            typeof (b.crop ?? "paddy") === "string",
          "Giống không hợp lệ",
        );
        cell.crop = b.crop ?? "paddy";
        if (cell.crop === "paddy") cell.cost = need("seed", 1);
        else {
          cell.cost = crops[cell.crop].cost;
          pay(cell.cost);
        }
        work(5);
        cell.stage = 2;
        msg = "Gieo " + crops[cell.crop].name;
        break;
      case "water":
        check(cell.stage === 2, "Cần gieo hạt");
        work(
          p.land?.pieces.some((o) => o.kind === "well" && !o.stored)
            ? 3
            : weather === "drought"
              ? 11
              : 6,
        );
        cell.stage = 3;
        const crop = cell.crop ?? "paddy";
        cell.duration =
          timing(p, t, crops[crop].ms, ...cropJobs(crop)) +
          (weather === "storm" ? 20000 : 0);
        cell.ready = t + cell.duration;
        msg = "Tưới ruộng";
        break;
      case "harvest":
        check(cell.stage === 3 && t >= cell.ready, "Cây chưa chín");
        work(
          ["paddy", "wheat"].includes(cell.crop ?? "paddy") &&
            present(p, t).some((o) => o.id === 0)
            ? 5
            : 10,
        );
        cell.stage = cell.ready = 0;
        {
          const k = cell.crop ?? "paddy";
          const n =
            crops[k].yield -
            (weather === "pests" ? 1 : 0) +
            (k === "paddy" ? Math.min(3, Math.floor(p.harvests++ / 5)) : 0);
          put(k, n, cell.cost);
          p.seasons = (p.seasons || 0) + 1;
          delete cell.cost;
          delete cell.duration;
          delete cell.crop;
          delete cell.fertilized;
          msg = "Thu " + n + " kg " + crops[k].name;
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
        const grain = need("paddy", 6);
        const fee = p.staff ? 9000 : 5000;
        pay(fee);
        p.batchCost = grain == null ? null : grain + fee;
        work(p.staff ? 0 : 14);
        p.batch = t + timing(p, t, p.staff ? 12000 : 42000, "grain");
        msg = "Bắt đầu xay 6 kg lúa";
        break;
      case "collect":
        check(p.batch && t >= p.batch, "Chưa xay xong");
        put("rice", 4, p.batchCost);
        delete p.batchCost;
        p.batch = 0;
        msg = "Nhập kho 4 kg gạo";
        break;
      case "sell":
        msg = sell(w, p, b, t, price, check, need);
        break;
      case "list":
        check(
          Number.isInteger(b.price) && b.price >= 12000 && b.price <= 60000,
          "Giá từ 12.000 đến 60.000 Xu",
        );
        check(!w.offers.some((o) => o.owner === p.id), "Đã có lô rao bán");
        const basis = need("paddy", 6);
        w.offers.push({
          basis,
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
          room(6);
          pay(o.price);
          const seller = w.users.find((x) => x.p.id === o.owner).p;
          seller.money += o.price;
          w.ledger.push([t, seller.id, "soldLot", o.price, o.id]);
          log(seller, t, "Bán lúa cho " + p.name, o.price);
          msg = "Mua lúa của " + seller.name;
        }
        receive(p, "paddy", 6, a === "cancel" ? o.basis : o.price);
        w.offers = w.offers.filter((x) => x !== o);
        break;
      }
    }
  if (a === "order" || a === "sell") p.sales = (p.sales || 0) + p.money - start;
  if (cell) msg = "Ô " + ((b.cell ?? 0) + 1) + " · " + msg;
  p.place = site;
  p.at = t;
  log(p, t, msg, p.money - start);
  w.ledger.push([
    t,
    p.id,
    a,
    p.money - start,
    ["take", "cancel"].includes(a) ? b.id : null,
  ]);
  if (w.ledger.length > 1000) w.ledger.splice(0, w.ledger.length - 1000);
  return msg;
}
