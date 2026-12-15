import { goods, items, buyers, shareOfCost } from "../shared/trade";

const num = (n) => n.toLocaleString("vi-VN");
const xu = (n) => num(n) + " Xu";
export const itemImage = (k) => `<img src="/goods/${k}.webp" alt="">`;
const best = (quotes) =>
  quotes.reduce(
    (a, q, i) => (q.remaining && (a < 0 || q.unit > quotes[a].unit) ? i : a),
    -1,
  );
const clock = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
export function trading({ send, go, now, toast }) {
  const ticker = document.querySelector("#ticker");
  let data,
    p,
    prices,
    item,
    buyer,
    quantity,
    ready,
    owner,
    pin,
    refreshAfter = 0;
  const seconds = () => Math.max(0, Math.ceil((data.until - now()) / 1000));
  function sync(next, market, base) {
    if (next?.id !== owner) {
      item = null;
      pin = null;
      ready = null;
      owner = next?.id;
    }
    p = next;
    data = market;
    prices = base;
    ticker.hidden = !p;
    if (!p) return;
    if (
      ready &&
      (ready.turn !== data.turn ||
        ready.version !== p.version ||
        ready.unit !== data.quotes[ready.item][ready.buyer].unit)
    ) {
      ready = null;
    }
    if (pin && pin.turn !== data.turn) {
      const bids = data.quotes[pin.key],
        i = best(bids);
      if (i >= 0 && bids[i].unit > pin.price) {
        toast(
          goods[pin.key][0] +
            " tăng lên " +
            xu(bids[i].unit) +
            " · " +
            buyers[i].name,
        );
      }
      pin.price = peak(pin.key);
      pin.turn = data.turn;
    }
    const owned = items.filter((k) => p.items[k] && best(data.quotes[k]) >= 0);
    const key =
      pin?.key ||
      owned.sort((a, b) => peak(b) / prices[b] - peak(a) / prices[a])[0] ||
      "paddy";
    ticker.innerHTML = `<img alt="" src="/basket.webp"><span><small>${pin ? "Đang canh" : "Giá chợ"} · <time data-clock></time></small><strong>${goods[key][0]} ${peak(key) ? xu(peak(key)) : "hết lượt"}</strong></span>`;
    ticker.dataset.item = key;
    tick();
  }
  function peak(key) {
    const bids = data.quotes[key];
    return bids[best(bids)]?.unit || 0;
  }
  function tick() {
    if (!p || !data) return;
    const left = seconds();
    document.querySelectorAll("[data-clock]").forEach((el) => {
      el.textContent = left ? clock(left) : "Đổi giá…";
    });
    if (!left && document.querySelector("#traders")) {
      const sell = document.querySelector("[data-trade=sell]");
      if (sell) sell.disabled = true;
    }
    if (!left && !document.hidden && now() >= refreshAfter) {
      refreshAfter = now() + 4000;
      send("state");
    }
  }
  function choose(k) {
    item = k;
    buyer = Math.max(0, best(data.quotes[k]));
    quantity = limit();
    ready = null;
  }
  function limit() {
    return Math.min(p.items[item] || 0, data.quotes[item][buyer].remaining);
  }
  function board(remote, redraw) {
    if (!redraw || !item) {
      if (!remote && item && p.items[item]) {
        ready = null;
        if (!limit()) choose(item);
      } else choose(ticker.dataset.item);
    }
    quantity = Math.min(limit(), Math.max(1, quantity));
    const [name, unit] = goods[item],
      quotes = data.quotes[item],
      winner = best(quotes);
    const list = items
      .map(
        (k) =>
          `<button data-trade="product" data-key="${k}" aria-pressed="${k === item}">${itemImage(k)}<span>${goods[k][0]}<small>${p.items[k] || 0} ${goods[k][1]}</small></span></button>`,
      )
      .join("");
    const merchants = buyers
      .map((trader, i) => {
        const q = quotes[i],
          top = winner === i;
        return `<button data-trade="bid" data-key="${i}" class="bid ${top ? "top" : ""}" aria-pressed="${buyer === i}">
        <img src="/${trader.face}.webp" alt=""><span>${trader.name}<small>${trader.title}</small></span>
        <b>${xu(q.unit)}</b>
        <small>${q.remaining ? "Mua " + q.remaining + " " + unit : "Đã đủ hàng"}</small>
        <em>${!q.remaining ? "Đã chốt" : top ? "Giá tốt nhất" : trader.likes.includes(item) ? "Chuyên mua" : "Thu mua"}</em>
      </button>`;
      })
      .join("");
    const q = quotes[buyer],
      n = quantity,
      total = n * q.unit;
    const cost = n ? shareOfCost(p, item, n) : null;
    const delta = cost == null ? null : total - cost;
    const pct = Math.round((q.unit / prices[item] - 1) * 100);
    const margin =
      delta == null
        ? "Chưa tính lãi lỗ"
        : delta === 0
          ? "Hòa vốn"
          : (delta < 0 ? "Lỗ " : "Lãi ") + xu(Math.abs(delta));
    const watch = pin?.key === item;
    return `<div id="traders">
      <div class="tradebar"><strong>${xu(p.money)}</strong><span>Đổi giá sau <time data-clock>${clock(seconds())}</time></span>
      <button data-trade="pin" aria-pressed="${watch}">${watch ? "Bỏ canh" : "Canh giá"} · ${name}</button></div>
      <div class="tradelayout"><div class="goods">${list}</div>
      <div class="offer">
        <div class="product">${itemImage(item)}<strong>${name} / ${unit}</strong>
          <span class="${pct < 0 ? "down" : "up"}">${pct > 0 ? "+" : ""}${pct}%</span><small>Giá chuẩn ${xu(prices[item])}</small></div>
        <div class="buyers">${merchants}</div>
        <div class="quote">
        ${
          n
            ? `<div class="qty"><button data-trade="less" aria-label="Giảm số lượng" ${n === 1 ? "disabled" : ""}>−</button><b>${n} ${unit}</b><button aria-label="Tăng số lượng" data-trade="more" ${n === limit() ? "disabled" : ""}>+</button><button data-trade="max">Tối đa</button>
          <span>Kho còn ${p.items[item]} ${unit}</span></div>
        <div class="settle"><span>Vốn ${cost == null ? "chưa rõ" : xu(cost)}<b class="${delta < 0 ? "down" : "up"}">${margin}</b></span>
        ${remote ? '<button data-visit="market">Ra chợ bán</button>' : `<button class="sale" data-trade="sell" ${seconds() ? "" : "disabled"}>${ready ? (delta < 0 ? "Chấp nhận lỗ" : "Xác nhận") : "Bán cho " + buyers[buyer].name} · ${xu(total)}</button>`}</div>`
            : `<p>${p.items[item] ? "Thương lái đã mua đủ. Chọn người khác hoặc chờ phiên sau." : "Kho chưa có " + name.toLowerCase() + ". Bạn có thể canh giá trước khi thu hoạch."}</p>${remote ? '<button data-visit="market">Đến chợ quê</button>' : ""}`
        }
        </div>
        <small class="explainer">${watch ? "Đang canh giá trong lúc chơi. Khi có giá cao hơn, bạn sẽ nhận thông báo." : "Giá vốn gồm giống, thức ăn, phân và phí xay. Chưa tính công sức hay chi phí xây dựng."}</small>
      </div></div></div>`;
  }
  function select(cmd, key, screen) {
    const quotes = data.quotes[item];
    if (!seconds()) {
      tick();
      return;
    }
    if (cmd === "sell") {
      if (screen !== "market" || !quantity || quantity > limit()) return;
      if (ready) {
        const deal = ready;
        ready = null;
        send("sell", deal);
        return;
      }
      const unit = quotes[buyer].unit;
      ready = {
        item,
        buyer,
        quantity,
        unit,
        turn: data.turn,
        version: p.version,
        acceptLoss: quantity * unit < shareOfCost(p, item, quantity),
      };
    } else {
      ready = null;
      if (cmd === "product") choose(key);
      if (cmd === "bid") {
        buyer = Number(key);
        quantity = limit();
      }
      if (cmd === "more") quantity++;
      if (cmd === "less") quantity--;
      if (cmd === "max") quantity = limit();
      if (cmd === "pin") {
        pin =
          pin?.key === item
            ? null
            : { key: item, price: peak(item), turn: data.turn };
        sync(p, data, prices);
      }
    }

    go(screen, true);
  }
  return { sync, board, tick, select };
}
