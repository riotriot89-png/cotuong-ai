import { workers, slots, present, roles, contract } from "../shared/workers";
import { goods, shareOfCost } from "../shared/trade";
import "./phone.css";
const customers = [
  "Quán Mạ",
  "Tiệm Cô Ba",
  "Bếp Mé Sông",
  "Chợ Sớm",
  "Quán Sen",
  "Bếp Nhà",
  "Tiệm Mơ",
  "Ghe Dừa",
];
const tabs = [
  ["Đơn hàng", "parcel"],
  ["Người làm", "scooter"],
  ["Sổ thu chi", "purse"],
];
const fmt = (n) => n.toLocaleString("vi-VN");
const xu = (n) => fmt(n) + " Xu";
const timer = (end, t) => {
  const n = Math.max(0, Math.ceil((end - t) / 1000));
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
};
const portrait = (id) =>
  `<img class="contact" alt="" src="/staff/face${id}.webp">`;
export function phone({ now, go, send }) {
  let tab = 0,
    p,
    market,
    selection,
    animation = true,
    roster = "";
  const launcher = document.querySelector("nav [data-go=phone]");
  const available = (o) => !o.done && p.items[o.item] >= o.quantity;
  function sync(next, board) {
    if (!next || next.id !== p?.id) {
      tab = 0;
      selection = null;
    }
    if (
      !next ||
      board?.turn !== market?.turn ||
      next.version !== p?.version ||
      (selection?.cmd === "order" &&
        selection.payload.unit !== board?.orders[selection.id]?.unit)
    )
      selection = null;
    p = next;
    market = board;
    const count = board?.orders.filter(available).length || 0;
    launcher.dataset.count = count || "";
    launcher.title = count ? count + " đơn đủ hàng" : "Điện thoại";
  }
  function tick() {
    const phone = document.querySelector("dialog[open] #mobile");
    if (!phone || !p) return;
    const t = now();
    const time = phone.querySelector(".localtime");
    time.textContent = new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    });
    for (const el of phone.querySelectorAll("[data-until]"))
      el.textContent = timer(+el.dataset.until, t);
    if (tab === 0 && t >= market.until)
      phone
        .querySelectorAll("[data-mobile=order]")
        .forEach((el) => (el.disabled = true));
    if (
      tab === 1 &&
      roster !==
        present(p, t)
          .map((o) => o.id)
          .join(",")
    )
      go("phone", true);
  }
  function order(o) {
    const { index, item, quantity: n, bonus, unit, done, customer } = o;
    const owned = p.items[item] || 0,
      ready = available(o),
      total = n * unit;
    const cost = ready ? shareOfCost(p, item, n) : null;
    const margin =
      cost == null
        ? "Vốn chưa rõ"
        : (total < cost ? "Lỗ " : "Lãi ") + xu(Math.abs(total - cost));
    const confirm = selection?.id === index;
    return `<article class="request ${done ? "fulfilled" : ""}">
    <div class="customer">${portrait(customer)}${customers[customer]}<em>${done ? "✓ Đã giao" : bonus ? "+" + bonus + "%" : "Giá chợ"}</em></div>
    <div class="parcel"><img alt="" src="/goods/${item}.webp"><div><strong>${goods[item][0]} × ${n}</strong><small>${done ? "Đã nhận Xu" : owned + " / " + n + " " + goods[item][1]}</small></div>
    <div class="payment"><b>${xu(total)}</b>
    ${done ? "" : `<button data-mobile="order" data-id="${index}" ${ready ? "" : "disabled"}>${!ready ? "Thiếu " + (n - owned) : confirm ? (total < cost ? "Chấp nhận lỗ" : "Xác nhận") : "Giao ngay"}</button>`}</div></div>
    ${confirm ? `<div class="checkprice"><span>Chợ ${fmt(o.ref)} → ${fmt(unit)} / ${goods[item][1]}</span><b class="${total < cost ? "down" : "up"}">${margin}</b></div>` : ""}
    </article>`;
  }
  function staff([name, role, bonus, weak, salary], id, active, max) {
    const hired = active.find((c) => c.id === id),
      confirm = selection?.id === id;
    const full = active.length >= max;
    return `<article class="hire ${hired ? "hired" : ""}">
      ${portrait(id)}
      <div><strong>${name}</strong><span class="up">${roles[role]} −${bonus}%</span><span class="down">${roles[weak]} +10%</span></div>
      <div class="payment">${hired ? `<b>Đang làm</b><span data-until="${hired.until}"></span>` : `<b>${xu(salary)}</b><button data-mobile="hire" data-id="${id}" ${full || salary > p.money ? "disabled" : ""}>${full ? "Đủ người" : salary > p.money ? "Thiếu Xu" : confirm ? "Xác nhận" : "Thuê"}</button>`}</div>
      ${confirm ? `<div class="checkprice">Thuê ${contract / 60000} phút · Tính từ lúc nhận việc</div>` : ""}
    </article>`;
  }
  function render(redraw) {
    if (!redraw) {
      selection = null;
      animation = true;
    }
    const t = now(),
      active = present(p, t),
      max = slots(p);
    roster = active.map((o) => o.id).join(",");
    const header =
      tab === 0
        ? `Đổi đơn sau <b data-until="${market.until}"></b>`
        : tab === 1
          ? `Ca 15 phút · ${active.length}/${max} người`
          : "20 giao dịch gần nhất";
    let content;
    if (tab === 0)
      content = market.orders
        .slice()
        .sort(
          (a, b) =>
            Number(available(b)) - Number(available(a)) ||
            Number(a.done) - Number(b.done),
        )
        .map(order)
        .join("");
    else if (tab === 1)
      content = workers.map((w, id) => staff(w, id, active, max)).join("");
    else
      content =
        `<div class="quick"><button data-visit="home">Nhà & xưởng</button><button data-visit="market">Chợ quê</button><button data-go="bag">Kho</button></div>` +
        (p.history
          .map(
            (h) =>
              `<article class="receipt"><div>${h.msg}<small>${new Date(h.t).toLocaleString("vi-VN")}</small></div><b class="${h.delta < 0 ? "down" : "up"}">${h.delta > 0 ? "+" : ""}${fmt(h.delta)}</b></article>`,
          )
          .join("") || "<p>Chưa có giao dịch</p>");
    const html = `<div id="mobile" class="${animation ? "entering" : ""}">
    <div class="statusline"><time class="localtime"></time><i></i><span>▮▮▮ <i></i></span></div>
    <div class="phonehead"><div><strong>${tabs[tab][0]}</strong><small>${header}</small></div><b>${xu(p.money)}</b></div>
    <div class="stream"><div class="caption">${["Giá so với thương lái cao nhất · Nhận hàng tại trại", "Thời gian mỗi việc · Xây nhà để thuê thêm", "Ví nông trại"][tab]}</div>${content}</div>
    <div class="dock">${tabs.map(([title, icon], i) => `<button data-mobile="tab" data-id="${i}" aria-pressed="${tab === i}"><img alt="" src="/hud/${icon}.webp">${title}</button>`).join("")}</div>
    </div>`;
    animation = false;
    return html;
  }
  function select(cmd, id) {
    const t = now();
    if (cmd === "tab") {
      tab = id;
      selection = null;
      animation = true;
      go("phone", true);
      return;
    }
    if (cmd === "order" && t >= market.until) return;
    if (selection?.id === id && selection.cmd === cmd) {
      const data = selection;
      selection = null;
      if (cmd === "hire")
        send("recruit", { worker: id, version: data.version });
      else send("order", data.payload);
      return;
    }
    selection = { id, cmd, version: p.version };
    if (cmd === "order") {
      const { item, quantity, unit } = market.orders[id];
      selection.payload = {
        version: p.version,
        turn: market.turn,
        index: id,
        item,
        quantity,
        unit,
        acceptLoss: shareOfCost(p, item, quantity) > quantity * unit,
      };
    }
    go("phone", true);
    document
      .querySelector(".checkprice")
      ?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  return { sync, tick, render, select };
}
