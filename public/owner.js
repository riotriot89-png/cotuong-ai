const $ = (s) => document.querySelector(s),
  form = $("form");
let setup = false,
  data,
  page = "farms",
  filter = "all",
  expire;
const num = (n) => n.toLocaleString("vi-VN");
function notice(s) {
  $("#notice").textContent = s;
}
async function request(op, fields = {}) {
  const r = await fetch("/api/owner", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ op, ...fields }),
    cache: "no-store",
    signal: AbortSignal.timeout(16000),
  });
  const result = await r.json();
  if (!r.ok) {
    if (r.status === 401) lock();
    throw Error(result.error || "Không thể kết nối");
  }
  return result;
}
function cell(node, kind, s) {
  const el = document.createElement(kind);
  el.textContent = s;
  node.append(el);
  return el;
}
function lock() {
  clearTimeout(expire);
  ++generation;
  data = null;
  filter = "all";
  detail.close();
  selectPage("farms");
  $("nav").hidden = true;
  $("#summary").textContent = "";
  $("footer").textContent = "";
  $("dl").replaceChildren();
  $("#tasks").replaceChildren();
  $("#playerName").textContent = "";
  $("#stock").replaceChildren();
  inventory = null;
  $("article").hidden = $("#exit").hidden = true;
  $("table").replaceChildren();
  $("#totals").replaceChildren();
  for (const btn of filters) btn.querySelector("b").textContent = "";
  $("#search").value = "";
  form.reset();
  form.hidden = false;
}
const actions = {
  acquire: "Shop",
  kick: "Đăng xuất",
  ban: "Khóa",
  unban: "Mở khóa",
  grant: "Tặng Xu",
  sell: "Bán cho thương lái",
  order: "Giao đơn",
  deliver: "Tiền công giao hàng",
  returnSeed: "Trả giống",
  list: "Ký gửi lúa",
  cancel: "Rút lô lúa",
  take: "Mua lô lúa",
  soldLot: "Bán lô lúa",
  seed: "Mua giống",
  sow: "Gieo hạt",
  water: "Tưới",
  hoe: "Cuốc đất",
  harvest: "Thu hoạch",
  recruit: "Thuê người",
  build: "Xây dựng",
  expand: "Mở rộng",
  fish: "Thả lưới",
  catch: "Kéo lưới",
  eat: "Ăn",
  cook: "Nấu ăn",
  collect: "Thu sản phẩm",
  guard: "Chống thiên tai",
  feed: "Cho ăn",
  shift: "Nhận giao hàng",
};
const filters = document.querySelectorAll("[data-filter]");
const detail = $("dialog");
const match = {
  all: () => true,
  online: (o) => o.online,
  offline: (o) => !o.online,
  banned: (o) => o.banned,
};
function normalized(s) {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replaceAll("đ", "d");
}
function taskButton(node, task, o) {
  const btn = cell(node, "button", task === "kick" ? "Kick" : actions[task]);
  btn.dataset.task = task;
  btn.onclick = async () => {
    const raw = task === "grant" ? prompt("Số Xu tặng " + o.name) : "0";
    if (raw === null) return;
    const amount = /^\d+$/.test(raw.trim()) ? Number(raw) : NaN;
    if (task === "grant" && (!Number.isSafeInteger(amount) || amount <= 0))
      return notice("Nhập số Xu nguyên dương.");
    const label =
      task === "grant"
        ? "Tặng " + num(amount) + " Xu cho"
        : task === "kick"
          ? "Đăng xuất mọi thiết bị của"
          : actions[task] + " tài khoản";
    if (!confirm(label + " " + o.name + "?")) return;
    btn.disabled = true;
    try {
      await request("manage", { task, id: o.id, version: o.version, amount });
      detail.close();
      await load();
    } catch (e) {
      detail.close();
      notice(e.message);
    } finally {
      btn.disabled = false;
    }
  };
  return btn;
}
function manage(o) {
  $("#playerName").textContent = o.name;
  const list = $("dl"),
    controls = $("#tasks");
  list.replaceChildren();
  controls.replaceChildren();
  for (const [key, value] of [
    ["Trạng thái", o.banned ? "Đã khóa" : o.online ? "Online" : "Offline"],
    ["Số dư", num(o.money) + " Xu"],
    ["Doanh thu", num(o.sales) + " Xu"],
    ["Số ngày lập nghiệp", num(o.days)],
    ["Đất", o.land + " × " + o.land],
    ["Lượt kéo lưới", num(o.catches)],
  ]) {
    cell(list, "dt", key);
    cell(list, "dd", value);
  }
  for (const task of o.banned ? ["unban"] : ["kick", "ban"])
    taskButton(controls, task, o);
  detail.showModal();
}
$("#close").onclick = () => detail.close();
function draw() {
  if (!data || page === "catalog") return;
  const ledger = page === "history";
  const table = $("table"),
    term = normalized($("#search").value);
  $("#filters").hidden = ledger;
  $("#totals").hidden = !ledger;
  if (ledger)
    $("#totals").textContent =
      "Tổng số dư · " +
      num(data.players.reduce((s, p) => s + p.money, 0)) +
      " Xu";
  for (const button of filters) {
    const key = button.dataset.filter;
    button.setAttribute("aria-pressed", String(filter === key));
    button.querySelector("b").textContent = data.players.filter(
      match[key],
    ).length;
  }
  table.classList.toggle("players", !ledger);
  table.replaceChildren();
  const head = table.createTHead().insertRow(),
    body = table.createTBody();
  for (const label of ledger
    ? ["Thời điểm", "Người chơi", "Thao tác", "Thay đổi Xu"]
    : ["Người chơi", "Trạng thái", "Số dư (Xu)", "Thao tác"])
    cell(head, "th", label);
  for (const o of ledger ? data.ledger : data.players) {
    if (!normalized(o.name).includes(term) || (!ledger && !match[filter](o)))
      continue;
    const tr = body.insertRow();
    if (ledger) {
      cell(tr, "td", new Date(o.at).toLocaleString("vi-VN"));
      cell(tr, "td", o.name);
      cell(tr, "td", actions[o.action] ?? o.action);
      cell(tr, "td", (o.delta > 0 ? "+" : "") + num(o.delta));
      continue;
    }
    const name = tr.insertCell();
    cell(name, "span", o.name[0].toUpperCase()).className = "initial";
    cell(name, "strong", o.name);
    const status = tr.insertCell();
    cell(status, "span", o.online ? "Online" : "Offline").className = o.online
      ? "online"
      : "offline";
    if (o.banned) cell(status, "span", "Đã khóa").className = "banned";
    cell(tr, "td", num(o.money));
    const controls = tr.insertCell();
    taskButton(controls, "grant", o).id = "grant-" + o.id;
    const more = cell(controls, "button", "Quản lý");
    more.id = "manage-" + o.id;
    more.className = "outline";
    more.onclick = () => manage(o);
  }
  const count = body.rows.length;
  if (!count)
    cell(
      body.insertRow(),
      "td",
      term || (filter !== "all" && !ledger)
        ? "Không có kết quả phù hợp"
        : "Chưa có dữ liệu",
    ).colSpan = head.cells.length;
  $("footer").textContent = ledger
    ? "Hiển thị " +
      count +
      " trong " +
      data.ledger.length +
      " thao tác gần nhất"
    : count + " người chơi · Online khi có kết nối trong 95 giây qua";
}
let generation = 0;
async function load(auto = false) {
  const id = ++generation;
  $("#refresh").disabled = true;
  try {
    if (page === "catalog") {
      const result = await request("catalog");
      if (id !== generation) return;
      inventory = result;
      stock();
    } else {
      const result = await request("report");
      if (id !== generation) return;
      if (auto && detail.open) return;
      data = result;
      const focus = $("tbody")?.contains(document.activeElement)
        ? document.activeElement.id
        : null;
      draw();
      if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
    }
    $("#updated").textContent =
      "Cập nhật " + new Date().toLocaleTimeString("vi-VN");
    notice("");
    form.hidden = true;
    $("nav").hidden = $("article").hidden = $("#exit").hidden = false;
  } catch (e) {
    if (id === generation || !data) {
      notice(e.message);
      if (!data) form.hidden = false;
    }
  } finally {
    if (id === generation) $("#refresh").disabled = false;
  }
}
function selectPage(key) {
  ++generation;
  $("#refresh").disabled = false;
  page = key;
  for (const btn of document.querySelectorAll("nav button"))
    btn.setAttribute("aria-pressed", String(btn.id === page));
  $("#title").textContent = $("#" + page).textContent;
  $("#records").hidden = page === "catalog";
  $("#sales").hidden = page !== "catalog";
  $(".scroll").scrollTop = 0;
  $("#updated").textContent = "";
  notice("");
  draw();
}
for (const btn of document.querySelectorAll("nav button"))
  btn.onclick = () => {
    if (page === btn.id) return;
    selectPage(btn.id);
    if (page !== "catalog" || !inventory) load();
  };
for (const btn of filters)
  btn.onclick = () => {
    filter = btn.dataset.filter;
    $(".scroll").scrollTop = 0;
    draw();
  };
function refreshVisible() {
  if (
    data &&
    page !== "catalog" &&
    !document.hidden &&
    !detail.open &&
    !$("#refresh").disabled
  )
    load(true);
}
setInterval(refreshVisible, 30000);
document.addEventListener("visibilitychange", refreshVisible);
async function init() {
  lock();
  form.hidden = true;
  try {
    const status = await request("status");
    setup = !!status.setup;
    $("fieldset").hidden = !setup;
    form.elements.password.autocomplete = setup
      ? "new-password"
      : "current-password";
    $("form h1").textContent = setup
      ? "Thiết lập quản trị"
      : "Đăng nhập quản trị";
    $("#login").textContent = setup ? "Tạo tài khoản quản trị" : "Đăng nhập";
    notice("");
    if (status.valid) {
      expire = setTimeout(() => location.reload(), status.remaining);
      await load();
    } else form.hidden = false;
  } catch (e) {
    notice(e.message);
  }
}
form.onsubmit = async (e) => {
  e.preventDefault();
  const { user, password, confirm, code } = Object.fromEntries(
    new FormData(form),
  );
  if (setup && password !== confirm) return notice("Hai mật khẩu chưa khớp");
  $("#login").disabled = true;
  try {
    await request(setup ? "setup" : "login", { user, password, code });
    await init();
  } catch (e) {
    notice(e.message);
  } finally {
    $("#login").disabled = false;
  }
};
$("#exit").onclick = async () => {
  lock();
  try {
    await request("logout");
    await init();
  } catch {
    notice("Chưa thể đăng xuất trên máy chủ. Hãy kết nối lại.");
  }
};
$("#search").oninput = draw;
$("#refresh").onclick = () => load();
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
let inventory = null;
init();
function stock() {
  const select = $("#group");
  if (!select.options.length)
    for (const name of new Set(inventory.items.map((o) => o.group)))
      select.add(new Option(name, name));
  showStock();
}
function showStock() {
  const root = $("#stock");
  root.replaceChildren();
  if (!inventory) return;
  const { items, goals, revision } = inventory,
    filter = $("#visibility").value;
  const visible = items.filter(
    (o) =>
      o.group === $("#group").value &&
      (!filter || (o.mode === "hidden") === (filter === "hidden")),
  );
  $("#summary").textContent =
    visible.length +
    " món trong nhóm · " +
    items.filter((o) => o.mode !== "hidden").length +
    "/" +
    items.length +
    " món đang mở. Ẩn món vẫn giữ quyền dùng của người đã có.";
  for (const o of visible) {
    const tile = cell(root, "div", "");
    const art = cell(tile, "img", "");
    art.src = "/life/" + o.art + ".webp";
    art.alt = "";
    cell(tile, "strong", o.name);
    const mode = cell(tile, "select", "");
    for (const [id, label] of Object.entries(goals))
      mode.add(new Option(label, id, false, id === o.mode));
    const value = cell(tile, "input", "");
    value.type = "number";
    value.min = 1;
    value.max = 999999999;
    mode.setAttribute("aria-label", "Cách nhận " + o.name);
    const info = cell(tile, "small", "");
    const save = cell(tile, "button", "Lưu");
    function update() {
      const id = mode.value;
      value.hidden = id === "hidden" || id === "free";
      value.value =
        id === o.mode
          ? o.value
          : id === "sale"
            ? o.price
            : id === "sales"
              ? 50000
              : 10;
      info.textContent =
        id === "hidden"
          ? "Đang chọn ẩn"
          : id === "free"
            ? "Nhận một lần"
            : id === "sale"
              ? "Giá bán (Xu)"
              : "Mốc " + goals[id].toLowerCase();
      value.setAttribute("aria-label", info.textContent);
    }
    update();
    mode.onchange = update;
    save.onclick = async () => {
      save.disabled = true;
      try {
        const patch = {
          key: o.key,
          mode: mode.value,
          value: value.hidden ? 0 : value.valueAsNumber,
        };
        if (!value.hidden && (!value.value || !value.checkValidity()))
          throw Error("Nhập số nguyên dương");
        const res = await request("publish", {
          ...patch,
          revision: inventory.revision,
        });
        if (!inventory) return;
        inventory.revision = res.revision;
        Object.assign(o, patch);
        save.textContent = "Đã lưu ✓";
        if (filter) showStock();
        else
          $("#summary").textContent =
            o.name +
            " · Đã cập nhật · " +
            items.filter((i) => i.mode !== "hidden").length +
            "/" +
            items.length +
            " món đang mở";
      } catch (e) {
        info.textContent = e.message;
        notice(e.message);
      } finally {
        save.disabled = false;
      }
    };
    tile.oninput = () => (save.textContent = "Lưu");
  }
}
$("#group").onchange = $("#visibility").onchange = showStock;
