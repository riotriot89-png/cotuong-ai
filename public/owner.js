const $ = (s) => document.querySelector(s),
  form = $("form");
let setup = false,
  data,
  ledger = false,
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
  data = null;
  $("#stock").replaceChildren();
  inventory = null;
  $("article").hidden = $("#exit").hidden = true;
  $("table").replaceChildren();
  $("#totals").replaceChildren();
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
function draw() {
  if (!data) return;
  const table = $("table"),
    term = $("#search").value.trim().toLowerCase();
  table.replaceChildren();
  const head = table.createTHead().insertRow(),
    body = table.createTBody();
  for (const label of ledger
    ? ["Thời điểm", "Người chơi", "Thao tác", "Thay đổi Xu"]
    : [
        "Người chơi",
        "Quản lý",
        "Xu",
        "Doanh thu",
        "Ngày thứ",
        "Đất",
        "Lượt kéo lưới",
      ])
    cell(head, "th", label);
  for (const o of ledger ? data.ledger : data.players) {
    if (!o.name.toLowerCase().includes(term)) continue;
    const tr = body.insertRow();
    for (const text of ledger
      ? [
          new Date(o.at).toLocaleString("vi-VN"),
          o.name,
          actions[o.action] ?? o.action,
          (o.delta > 0 ? "+" : "") + num(o.delta),
        ]
      : [
          o.name,
          num(o.money),
          num(o.sales),
          o.days,
          o.land + " × " + o.land,
          num(o.catches),
        ])
      cell(tr, "td", text);
    if (!ledger) {
      const controls = tr.insertCell(1);
      if (o.banned) cell(controls, "strong", "Đã khóa ");
      for (const task of [
        ...(o.banned ? ["unban"] : ["kick", "ban"]),
        "grant",
      ]) {
        const btn = cell(
          controls,
          "button",
          task === "kick" ? "Kick" : actions[task],
        );
        btn.dataset.task = task;
        btn.onclick = async () => {
          const raw = task === "grant" ? prompt("Số Xu tặng " + o.name) : "0";
          if (raw === null) return;
          const amount = /^\d+$/.test(raw.trim()) ? Number(raw) : NaN;
          if (
            task === "grant" &&
            (!Number.isSafeInteger(amount) || amount <= 0)
          )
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
            await request("manage", {
              task,
              id: o.id,
              version: o.version,
              amount,
            });
            await load();
          } catch (e) {
            notice(e.message);
          } finally {
            btn.disabled = false;
          }
        };
      }
    }
  }
  if (!body.rows.length)
    cell(
      body.insertRow(),
      "td",
      term ? "Không tìm thấy người chơi" : "Chưa có dữ liệu",
    ).colSpan = head.cells.length;
  $("#farms").setAttribute("aria-pressed", String(!ledger));
  $("#history").setAttribute("aria-pressed", String(ledger));
}
async function load() {
  try {
    data = await request("report");
    await stock();
    const totals = $("#totals");
    totals.replaceChildren();
    for (const [label, value] of [
      ["Người chơi", data.players.length],
      ["Xu đang giữ", data.players.reduce((s, p) => s + p.money, 0)],
      ["Lô ký gửi", data.offers],
    ])
      cell(cell(totals, "div", label), "b", num(value));
    draw();
    notice("");
    form.hidden = true;
    $("article").hidden = $("#exit").hidden = false;
  } catch (e) {
    notice(e.message);
  }
}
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
$("#farms").onclick = () => {
  ledger = false;
  draw();
};
$("#history").onclick = () => {
  ledger = true;
  draw();
};
$("#search").oninput = draw;
$("#refresh").onclick = load;
window.addEventListener("pageshow", (e) => {
  if (e.persisted) location.reload();
});
let inventory = null;
init();
async function stock() {
  inventory = await request("catalog");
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
