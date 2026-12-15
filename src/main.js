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
  };
const game = scene({ go, getPlayer: () => p, refresh, now });
function toast(s) {
  (dialog.open ? dialog : document.body).append($("#toast"));
  clearTimeout(notice);
  $("#toast").textContent = s;
  notice = setTimeout(() => ($("#toast").textContent = ""), 3500);
}
function goal() {
  if (!p) return ["account", "Bắt đầu lập nghiệp"];
  if (p.shift)
    return p.shift.type === "fish"
      ? ["dock", "Kéo lưới tại bến"]
      : ["market", "Giao kiện hàng ở chợ"];
  if (p.batch) return ["home", "Nhận gạo từ xưởng"];
  if (p.items.rice) return ["market", "Bán gạo ở chợ"];
  if (p.items.paddy >= 6)
    return p.mill || p.money >= 165000
      ? ["home", p.mill ? "Xay lúa thành gạo" : "Mở xưởng tại nhà"]
      : ["market", "Mang lúa đến chợ"];
  if (p.items.fish) return ["market", "Mang cá đến chợ"];
  if (p.plot === 1 && !p.items.seed)
    return p.money >= 9000
      ? ["market", "Mua giống ở chợ"]
      : ["dock", "Nhận việc giao hàng"];
  return [
    "field",
    [
      "Cuốc đất ở ruộng lúa",
      "Gieo hạt giống",
      "Tưới ruộng",
      "Canh ngày thu hoạch",
    ][p.plot],
  ];
}
function refresh(near = game.near()) {
  portrait(p?.coat || 0);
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
    icon(near ? sites[near][3] : "Navigation") +
    (near ? sites[near][2] : p ? "Đi tới" : "Vào làng") +
    " <kbd>" +
    (settings.use || "E").toUpperCase() +
    "</kbd>";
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
    p = data.p;
    offers = data.offers || [];
    prices = data.prices;
    offset = (data.t || Date.now()) - Date.now();
    refresh();
    if (data.msg) {
      toast(data.msg);
      game.work();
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
  if (p && $("meter"))
    $("meter").value = Math.min(
      100,
      p.energy + Math.floor((t - p.rest) / 5000),
    );
}
const noticeXu =
  '<aside class="xu"><b>Trò chơi miễn phí, phi lợi nhuận</b>Xu chỉ dùng trong Cơ Nghiệp Việt Online. Không thể nạp, rút hay quy đổi Xu và vật phẩm thành tiền thật. Không mua bán bằng tiền thật giữa người chơi.</aside>';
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
  screen = k;
  let title = sites[k]?.[2] || tabs[k]?.[1],
    html = "";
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
          ? '<label>Màu áo<select name="coat"><option value="0">Xanh ngọc</option><option value="1">Đỏ gạch</option><option value="2">Tím</option><option value="3">Xanh lá</option></select></label><p>Khởi đầu với nhà, một thửa ruộng, cuốc, bình tưới, giống lúa và 35.000 Xu.</p>' +
            noticeXu
          : "") +
        "<button>" +
        (reg ? "Vào làng" : "Đăng nhập") +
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
        act("logout", "Đăng xuất");
      break;
    case "map":
      html =
        '<img alt="Làng An Bình" src="/village.webp">' +
        Object.keys(sites).map(visit).join("");
      break;
    case "guide":
      html =
        "<p>Chọn nhãn địa điểm để đi đến đó. Dùng cần ảo hoặc WASD và phím mũi tên để đi bộ. Chụm hai ngón hoặc lăn chuột để thu phóng.</p>" +
        btn(goal()[0], goal()[1], "Navigation", "visit") +
        "<p>Cuốc đất, gieo rồi tưới. Trong lúc đợi lúa chín, hãy đến bến đò nhận hàng và giao cho chợ. Bán lúa để dành 165.000 Xu mở xưởng tại nhà.</p><p>Giá lúa và gạo giảm khi nhiều người bán. Bạn có thể giữ hàng hoặc ký gửi cho người chơi khác.</p>";
      break;
    case "bag":
      html =
        Object.entries(labels)
          .map(([k, l]) => row(l, p.items[k]))
          .join("") +
        row("Dụng cụ", "Cuốc, bình tưới, lưới") +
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
      html =
        row("Giống lúa", p.items.seed) +
        row("Số vụ đã gặt", p.harvests) +
        [
          act("hoe", "Cuốc đất", "Hammer"),
          p.items.seed ? act("sow", "Gieo hạt", "Sprout") : visit("market"),
          act("water", "Tưới nước", "CloudRain"),
          timer(p.ready, "harvest", "Gặt lúa"),
        ][p.plot] +
        (p.plot === 3 ? visit("dock") : "");
      break;
    case "dock":
      html = p.shift
        ? p.shift.type === "fish"
          ? timer(p.shift.end, "catch", "Kéo lưới")
          : visit("market")
        : act("shift", "Chở hàng tới chợ · 12.500 Xu", "Anchor") +
          act("fish", "Thả lưới · 18 giây", "Fish");
      break;
    case "market":
      html =
        (p.shift?.type === "shift"
          ? timer(p.shift.end, "deliver", "Giao kiện hàng")
          : "") +
        act("seed", "Mua túi giống · 9.000 Xu", "Sprout") +
        ["paddy", "rice", "fish"]
          .map(
            (k) =>
              row(labels[k], money(prices[k])) +
              (p.items[k]
                ? act(
                    "sell:" + k,
                    "Bán hết · " + money(p.items[k] * prices[k]),
                    "Coins",
                  )
                : ""),
          )
          .join("") +
        "<b>Chợ người chơi · Lô 6 kg lúa</b>" +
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
      screen = "market";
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
          ["Siêu thấp", "Thấp", "Trung bình", "Cao", "Siêu cao"].map((n, i) => [
            i,
            n,
          ]),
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
  $("section").innerHTML = html;
  tick();
  if (!dialog.open) dialog.showModal();
  if (!redraw) dialog.scrollTop = 0;
}
function direct(k) {
  dialog.close();
  if (sites[k]) game.visit(k);
  else go(k);
}
dialog.onclose = () => {
  if (!dialog.open) document.body.append($("#toast"));
};
document.onclick = (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  const { go: k, visit: v, act: a } = el.dataset;
  if (el.id === "close") {
    returnTo = null;
    dialog.close();
  } else if (el.id === "quest") direct(goal()[0]);
  else if (k) go(k);
  else if (v) direct(v);
  else if (a) {
    const [action, value] = a.split(":");
    call(
      action,
      action === "sell"
        ? { item: value }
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
  call(screen, b);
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
