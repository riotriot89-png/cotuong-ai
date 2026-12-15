import { items as produce } from "../shared/trade";
import { previewOutfit } from "./characters";
import { trading, itemImage } from "./trade";
import { createEstate } from "./estate";
import { plots, tasks, priority, status, crops } from "../shared/rice";
import "./style.css";
import { illustrate } from "./themes";
import {
  createElement,
  Wheat,
  House,
  Store,
  Anchor,
  Backpack,
  Map as MapIcon,
  Settings,
  Maximize,
  BookOpen,
  Coins,
  Sun,
  Smartphone,
  X,
  Fish,
  Sprout,
  Hand,
  ChevronRight,
  CloudRain,
  Zap,
  UserRound,
  Hammer,
  Moon,
  Navigation,
} from "lucide";
import { scene, sites, portrait, settings, save } from "./world";
import "./trade.css";
const icons = {
  Wheat,
  House,
  Store,
  Anchor,
  Backpack,
  Map: MapIcon,
  Settings,
  Maximize,
  BookOpen,
  Coins,
  Sun,
  Smartphone,
  X,
  Fish,
  Sprout,
  Hand,
  ChevronRight,
  CloudRain,
  Zap,
  UserRound,
  Hammer,
  Moon,
  Navigation,
};
const $ = (s) => document.querySelector(s),
  icon = (k) => createElement(icons[k]).outerHTML;
for (const e of document.querySelectorAll("[data-icon]"))
  e.innerHTML = icon(e.dataset.icon);
const tabs = {
  bag: ["Backpack", "Túi đồ", "B"],
  map: ["Map", "Bản đồ", "M"],
  phone: ["Smartphone", "Điện thoại", "P"],
  guide: ["BookOpen", "Sổ tay", ""],
};
$("nav").innerHTML = Object.entries(tabs)
  .map(
    ([k, [i, n, key]]) =>
      '<button data-go="' +
      k +
      '" title="' +
      n +
      " " +
      (settings[k] || key) +
      '">' +
      icon(i) +
      n +
      "</button>",
  )
  .join("");
$("#pins").innerHTML = Object.entries(sites)
  .filter(([, v]) => v[0] !== null)
  .map(
    ([k, [, , n, i]]) =>
      '<button id="' +
      k +
      '" data-visit="' +
      k +
      '">' +
      icon(i) +
      n +
      "</button>",
  )
  .join("");
illustrate();
let p = null,
  prices,
  offers = [],
  offset = 0,
  busy = false,
  screen = "",
  retry,
  notice,
  returnTo,
  offline = false;
const dialog = $("dialog"),
  now = () => Date.now() + offset,
  money = (n) => n.toLocaleString("vi-VN") + " Xu",
  labels = {
    seed: "Túi giống",
    rice: "Gạo (kg)",
    paddy: "Lúa (kg)",
    fish: "Cá",
    corn: "Bắp (kg)",
    tomato: "Cà chua (kg)",
    mango: "Xoài",
    coconut: "Dừa",
    compost: "Phân hữu cơ",
    milk: "Sữa (lít)",
    eggs: "Trứng (quả)",
  };
const trade = trading({ send: call, go, now, toast });
const estate = createEstate({ player: () => p, now, go, send: call, toast });
const game = scene({ estate, go, getPlayer: () => p, refresh, now });
function toast(s) {
  (dialog.open ? dialog : document.body).append($("#toast"));
  clearTimeout(notice);
  $("#toast").textContent = s;
  notice = setTimeout(() => ($("#toast").textContent = ""), 3500);
}
function goal() {
  if (!p) return ["account", "Bắt đầu lập nghiệp"];
  if (plots(p).some((c) => c.stage === 3 && c.ready <= now()))
    return ["field", "Thu hoạch nông sản"];
  if (p.shift)
    return p.shift.type === "fish"
      ? ["fishing", "Kéo lưới ở nông trại"]
      : ["market", "Giao kiện hàng ở chợ"];
  if (p.batch) return ["home", "Nhận gạo từ xưởng"];
  if (p.items.rice) return ["market", "Bán gạo ở chợ"];
  if (p.items.paddy >= 6)
    return p.mill || p.money >= 165000
      ? ["home", p.mill ? "Xay lúa thành gạo" : "Mở xưởng tại nhà"]
      : ["market", "Mang lúa đến chợ"];
  if (
    p.items.milk ||
    p.items.eggs ||
    p.items.tomato ||
    p.items.mango ||
    p.items.coconut
  )
    return ["market", "Mang nông sản đến chợ"];
  if (p.items.fish) return ["market", "Mang cá đến chợ"];
  const cell = plots(p)[priority(p, now())];

  if (p.fed && p.fed <= now()) return ["pen", "Lấy sữa và trứng"];
  if (p.items.corn >= 2 && !p.fed) return ["pen", "Cho vật nuôi ăn"];
  if (p.items.corn || p.items.compost || p.items.paddy)
    return ["market", "Hỏi giá thương lái"];
  return [
    "field",
    [
      "Cuốc đất ở ruộng",
      "Chọn giống để gieo",
      "Tưới ruộng",
      "Chăm ô khác khi chờ",
    ][cell.stage],
  ];
}
function updateFarm() {
  const el = $("#farmInfo"),
    i = game.cell(),
    use = $("#use");
  el.hidden = !p || game.near() !== "field" || i < 0;
  if (el.hidden) return;
  const cell = plots(p)[i],
    waiting = cell.stage === 3 && now() < cell.ready;
  const label = [
    "Cuốc đất",
    "Gieo hạt",
    "Tưới nước",
    waiting
      ? estate.active && p.items.compost && !cell.fertilized
        ? "Bón phân"
        : "Đang lớn"
      : "Thu hoạch",
  ][cell.stage];
  el.textContent =
    "Ô " +
    (i + 1) +
    " · " +
    status(cell, now()) +
    "  /  " +
    Math.min(100, p.energy + Math.floor((now() - p.rest) / 5000)) +
    " TL";
  if (use.dataset.task !== label) {
    use.dataset.task = label;
    use.innerHTML =
      icon(["Hammer", "Sprout", "CloudRain", "Wheat"][cell.stage]) + label;
  }
}
function refresh(near = game.near()) {
  portrait(p?.coat || 0, p?.model);
  $("#name").textContent = p?.name || "Tạo nhân vật";
  $("#cash").innerHTML = p ? icon("Coins") + money(p.money) : "Đăng nhập  ›";
  $("#energy").innerHTML = p
    ? icon("Zap") +
      '<meter max="100" value="' +
      Math.min(100, p.energy + Math.floor((now() - p.rest) / 5000)) +
      '"></meter>'
    : "";
  $("#quest").innerHTML =
    icon("BookOpen") +
    "<span><small>VIỆC CẦN LÀM</small>" +
    goal()[1] +
    "</span>" +
    icon("ChevronRight");
  $("#use").innerHTML =
    icon(near === "produce" ? "Sprout" : near ? sites[near][3] : "Navigation") +
    (near === "produce"
      ? estate.label
      : near
        ? sites[near][2]
        : p
          ? "Đi tới"
          : "Vào làng") +
    " <kbd>" +
    (settings.use || "E").toUpperCase() +
    "</kbd>";
  $("#use").dataset.task = "";
  updateFarm();
}
async function call(action, extra = {}) {
  if (busy) return;
  busy = true;
  clearTimeout(retry);
  try {
    const r = await fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, version: p?.version, ...extra }),
      signal: AbortSignal.timeout(13000),
    });
    const data = await r.json();
    if (r.status >= 500) throw Error();
    offline = false;
    if (data.error) {
      toast(data.error);
      if (action !== "login" && action !== "register")
        retry = setTimeout(() => call("state"), 400);
      return;
    }
    const previousCrop =
      extra.cell != null && p ? (plots(p)[extra.cell]?.crop ?? "paddy") : null;
    const gains = [];
    if (
      p &&
      data.p &&
      (action === "harvest" ||
        action === "pickup" ||
        action === "gather" ||
        action === "collect" ||
        action === "catch" ||
        (action === "sweep" && extra.task === "harvest"))
    ) {
      for (const k of produce) {
        const n = (data.p.items[k] || 0) - (p.items[k] || 0);
        if (n > 0) gains.push([k, n]);
      }
    }
    const oldVersion = p?.version;
    const entered = p?.id !== data.p?.id;
    p = data.p;
    offers = data.offers || [];
    prices = data.prices;
    offset = (data.t || Date.now()) - Date.now();
    if (action !== "state" || entered || !p || oldVersion !== p.version)
      estate.sync(p, action);
    trade.sync(p, data.market, prices);
    if (!p && entered) dialog.close();
    if (p && entered && !returnTo) estate.switchMap(true);
    if (action === "expand" || action === "appearance") dialog.close();
    refresh();
    if (data.msg) {
      toast(data.msg);
      game.work(action, extra.cell, previousCrop, gains);
      if (tasks.includes(action) && dialog.open && screen === "field")
        dialog.close();
    }
    if (["register", "login", "logout"].includes(action)) {
      dialog.close();
      toast(p ? "Chào " + p.name + " đến làng An Bình" : "Đã đăng xuất");
      if (p && returnTo) go(returnTo);
      returnTo = null;
    } else if (
      dialog.open &&
      screen !== "account" &&
      screen !== "settings" &&
      screen !== "login" &&
      screen !== "register" &&
      document.activeElement.tagName !== "INPUT"
    )
      go(screen, true);
  } catch {
    offline = true;
    toast("Mất kết nối · Đang thử lại");
    retry = setTimeout(() => call("state"), 5000);
  } finally {
    busy = false;
  }
}
function btn(key, s, i = "ChevronRight", kind = "go") {
  return "<button data-" + kind + '="' + key + '">' + icon(i) + s + "</button>";
}
const act = (a, s, i) => btn(a, s, i, "act"),
  visit = (k) => btn(k, sites[k][2], sites[k][3], "visit"),
  row = (a, b) => '<div class="row">' + a + "<b>" + b + "</b></div>";
function timer(t, a, s) {
  return (
    '<button data-act="' +
    a +
    '" data-end="' +
    t +
    '" data-label="' +
    s +
    '">' +
    s +
    "</button>"
  );
}
function tick() {
  trade.tick();
  updateFarm();
  const t = now(),
    m = Math.floor(t / 500) % 1440;
  $("#time").innerHTML =
    icon(
      Math.floor(t / 90000) % 7 === 0
        ? "CloudRain"
        : m < 360 || m > 1080
          ? "Moon"
          : "Sun",
    ) +
    String(Math.floor(m / 60)).padStart(2, 0) +
    ":" +
    String(m % 60).padStart(2, 0);
  for (const e of document.querySelectorAll("[data-end]")) {
    const n = Math.ceil((e.dataset.end - t) / 1000);
    e.disabled = n > 0;
    e.textContent = e.dataset.label + (n > 0 ? " · " + n + " giây" : "");
  }
  if (p && goal()[1] !== $("#quest span").lastChild.textContent) refresh();
  if (p && $("meter"))
    $("meter").value = Math.min(
      100,
      p.energy + Math.floor((t - p.rest) / 5000),
    );
}
const noticeXu =
  '<aside class="xu"><b>Trò chơi miễn phí, phi lợi nhuận</b>Xu chỉ dùng trong Cơ Nghiệp Việt Online. Không thể nạp, rút hay quy đổi Xu và vật phẩm thành tiền thật. Không mua bán bằng tiền thật giữa người chơi.</aside>';
function wardrobe() {
  return (
    '<div class="fitting"><canvas id="outfit" width="240" height="240" aria-label="Thử trang phục"></canvas><div><div class="models">' +
    ["f", "m"]
      .map(
        (m) =>
          '<label><input type="radio" name="model" value="' +
          m +
          '" ' +
          ((p?.model || "f") === m ? "checked" : "") +
          '><span class="look ' +
          m +
          '"></span>' +
          (m === "f" ? "Nữ" : "Nam") +
          "</label>",
      )
      .join("") +
    '</div><label>Màu áo<select name="coat">' +
    ["Xanh ngọc", "Đỏ gạch", "Tím", "Xanh lá"]
      .map(
        (n, i) =>
          '<option value="' +
          i +
          '" ' +
          ((p?.coat || 0) === i ? "selected" : "") +
          ">" +
          n +
          "</option>",
      )
      .join("") +
    '</select></label><label>Phụ kiện<select name="charm">' +
    ["Nón trơn", "Hoa nắng", "Nơ đỏ"]
      .map(
        (n, i) =>
          '<option value="' +
          i +
          '" ' +
          ((p?.charm ?? 1) === i ? "selected" : "") +
          ">" +
          n +
          "</option>",
      )
      .join("") +
    "</select></label></div></div>"
  );
}
function go(k, redraw = false) {
  if (k === "use") {
    if (game.near()) go(game.near());
    else direct(goal()[0]);
    return;
  }
  if (sites[k] && !p) {
    returnTo = k;
    k = "register";
  }
  if (!p && ["bag", "phone", "account"].includes(k)) k = "register";
  if (k === "full") {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
    return;
  }
  if (k === "field") {
    const cell = game.cell();
    if (cell < 0) {
      game.visit("field");
      return;
    }
    const state = plots(p)[cell];
    if (state.stage !== 1) {
      if (state.stage === 3 && state.ready > now()) {
        if (p.items.compost && !state.fertilized && estate.active) {
          call("fertilize", { id: estate.bed(cell).id });
          return;
        }
        toast(status(state, now()) + " · Chọn ô khác để trồng tiếp");
      } else call(tasks[state.stage], { cell });
      return;
    }
  }
  screen = k;
  let title = sites[k]?.[2] || tabs[k]?.[1],
    html = "";
  const custom = estate.menu(k);
  if (custom) [title, html] = custom;
  else
    switch (k) {
      case "register":
      case "login": {
        const reg = k === "register";
        title = reg ? "Tạo nhân vật" : "Đăng nhập";
        html =
          '<p>Cơ Nghiệp Việt Online</p><form><input required name="name" minlength="3" maxlength="20" placeholder="Tên nhân vật" autocomplete="username"><input required type="password" name="password" autocomplete="' +
          (reg ? "new" : "current") +
          '-password" minlength="10" maxlength="100" placeholder="Mật khẩu từ 10 ký tự">' +
          (reg
            ? wardrobe() +
              "<p>Nhận 35.000 Xu và sáu luống đất. Thu bắp ở ô 2, hái cà chua ở ô 5 rồi ghé chợ hỏi giá.</p>" +
              noticeXu
            : "") +
          "<button>" +
          (reg ? "Vào nông trại" : "Đăng nhập") +
          "</button></form>" +
          btn(
            reg ? "login" : "register",
            reg ? "Đã có nhân vật" : "Tạo nhân vật mới",
            "UserRound",
          );
        break;
      }
      case "account":
        title = p.name;
        html =
          row("Vốn hiện có", money(p.money)) +
          row("Vụ lúa", p.harvests) +
          row("Tài sản", "Nhà, ruộng" + (p.mill ? ", xưởng" : "")) +
          "<form data-look>" +
          wardrobe() +
          "<button>Lưu nhân vật</button></form>" +
          act("logout", "Đăng xuất");
        break;
      case "map":
        html =
          (p
            ? '<button data-plan="' +
              (estate.active ? "village" : "enter") +
              '">' +
              (estate.active ? "Về làng" : "Nông trại của tôi") +
              "</button>"
            : "") +
          "<p>Chọn nơi muốn đến để nhân vật tự tìm đường.</p>" +
          [
            "<b>Làng An Bình · Giao dịch</b>",
            ...Object.keys(sites)
              .filter((k) => sites[k][0] !== null)
              .map(visit),
            "<b>Nông trại riêng</b>",
            ...Object.keys(sites)
              .filter((k) => sites[k][0] === null)
              .map(visit),
          ].join("");
        break;
      case "guide":
        html =
          "<p>Chọn nhãn địa điểm để đi đến đó. Dùng cần ảo hoặc WASD và phím mũi tên để đi bộ. Chụm hai ngón hoặc lăn chuột để thu phóng.</p>" +
          btn(goal()[0], goal()[1], "Navigation", "visit") +
          "<p>Trong nông trại, chọn Xây để đặt vật thể. Kéo bản đồ để tìm đất trống. Chạm công trình rồi chọn Dời, Xoay hoặc Cất. Chọn Làm ruộng để quét nhiều luống cùng lúc, sau đó nhấn Làm.</p>" +
          "<p>Chạm một luống đất để tới gần. Chạm lại hoặc nhấn nút tương tác để cuốc, gieo, tưới và thu hoạch. Dùng 2 kg bắp cho đàn vật nuôi ăn để thu sữa và trứng. Trong lúc đợi lúa chín, hãy đến bến đò nhận hàng và giao cho chợ. Bán lúa để dành 165.000 Xu mở xưởng tại nhà.</p><p>Mở bảng Giá chợ để xem giá của ba thương lái. Mỗi 90 giây chợ đổi giá và hạn mức. Nút Canh giá báo khi giá tốt nhất tăng trong lúc chơi. Chạm Ra chợ bán để gặp thương lái. Chọn người mua và số lượng, kiểm tra lãi lỗ rồi xác nhận. Giá lúa và gạo giảm khi nhiều người bán. Bạn có thể giữ hàng hoặc ký gửi cho người chơi khác.</p>";
        break;
      case "bag":
        html =
          Object.entries(labels)
            .map(([k, l]) =>
              row(
                '<span class="inventory">' + itemImage(k) + l + "</span>",
                p.items[k] || 0,
              ),
            )
            .join("") +
          row("Dụng cụ", "Cuốc, bình tưới, lưới") +
          btn("quotes", "So giá thương lái", "Coins") +
          visit("market");
        break;
      case "phone":
        html =
          row("Ví Xu", money(p.money)) +
          noticeXu +
          visit("home") +
          visit("market") +
          "<b>Sổ thu chi gần đây</b>" +
          p.history.map((h) => row(h.msg, money(h.delta))).join("");
        break;
      case "home":
        html =
          row("Ví Xu", money(p.money)) +
          act("sleep", "Nghỉ để hồi thể lực", "Zap") +
          (!p.mill
            ? act("open", "Mở xưởng xay · 165.000 Xu", "Hammer")
            : row("Xưởng xay", p.staff ? "Có thợ" : "Tự vận hành") +
              (p.batch
                ? timer(p.batch, "collect", "Nhận 4 kg gạo")
                : act(
                    "mill",
                    "Xay 6 kg lúa · " +
                      (p.staff ? "9.000 Xu / 12 giây" : "5.000 Xu / 42 giây"),
                  ) +
                  (!p.staff
                    ? act("hire", "Thuê thợ · 25.000 Xu + 4.000 Xu/mẻ")
                    : "")));
        break;
      case "field":
        title = "Chọn giống · Ô " + (game.cell() + 1);
        html =
          row("Túi giống lúa", p.items.seed) +
          row("Ví Xu", money(p.money)) +
          (p.items.seed
            ? act("sow:paddy", "Lúa · 1 túi · 45 giây", "Wheat")
            : visit("market")) +
          act("sow:corn", "Bắp · 7.000 Xu · 35 giây", "Sprout") +
          act("sow:tomato", "Cà chua · 11.000 Xu · 55 giây", "Sprout");
        break;
      case "pen":
        html =
          row("Bắp trong kho", (p.items.corn || 0) + " kg") +
          "<p>Dùng 2 kg bắp cho đàn vật nuôi ăn. Sau 60 giây, thu 2 lít sữa bò và 4 quả trứng gà.</p>" +
          (p.fed
            ? timer(p.fed, "gather", "Thu sữa và trứng")
            : p.items.corn >= 2
              ? act("feed", "Cho ăn · 2 kg bắp")
              : visit("field"));
        break;
      case "fishing":
        html = p.shift
          ? p.shift.type === "fish"
            ? timer(p.shift.end, "catch", "Kéo lưới")
            : visit("market")
          : act("fish", "Thả lưới · 18 giây", "Fish");
        break;
      case "dock":
        html = p.shift
          ? visit(p.shift.type === "fish" ? "fishing" : "market")
          : act("shift", "Nhận đơn giao hàng tới chợ · 12.500 Xu", "Anchor");
        break;
      case "quotes":
        title = "Bảng giá nông sản";
        html = trade.board(true, redraw);
        break;
      case "market":
        title = "Chợ quê · Thương lái";
        html =
          (p.shift?.type === "shift"
            ? timer(p.shift.end, "deliver", "Giao kiện hàng")
            : "") +
          trade.board(false, redraw) +
          '<div class="tradefoot">' +
          act("seed", "Túi giống · 9.000 Xu", "Sprout") +
          visit("exchange") +
          "</div>";
        break;
      case "exchange":
        html =
          "<b>Ký gửi · Lô 6 kg lúa</b>" +
          noticeXu +
          btn("reload", "Cập nhật giá và lô hàng") +
          (p.items.paddy >= 6
            ? '<label>Giá lô (Xu)<input id="price" type="number" min="12000" max="60000" value="26000" aria-label="Giá lô lúa"></label>' +
              act("list", "Ký gửi theo giá trên")
            : "") +
          (offers.length
            ? offers
                .map((o) =>
                  act(
                    (o.owner === p.id ? "cancel" : "take") + ":" + o.id,
                    (o.owner === p.id ? "Rút lô" : "Mua của " + o.name) +
                      " · " +
                      money(o.price),
                  ),
                )
                .join("")
            : "<p>Chưa có lô ký gửi.</p>");
        break;
      case "reload":
        screen = "exchange";
        call("state");
        return;
      case "settings": {
        title = "Cài đặt";
        const select = (id, n, values) =>
          "<label>" +
          n +
          '<select data-set="' +
          id +
          '"><option value="">Tự động</option>' +
          values
            .map(
              ([v, s]) =>
                '<option value="' +
                v +
                '" ' +
                (settings[id] === v ? "selected" : "") +
                ">" +
                s +
                "</option>",
            )
            .join("") +
          "</select></label>";
        html =
          (document.fullscreenEnabled
            ? btn("full", "Toàn màn hình", "Maximize")
            : "") +
          select(
            "quality",
            "Đồ họa",
            ["Siêu thấp", "Thấp", "Trung bình", "Cao", "Siêu cao"].map(
              (n, i) => [i, n],
            ),
          ) +
          select("res", "Độ phân giải", [
            [0.7, "70%"],
            [1, "100%"],
            [1.2, "120%"],
          ]) +
          select("fps", "Giới hạn FPS", [
            [30, 30],
            [60, 60],
          ]) +
          select(
            "npc",
            "Dân làng",
            [0, 2, 4, 6].map((i) => [i, i]),
          ) +
          select("anim", "Hoạt ảnh", [
            [140, "Thấp"],
            [85, "Cao"],
          ]) +
          Object.entries({
            shadow: "Bóng đổ",
            light: "Ánh sáng",
            weather: "Mưa",
            water: "Mặt nước",
            dust: "Hạt sáng",
          })
            .map(([id, n]) =>
              select(id, n, [
                [0, "Tắt"],
                [1, "Bật"],
              ]),
            )
            .join("") +
          "<b>Phím tắt</b>" +
          Object.entries({ use: "e", bag: "b", map: "m", phone: "p" })
            .map(
              ([id, key]) =>
                "<label>" +
                (tabs[id]?.[1] || "Tương tác") +
                '<input data-key="' +
                id +
                '" maxlength="1" value="' +
                (settings[id] || key) +
                '"></label>',
            )
            .join("");
        break;
      }
      default:
        return;
    }
  $("h2").textContent = title;
  const previous = redraw &&
    $(".goods") && [$(".goods").scrollLeft, $(".goods").scrollTop];
  $("section").innerHTML = html;
  tick();
  if (!dialog.open) dialog.showModal();
  if (!redraw) dialog.scrollTop = 0;
  const goods = $(".goods");
  if (goods) {
    if (previous) goods.scrollTo(...previous);
    else {
      const active = goods.querySelector('[aria-pressed="true"]');
      const top = active.offsetTop - goods.firstElementChild.offsetTop;
      const left = active.offsetLeft - goods.firstElementChild.offsetLeft;
      if (top + active.offsetHeight > goods.clientHeight)
        goods.scrollTop = top - 60;
      if (left + active.offsetWidth > goods.clientWidth)
        goods.scrollLeft = left - 60;
    }
  }
  if ($("#outfit")) previewOutfit();
}
function direct(k) {
  dialog.close();
  if (sites[k]) game.visit(k);
  else go(k);
}
dialog.oncancel = () => {
  if (screen === "catalog") estate.dispatch("done");
};
dialog.onclose = () => {
  if (!dialog.open) document.body.append($("#toast"));
};
document.onclick = (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  const { go: k, visit: v, act: a } = el.dataset;
  if (el.dataset.trade)
    return !busy && trade.select(el.dataset.trade, el.dataset.key, screen);
  if (el.dataset.plan) {
    if (["village", "enter"].includes(el.dataset.plan)) dialog.close();
    estate.dispatch(el.dataset.plan);
    return;
  }
  if (el.id === "close") {
    if (screen === "catalog") estate.dispatch("done");
    returnTo = null;
    dialog.close();
  } else if (el.id === "quest") direct(goal()[0]);
  else if (k) go(k);
  else if (v) direct(v);
  else if (a) {
    const [action, value] = a.split(":");
    call(
      action,
      action === "pickup"
        ? { id: Number(value) }
        : action === "sow"
          ? { crop: value, cell: game.cell() }
          : action === "list"
            ? { price: Number($("#price").value) }
            : { id: value },
    );
  }
};
document.onsubmit = (e) => {
  e.preventDefault();
  const b = Object.fromEntries(new FormData(e.target));
  b.coat = Number(b.coat);
  if (b.charm !== undefined) b.charm = Number(b.charm);
  call(e.target.hasAttribute("data-look") ? "appearance" : screen, b);
};
document.onchange = (e) => {
  const { set, key } = e.target.dataset,
    v = e.target.value.toLowerCase();
  if (set) {
    if (v === "") delete settings[set];
    else settings[set] = Number(v);
  }
  if (key) {
    if (/^[a-z0-9]$/.test(v) && !"wasd".includes(v)) settings[key] = v;
    else {
      toast("Chọn một chữ hoặc số khác WASD");
      go("settings");
    }
  }
  save();
  refresh();
};
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) call("state");
});
window.addEventListener("online", () => call("state"));
setInterval(() => {
  if (!document.hidden) tick();
}, 500);
refresh();
tick();
call("state");
