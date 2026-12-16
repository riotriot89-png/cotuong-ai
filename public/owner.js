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
    if (r.status === 401 && op === "report") lock();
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
  $("article").hidden = $("#exit").hidden = true;
  $("table").replaceChildren();
  $("#totals").replaceChildren();
  $("#search").value = "";
  form.reset();
  form.hidden = false;
}
const actions = {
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
    : ["Người chơi", "Xu", "Doanh thu", "Ngày thứ", "Đất", "Lượt kéo lưới"])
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
init();
