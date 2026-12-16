import { googleButton, resetGoogle } from "./google";
import { phone } from "./phone";
import { timing } from "../shared/workers";
import { clockFace, weatherPanel, storePanel } from "./seasons";
import { season, protection, storage } from "../shared/seasons";
import { shareOfCost } from "../shared/trade";
import "./seasons.css";
import { items as produce, goods, dishes } from "../shared/trade";
import { previewOutfit } from "./characters";
import { trading, itemImage } from "./trade";
import { createEstate } from "./estate";
import { plots, tasks, priority, status, crops } from "../shared/rice";
import "./style.css";
import { illustrate } from "./themes";
import { img, seedTray, recipe } from "./pictures";
import {
  createElement,
  Eye,
  EyeOff,
  LockKeyhole,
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
  Shirt,
  Hammer,
  Moon,
  Navigation,
} from "lucide";
import { scene, sites, portrait, settings, save } from "./world";
import "./trade.css";
import "./orchard.css";
import "./welcome.css";
import { community } from "./life";
import "./hud.css";
import { wind } from "./breeze";
wind(document.querySelector("#breeze"));
const icons = {
  Eye,
  EyeOff,
  LockKeyhole,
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
  Shirt,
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
let pending = null;
let googleEnabled = false,
  googleLinked = false,
  googleProof = null;
const googleSlot =
  '<div id="googleButton" aria-live="polite">Đang tải Google…</div>';
function googleSignIn(credential) {
  if (!dialog.open) return;
  if (busy) {
    setTimeout(() => googleSignIn(credential), 100);
    return;
  }
  if (screen === "googleConnect" && p) {
    googleProof = credential;
    go("googleLink");
  } else if (!p && ["register", "login"].includes(screen)) {
    call("google", { credential });
  }
}
let p = null,
  prices,
  offers = [],
  offset = 0,
  busy = false,
  screen = "",
  retry,
  notice,
  offline = false;
const dialog = $("dialog"),
  now = () => Date.now() + offset,
  money = (n) => n.toLocaleString("vi-VN") + " Xu";
const mobile = phone({ send: call, now, go });
const trade = trading({ send: call, go, now, toast });
const estate = createEstate({
  player: () => p,
  getOffers: () => offers,
  now,
  go,
  send: call,
  toast,
});
const life = community({ get: () => p, send: call, go, now, toast, estate });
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
  if (p.cooking && p.cooking.until <= now()) return ["kitchen", "Nhận món"];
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
  if (produce.some((k) => p.items[k])) return ["market", "Hỏi giá thương lái"];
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
  const task = waiting
    ? label === "Bón phân"
      ? "compost"
      : "wait"
    : tasks[cell.stage];
  const text =
    "#" +
    (i + 1) +
    (cell.crop ? " · " + crops[cell.crop].name : "") +
    (waiting ? " · " + Math.ceil((cell.ready - now()) / 1000) + "s" : "");
  if (el.textContent !== text) el.textContent = text;
  if (use.dataset.task !== label) {
    use.dataset.task = label;
    showAction(task, label);
  }
}
function showAction(id, label) {
  const use = $("#use");
  use.title = label + " (" + (settings.use || "E").toUpperCase() + ")";
  use.setAttribute("aria-label", label);
  use.innerHTML = img(id);
}
function refresh(near = game.near()) {
  document.body.classList.toggle("welcome", !p);
  if (p) portrait(p);
  $("#name").textContent = p?.name || "";
  $("#cash").innerHTML = p ? img("coins") + money(p.money) : "";
  $("#energy").innerHTML = p
    ? icon("Zap") +
      '<meter max="100" value="' +
      Math.min(100, p.energy + Math.floor((now() - p.rest) / 5000)) +
      '"></meter>'
    : "";
  const bag = document.querySelector('nav [data-go="bag"]');
  const stock = p && storage(p, offers);
  bag.classList.toggle("crowded", !!p && stock.free < 10);
  bag.title = p ? "Kho · " + stock.used + " / " + stock.limit : "Túi đồ";
  const [destination, label] = goal(),
    quest = $("#quest");
  quest.innerHTML = img(p ? destination : "guide") + icon("ChevronRight");
  quest.title = label;
  quest.setAttribute("aria-label", label);
  showAction(
    near === "produce" ? "feed" : near || (p ? destination : "home"),
    near === "produce" ? estate.label : near ? sites[near][2] : label,
  );
  $("#use").dataset.task = "";
  updateFarm();
}
async function call(action, extra = {}) {
  if (busy) return;
  const s = season(now());
  if (
    p &&
    s.phase === "active" &&
    !protection(p, s) &&
    s.event.action === (action === "sweep" ? extra.task : action) &&
    extra.ack !== s.turn
  ) {
    pending = { action, extra, version: p.version, turn: s.turn };
    go("sky");
    return;
  }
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
      if (data.maintenance) {
        retry = setTimeout(() => call("state"), 15000);
        return;
      }
      if (action.startsWith("google")) resetGoogle();
      if (
        action !== "login" &&
        action !== "register" &&
        !action.startsWith("google")
      )
        retry = setTimeout(() => call("state"), 400);
      return;
    }
    if (data.newGoogle) {
      googleProof = extra.credential;
      go("googleRegister");
      return;
    }
    const enableGoogle = !googleEnabled && data.googleClient;
    googleEnabled = !!data.googleClient;
    googleLinked = !!data.googleLinked;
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
        action === "serve" ||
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
    mobile.sync(p, data.market);
    life.sync(data, action === "social" ? extra.op : action);
    if (entered) dialog.close();
    if (p && entered) estate.switchMap(true);
    if (action === "guard") {
      pending = null;
      dialog.close();
    }
    if (action === "expand" || action === "appearance") dialog.close();
    refresh();
    if (data.msg) {
      toast(data.msg);
      if (action !== "social" && action !== "acquire")
        game.work(action, extra.cell, previousCrop, gains);
      if (tasks.includes(action) && dialog.open && screen === "field")
        dialog.close();
    }
    if (
      enableGoogle &&
      dialog.open &&
      ["register", "login"].includes(screen) &&
      !$("#googleButton")
    ) {
      $(".identity").innerHTML = googleSlot;
      googleButton($("#googleButton"), googleSignIn);
    }
    if (
      [
        "register",
        "login",
        "logout",
        "google",
        "googleRegister",
        "googleLink",
      ].includes(action)
    ) {
      googleProof = null;
      resetGoogle();
      dialog.close();
      if (p)
        toast(
          action === "googleLink"
            ? "Đã liên kết Google với " + p.name
            : "Mừng " + p.name + " về quê!",
        );
    } else if (
      dialog.open &&
      screen !== "account" &&
      !screen.startsWith("google") &&
      screen !== "settings" &&
      screen !== "login" &&
      screen !== "register" &&
      document.activeElement.tagName !== "INPUT"
    )
      go(screen, true);
    if (!p && !dialog.open) go("login");
  } catch {
    offline = true;
    toast("Mất kết nối · Đang thử lại");
    retry = setTimeout(() => call("state"), 5000);
  } finally {
    busy = false;
  }
}
function btn(key, s, i = "ChevronRight", kind = "go") {
  return (
    '<button type="button" data-' +
    kind +
    '="' +
    key +
    '">' +
    icon(i) +
    s +
    "</button>"
  );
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
  mobile.tick();
  updateFarm();
  const t = now(),
    m = Math.floor(t / 500) % 1440;
  const normalTime =
    icon(m < 360 || m > 1080 ? "Moon" : "Sun") +
    String(Math.floor(m / 60)).padStart(2, 0) +
    ":" +
    String(m % 60).padStart(2, 0);
  clockFace(p, t, normalTime, go, screen, dialog.open);
  for (const e of document.querySelectorAll("[data-end]")) {
    const n = Math.ceil((e.dataset.end - t) / 1000);
    e.disabled = n > 0;
    e.textContent = e.dataset.label + (n > 0 ? " · " + n + " giây" : "");
  }
  if (p && goal()[1] !== $("#quest").title) refresh();
  if (p && $("meter"))
    $("meter").value = Math.min(
      100,
      p.energy + Math.floor((t - p.rest) / 5000),
    );
}
function entrance(reg) {
  const tab = (key, label) =>
    '<button type="button" aria-pressed="' +
    (screen === key) +
    '" data-go="' +
    key +
    '">' +
    label +
    "</button>";
  return (
    '<div class="authTabs">' +
    tab("login", "Đăng nhập") +
    tab("register", "Tạo nhân vật") +
    "</div>" +
    '<form class="access"><label>' +
    icon("UserRound") +
    '<input required name="name" aria-label="Tên nhân vật" minlength="3" maxlength="20" placeholder="Tên nhân vật" autocomplete="username"></label>' +
    "<label>" +
    icon("LockKeyhole") +
    '<input type="password" required name="password" aria-label="Mật khẩu" minlength="10" maxlength="100" placeholder="' +
    (reg ? "Mật khẩu từ 10 ký tự" : "Mật khẩu") +
    '" autocomplete="' +
    (reg ? "new" : "current") +
    '-password"><button type="button" id="reveal" aria-label="Hiện mật khẩu">' +
    icon("Eye") +
    "</button></label>" +
    (reg ? wardrobe() : "") +
    '<button class="start">' +
    (reg ? "Tạo nông trại" : "Vào làng") +
    icon("ChevronRight") +
    "</button></form>" +
    '<div class="identity">' +
    (googleEnabled ? googleSlot : "") +
    "</div>"
  );
}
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
    ["Mặc định", "Đỏ gạch", "Tím", "Xanh lá"]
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
    "</select></label></div></div>"
  );
}
function go(k, redraw = false) {
  if (!p && !["login", "register", "googleRegister"].includes(k)) k = "login";
  if (k === "sail") {
    dialog.close();
    game.sail();
    return;
  }
  if (k === "personal" || k === "closet") {
    life.reset(k === "personal" ? "profile" : "closet");
    k = "life";
    redraw = true;
  }
  if (k === "life" && !redraw) {
    if (busy) return toast("Chờ lưu trại một chút nhé");
    life.reset("board");
  }
  if (k === "use") {
    if (game.near()) go(game.near());
    else direct(goal()[0]);
    return;
  }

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
      case "googleRegister":
        title = "Đặt tên nhân vật";
        html =
          '<p>Google này chưa có nông trại.</p><form><input required name="name" minlength="3" maxlength="20" placeholder="Tên nhân vật">' +
          wardrobe() +
          "<button>Tạo trại với Google</button></form>" +
          btn("login", "Đã có trại · Đăng nhập để liên kết", "UserRound");
        break;
      case "googleConnect":
        title = "Liên kết Google";
        html =
          "<p>Chọn tài khoản Google để đăng nhập vào trại " +
          p.name +
          ".</p>" +
          googleSlot +
          btn("account", "Quay lại");
        break;
      case "googleLink":
        title = "Xác nhận liên kết";
        html =
          "<p>Nhập mật khẩu hiện tại của nhân vật " +
          p.name +
          ' để giữ trại này khi đăng nhập bằng Google.</p><form><input type="password" name="password" required minlength="10" maxlength="100" autocomplete="current-password" placeholder="Mật khẩu trong game"><button>Liên kết Google</button></form>' +
          btn("account", "Hủy");
        break;
      case "register":
      case "login": {
        const reg = k === "register";
        title = reg ? "Tạo nhân vật" : "Đăng nhập";
        html = entrance(reg);
        break;
      }
      case "life":
        [title, html] = life.render();
        break;
      case "account":
        title = p.name;
        html =
          btn("closet", "Tủ đồ", "Shirt") +
          btn("personal", "Hồ sơ", "UserRound") +
          row("Vốn hiện có", money(p.money)) +
          row("Vụ lúa", p.harvests) +
          row("Tài sản", "Nhà, ruộng" + (p.mill ? ", xưởng" : "")) +
          (googleLinked
            ? "<p>✓ Đã liên kết Google</p>"
            : googleEnabled
              ? btn("googleConnect", "Liên kết Google", "UserRound")
              : "") +
          act("logout", "Đăng xuất");
        break;
      case "map":
        html =
          (p
            ? '<button data-plan="' +
              (estate.active ? "village" : "enter") +
              '">' +
              img(estate.active ? "village" : "enter") +
              (estate.active ? "Về làng" : "Nông trại") +
              "</button>"
            : "") +
          '<div class="destinations">' +
          Object.entries(sites)
            .map(
              ([k, [, , name]]) =>
                '<button data-visit="' +
                k +
                '">' +
                img(k) +
                "<b>" +
                name +
                "</b></button>",
            )
            .join("") +
          "</div>" +
          estate.animalMap();
        break;
      case "guide":
        html =
          "<p>Chọn nhãn địa điểm để đi đến đó. Dùng cần ảo hoặc WASD và phím mũi tên để đi bộ. Chụm hai ngón hoặc dùng − và + để thu phóng. La bàn đưa bạn về nhân vật.</p><p>Vào Bếp làng để nấu. Chọn món trong Túi đồ để ăn hoặc mang ra chợ bán. Thỏ ăn cà rốt, dê ăn bắp cải, vịt ăn bắp. Chạm thùng ong để lấy mật. Giá vốn không tính công sức và phí xây dựng.</p>" +
          btn(goal()[0], goal()[1], "Navigation", "visit") +
          "<p>Điện thoại nhận đơn theo phiên 90 giây. Chọn người làm theo chuyên môn. Ca tính theo giờ thực và không tự gia hạn. Giảm thời gian cho các lượt bắt đầu trong ca, tối đa 50%. Nhà vườn thêm một chỗ, nhà lầu thêm hai chỗ.</p><p>Mở ba lô để xem sức chứa. Mỗi kg, lít, vật phẩm hoặc túi giống dùng một chỗ. Lúa ký gửi vẫn giữ chỗ. Đầy kho thì bán bớt hoặc xây và nâng cấp kho. Sản phẩm chưa nhận vẫn chờ tại nơi sản xuất.</p><p>Chạm đồng hồ để xem thiên tai. Bốn luống thu đầu được miễn. Từ lúc có cảnh báo, dùng 6 thể lực để bảo vệ cả đợt hoặc chờ qua 90 giây. Không mất hàng khi vắng mặt.</p>" +
          "<p>Trong nông trại, chọn Xây để đặt vật thể. Kéo bản đồ để tìm đất trống. Chạm công trình rồi chọn Dời, Xoay hoặc Cất. Chọn Làm ruộng để quét nhiều luống cùng lúc, sau đó nhấn Làm.</p>" +
          "<p>Chạm một luống đất để tới gần. Chạm lại hoặc nhấn nút tương tác để cuốc, gieo, tưới và thu hoạch. Dùng 2 kg bắp cho đàn vật nuôi ăn để thu sữa và trứng. Trong lúc đợi lúa chín, hãy đến bến đò nhận hàng và giao cho chợ. Bán lúa để dành 165.000 Xu mở xưởng tại nhà.</p><p>Mở bảng Giá chợ để xem giá của ba thương lái. Mỗi 90 giây chợ đổi giá và hạn mức. Nút Canh giá báo khi giá tốt nhất tăng trong lúc chơi. Chạm Ra chợ bán để gặp thương lái. Chọn người mua và số lượng, kiểm tra lãi lỗ rồi xác nhận. Giá lúa và gạo giảm khi nhiều người bán. Bạn có thể giữ hàng hoặc ký gửi cho người chơi khác.</p>";
        break;
      case "sky":
        [title, html] = weatherPanel(p, now(), pending);
        break;
      case "bag": {
        title = "Kho & túi đồ";
        const owned = ["seed", ...produce].filter((k) => p.items[k]);
        html =
          storePanel(p, offers) +
          '<div class="baggrid">' +
          owned
            .map((k) => {
              const [label, unit] = goods[k] || ["Giống lúa", "túi"];
              const eat = dishes[k];
              return `<div>${itemImage(k)}<b>${label}</b><small>${p.items[k]} ${unit}</small>${eat ? '<button data-act="eat:' + k + '">Ăn +' + eat.energy + " ⚡</button>" : ""}</div>`;
            })
            .join("") +
          "</div>" +
          (owned.length ? "" : "<p>Túi trống</p>") +
          (p.items.seed && storage(p, offers).free < 10
            ? act(
                "returnSeed",
                "Trả 1 túi giống · +" + money(shareOfCost(p, "seed", 1) ?? 0),
              )
            : "") +
          btn("quotes", "So giá", "Coins") +
          visit("market");
        break;
      }
      case "kitchen": {
        const meal = p.cooking;
        html = meal
          ? `<div class="production">${img(meal.item)}<b>${goods[meal.item][0]} × ${dishes[meal.item].qty}</b></div>` +
            timer(meal.until, "serve", "Nhận món")
          : '<div class="dishes">' +
            Object.entries(dishes)
              .map(([id, r]) => {
                const missing = Object.entries(r.inputs).some(
                  ([k, v]) => !(p.items[k] >= v),
                );
                return `<article><strong>${goods[id][0]} · +${r.energy} ⚡</strong>${recipe(r.inputs, id, r.qty, timing(p, now(), r.seconds * 1000, "kitchen") / 1000, p)}<button data-act="cook:${id}" ${missing ? "disabled" : ""}>Nấu</button></article>`;
              })
              .join("") +
            "</div>";
        html += btn("bag", "Túi đồ", "Backpack");
        break;
      }
      case "phone":
        html = mobile.render(redraw);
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
                      (p.staff ? "9.000" : "5.000") +
                      " Xu / " +
                      timing(p, now(), p.staff ? 12000 : 42000, "grain") /
                        1000 +
                      " giây",
                  ) +
                  (!p.staff
                    ? act("hire", "Thuê thợ · 25.000 Xu + 4.000 Xu/mẻ")
                    : "")));
        break;
      case "field":
        title = "Hạt giống · #" + (game.cell() + 1);
        html =
          '<div class="supplies">' +
          img("seed") +
          p.items.seed +
          img("coins") +
          money(p.money) +
          "</div>" +
          seedTray(p, false, now()) +
          (!p.items.seed ? visit("market") : "");
        break;
      case "pen":
        html =
          '<div class="recipe">' +
          img("corn") +
          (p.items.corn || 0) +
          "/2 ➜ " +
          img("milk") +
          "×2 + " +
          img("eggs") +
          "×4 ◷ " +
          timing(p, now(), 60000, "pen") / 1000 +
          "s</div>" +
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
          : act(
              "fish",
              "Thả lưới · " + timing(p, now(), 18000, "dock") / 1000 + " giây",
              "Fish",
            );
        break;
      case "dock":
        html = p.shift
          ? visit(p.shift.type === "fish" ? "fishing" : "market")
          : act("shift", "Nhận đơn giao hàng tới chợ · 12.500 Xu", "Anchor");
        if (p.ride === 5)
          html += btn(
            "sail",
            "Dạo sông 24 giây · Di chuyển để về bến",
            "Anchor",
          );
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
            weather: "Hiệu ứng thiên tai",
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
  const position = redraw ? $("#mobile .stream")?.scrollTop : 0;
  $("section").innerHTML = html;
  if (position && $("#mobile:not(.entering) .stream"))
    $("#mobile .stream").scrollTop = position;
  tick();
  if (!dialog.open) p ? dialog.showModal() : dialog.show();
  if (!redraw) dialog.scrollTop = 0;
  const productList = $(".goods");
  if (productList) {
    if (previous) productList.scrollTo(...previous);
    else {
      const active = productList.querySelector('[aria-pressed="true"]');
      const top = active.offsetTop - productList.firstElementChild.offsetTop;
      const left = active.offsetLeft - productList.firstElementChild.offsetLeft;
      if (top + active.offsetHeight > productList.clientHeight)
        productList.scrollTop = top - 60;
      if (left + active.offsetWidth > productList.clientWidth)
        productList.scrollLeft = left - 60;
    }
  }
  if (k === "life") life.mounted();
  if ($("#outfit")) previewOutfit();
  if ($("#googleButton")) googleButton($("#googleButton"), googleSignIn);
  if (!["googleLink", "googleRegister"].includes(k)) googleProof = null;
}
function direct(k) {
  dialog.close();
  if (sites[k]) game.visit(k);
  else go(k);
}
dialog.oncancel = (event) => {
  if (!p) return event.preventDefault();
  pending = null;
  if (screen === "catalog") estate.dispatch("done");
};
dialog.onclose = () => {
  if (!dialog.open) {
    googleProof = null;
    document.body.append($("#toast"));
  }
};
document.onclick = (e) => {
  const el = e.target.closest("button");
  if (!el) return;
  const { go: k, visit: v, act: a } = el.dataset;

  if (el.dataset.life) return !busy && life.click(el.dataset.life);
  if (el.id === "reveal") {
    const input = $(".access [name=password]");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    el.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
    el.innerHTML = icon(show ? "EyeOff" : "Eye");
    return;
  }
  if (el.dataset.mobile)
    return !busy && mobile.select(el.dataset.mobile, Number(el.dataset.id));
  if (el.dataset.accept) {
    const job = pending;
    pending = null;
    dialog.close();
    if (!job || job.version !== p.version || job.turn !== season(now()).turn)
      return toast("Đợt đã đổi · chọn lại thao tác");
    call(job.action, { ...job.extra, ack: job.turn });
    return;
  }
  if (k === "sky" || el.id === "close") pending = null;
  if (el.dataset.trade)
    return !busy && trade.select(el.dataset.trade, el.dataset.key, screen);
  if (el.dataset.plan) {
    if (["village", "enter"].includes(el.dataset.plan)) dialog.close();
    estate.dispatch(el.dataset.plan);
    return;
  }
  if (el.id === "close") {
    if (screen === "catalog") estate.dispatch("done");
    dialog.close();
  } else if (el.id === "quest") direct(goal()[0]);
  else if (k) go(k);
  else if (v) direct(v);
  else if (a) {
    const [action, value] = a.split(":");
    call(
      action,
      action === "guard"
        ? { turn: Number(value) }
        : action === "cook" || action === "eat"
          ? { item: value }
          : action === "pickup"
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
  if (screen === "googleRegister" || screen === "googleLink") {
    return call(screen, { ...b, credential: googleProof, farmId: p?.id });
  }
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
// Check revocation without blocking player input or redrawing open dialogs.
setInterval(async () => {
  if (!p || document.hidden || busy || offline) return;
  const current = p;
  try {
    const r = await fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "state", poll: true }),
      signal: AbortSignal.timeout(10000),
    });
    if (!r.ok) return;
    const data = await r.json();
    if (
      p === current &&
      !busy &&
      (data.id !== p.id || data.version !== p.version)
    )
      call("state");
  } catch {
    /* The next foreground action handles connectivity errors. */
  }
}, 30000);
window.addEventListener("online", () => call("state"));
setInterval(() => {
  if (!document.hidden) tick();
}, 500);
refresh();
tick();
go("login");
call("state");
