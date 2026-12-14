const $ = (id) => document.getElementById(id),
  num = (n) => n.toLocaleString("vi-VN"),
  D = Dao;
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (k) => "&#" + k.charCodeAt(0) + ";");
let offers = {};
let guest =
    JSON.parse(localStorage.daoGuest || "null") ||
    D.fresh("Ẩn sĩ", 0, Date.now()),
  p = guest,
  all = [],
  online = false,
  pending = false,
  offset = 0,
  movie = null,
  notice;
localStorage.daoGuest = JSON.stringify(guest);
const now = () => Date.now() + offset;
function say(s) {
  $("toast").textContent = s;
  clearTimeout(notice);
  notice = setTimeout(() => ($("toast").textContent = ""), 3000);
}
function panelView(title, html) {
  $("panel").scrollTop = 0;
  $("heading").textContent = title;
  $("bodyView").innerHTML = html;
  $("error").textContent = "";
  if (!$("panel").open) $("panel").showModal();
}
function row(a, b) {
  return '<div class="row"><span>' + a + "</span><b>" + b + "</b></div>";
}
function btn(text, action, primary = false) {
  return (
    '<button class="' +
    (primary ? "gold" : "") +
    '" onclick="' +
    action +
    '">' +
    text +
    "</button>"
  );
}

function render() {
  const s = D.info(p),
    max = p.lv === D.realms.length - 1;
  $("account").textContent = online ? "Tài khoản" : "Đăng nhập";
  $("nameTag").textContent = p.name;
  $("rank").textContent = D.realms[p.lv];
  $("wallet").textContent = num(p.g);
  $("wallet").title = num(p.g) + " linh thạch";
  $("power").textContent = "Lực chiến " + num(s.power);
  $("realm").textContent = num(p.xp) + " / " + num(s.need);
  const percent = Math.min(100, Math.floor((p.xp / s.need) * 100));
  $("percent").textContent = percent + "%";
  $("fill").style.width = percent + "%";
  $("cashRate").textContent = "+" + num(s.rate * 60) + " linh thạch/phút";
  $("qiRate").textContent = "+" + num(s.qi * 60) + " tu vi/phút";
  $("trialLabel").innerHTML = max
    ? "Đã phi thăng"
    : "Độ kiếp<small>" +
      (p.xp >= s.need ? "Sẵn sàng" : "Thiếu " + num(s.need - p.xp) + " tu vi") +
      "</small>";
  $("trial").className = p.xp >= s.need && !max ? "ready" : "";
  if (max) $("trialLabel").textContent = "Xem thiên kiếp";
  tick();
}
function waitText(seconds) {
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((x) => String(x).padStart(2, "0"))
    .join(":");
}
function remaining() {
  return Math.max(0, Math.ceil(((p.restUntil || 0) - now()) / 1000));
}
function tick() {
  const b = D.bank(p, now()),
    claimed = p.day === Math.floor((now() + 25200000) / 86400000);
  $("amount").textContent = "+" + num(b.g) + " ♦ · +" + num(b.xp) + " tu vi";
  $("claim").disabled = b.t === 0;
  const needed = D.info(p).need - p.xp;
  if (p.lv < 11) {
    const left = remaining();
    $("trial").className = left === 0 && needed <= 0 ? "ready" : "";
    $("trialLabel").innerHTML =
      "Độ kiếp<small>" +
      (left
        ? "Ổn định · " + waitText(left)
        : needed <= 0
          ? "Sẵn sàng"
          : b.xp >= needed
            ? "Thu hoạch để mở"
            : "Thiếu " + num(needed) + " tu vi") +
      "</small>";
    if (
      $("panel").open &&
      $("heading").textContent === "Thiên kiếp" &&
      $("restClock")
    ) {
      if (!left) prepare();
      else $("restClock").textContent = waitText(left);
    }
  }
  const tasks = D.daily(p, now());
  $("daily").className =
    !claimed ||
    D.goals.some((g, i) => tasks.counts[i] >= g[1] && !tasks.taken.includes(i))
      ? "new"
      : "";
}
async function send(a, val, extra = {}) {
  if (movie) return;
  if (pending) return say("Đang đồng bộ…");
  pending = true;
  $("panel").className = "busy";
  try {
    let result = {};
    if (online || ["register", "login", "state"].includes(a)) {
      let res = await fetch("/api/world", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ a, val, ...extra }),
        signal: AbortSignal.timeout(12000),
      });
      if (res.status === 401 || (a === "logout" && res.ok)) {
        p = guest;
        online = false;
        all = [];
        offset = 0;
        if (a !== "state") $("panel").close();
        render();
        if (a !== "state" && a !== "logout") accountView();
        return;
      }
      let data = await res.json();
      if (!res.ok) throw Error(data.error);
      offers = data.offers || {};
      p = data.p;
      all = data.all;
      online = true;
      offset = data.now - Date.now();
      result = data.result;
    } else {
      result = D.act(p, a, val, now(), [], Math.random, {}, extra.quote);
      localStorage.daoGuest = JSON.stringify(p);
    }
    render();
    if (
      a === "claim" &&
      $("panel").open &&
      $("heading").textContent === "Thiên kiếp"
    ) {
      prepare();
      $("error").textContent = result.msg;
      return;
    }
    if (a === "order" || a === "consume") {
      market(true);
      $("error").textContent = result.msg;
      return;
    }
    if (
      a === "mission" ||
      a === "daily" ||
      (a === "claim" &&
        $("panel").open &&
        $("heading").textContent === "Nhiệm vụ ngày")
    ) {
      missions();
      $("error").textContent = result.msg;
      return;
    }
    if (a === "buy") {
      shop();
      $("error").textContent = result.msg;
      return;
    }
    $("panel").close();

    if (result.replay) play(result.replay);
    else if (a === "trial") play(null, result);
    else if (result.msg) say(result.msg);
  } catch (e) {
    let msg =
      e instanceof SyntaxError || e instanceof TypeError
        ? "Chưa kết nối được máy chủ"
        : e.message;
    if ($("panel").open) $("error").textContent = msg;
    else say(msg);
  } finally {
    pending = false;
    $("panel").className = "";
  }
}
function accountView(register = false) {
  if (online)
    return panelView(
      "Tài khoản",
      row("Đạo danh", esc(p.name)) +
        row("Máy chủ", "Vân Hải") +
        btn("Đăng xuất", "send('logout')"),
    );
  const name = $("username")?.value || "";
  panelView(
    register ? "Tạo nhân vật" : "Đăng nhập",
    `<form onsubmit="event.preventDefault();auth('${register ? "register" : "login"}')">
 <label>Đạo danh<input required id="username" maxlength="18" minlength="2" autocomplete="username" value="${esc(name)}" placeholder="Tên nhân vật"></label>
 <label>Mật khẩu<input required id="pass" type="password" minlength="8" maxlength="100" autocomplete="${register ? "new-password" : "current-password"}" placeholder="Tối thiểu 8 ký tự"></label>
 ${register ? '<label>Hệ tu luyện<select id="path"><option>Kiếm Tu · Bạo kích</option><option>Thể Tu · Sinh lực</option><option>Pháp Tu · Xuyên giáp</option></select></label>' : ""}
 <button class="gold">${register ? "Tạo nhân vật" : "Đăng nhập"}</button>
 <button type="button" class="link" onclick="accountView(${!register})">${register ? "Đã có tài khoản? Đăng nhập" : "Chưa có tài khoản? Đăng ký"}</button>
 </form><small>${register ? "Nhân vật online bắt đầu từ Phàm Nhân. Tiến độ chơi khách được giữ riêng trên thiết bị này." : "Đăng nhập để lưu nhân vật online, xem xếp hạng và tham gia PK."}</small>`,
  );
}
function auth(a) {
  send(a, null, {
    name: $("username").value.trim().normalize("NFC"),
    password: $("pass").value,
    path: $("path")?.selectedIndex || 0,
  });
}
function profile(q) {
  let s = D.info(q);
  panelView(
    q.name,
    row(
      "Xếp hạng",
      online
        ? "#" + (all.filter((o) => D.info(o).power > s.power).length + 1)
        : "Chơi khách",
    ) +
      row(D.paths[q.path], D.realms[q.lv]) +
      row("Lực chiến", num(s.power)) +
      row("Công / Thủ", s.atk + " / " + s.def) +
      row("Sinh lực", num(s.hp)) +
      row("Bạo kích", Math.round(s.crit * 100) + "%") +
      D.skills.map((x, i) => row(x, "Cấp " + q.gear[i])).join("") +
      (q.name !== p.name
        ? btn(
            "Khiêu chiến",
            "send('pk',all[" + all.indexOf(q) + "].name)",
            true,
          )
        : ""),
  );
}
function missions() {
  const tasks = D.daily(p, now());
  panelView(
    "Nhiệm vụ ngày",
    "<small>Làm mới lúc 00:00 giờ Việt Nam</small>" +
      D.goals
        .map(([title, limit, reward], i) => {
          let done = tasks.taken.includes(i),
            v = tasks.counts[i];
          let action = done
            ? "Đã nhận"
            : v >= limit
              ? btn(
                  "Nhận " + num(reward) + " ♦",
                  "send('mission'," + i + ")",
                  true,
                )
              : [
                  btn("Điểm danh", "send('daily')"),
                  btn("Thu hoạch", "send('claim')"),
                  btn("Động phủ", "shop()"),
                  btn("Độ kiếp", "prepare()"),
                ][i];
          return row(
            title +
              "<br><small>" +
              Math.min(v, limit) +
              " / " +
              limit +
              " · +" +
              reward +
              " ♦</small>",
            action,
          );
        })
        .join(""),
  );
}
function market(bag = false) {
  const prices = online ? offers : {};
  const tabs =
    '<div class="switch">' +
    btn("Cửa hàng", "market()", !bag) +
    btn("Túi đồ", "market(true)", bag) +
    "</div>";
  let rows = D.goods
    .map(([name, desc, cost, icon], i) => {
      const count = p.bag?.[i] || 0,
        price = prices[i] ?? cost;
      if (bag ? !count : !price) return "";
      let label = i === 3 ? (p.goldAura ? "Tháo" : "Trang bị") : "Dùng";
      let action = bag
        ? btn(label, "send('consume'," + i + ")")
        : i === 3 && count
          ? "Đã có"
          : btn(num(price) + " ♦", "purchase(" + i + ")");
      return row(
        '<span class="product"><i class="icon ' +
          icon +
          '"></i><span>' +
          name +
          (bag ? " × " + count : "") +
          "<br><small>" +
          desc +
          "</small></span></span>",
        action,
      );
    })
    .join("");
  panelView(
    "Bảo các",
    tabs +
      row(online ? "Vân Hải" : "Chế độ khách", num(p.g) + " ♦") +
      (rows ||
        "<p>" +
          (bag
            ? "Túi đang trống. Mua vật phẩm ở Cửa hàng."
            : "Chưa có mặt hàng nào.") +
          "</p>") +
      "<small>" +
      (p.seal ? "Lôi Ấn đang hoạt động. " : "") +
      "Vật phẩm mua bằng linh thạch. Mở Túi đồ để sử dụng.</small>",
  );
}
function purchase(i) {
  const [name, desc, cost] = D.goods[i],
    price = (online ? offers[i] : null) ?? cost;
  panelView(
    name,
    "<p>" +
      desc +
      "</p>" +
      row("Giá", num(price) + " ♦") +
      row("Số dư", num(p.g) + " ♦") +
      (price > p.g
        ? "<p>Cần thêm " + num(price - p.g) + " linh thạch.</p>"
        : btn(
            "Xác nhận mua",
            "send('order'," + i + ",{quote:" + price + "})",
            true,
          )) +
      " " +
      btn("Quay lại", "market()"),
  );
}

function shop() {
  let s = D.info(p);
  panelView(
    "Động phủ",
    row("Linh thạch", num(p.g) + " ♦") +
      D.skills
        .map((x, i) =>
          row(
            x +
              " · " +
              p.gear[i] +
              "<br><small>" +
              [
                "Tăng công kích",
                "Tăng máu và thủ",
                "+1 tu vi và 1 ♦ mỗi giây",
                "+2% vượt kiếp · tối đa +16%",
              ][i] +
              "</small>",
            p.gear[i] < 30
              ? btn("↑ " + num(s.cost[i]) + " ♦", "send('buy'," + i + ")")
              : "Tối đa",
          ),
        )
        .join("") +
      "<small>Nâng Tụ linh trận sẽ tự thu phần thưởng đã tích lũy. Thu nhập tích lũy cả khi đóng game, tối đa 24 giờ.</small>",
  );
}
function prepare() {
  let s = D.info(p);
  if (p.lv === 11) return preview();
  panelView(
    "Thiên kiếp",
    row(D.realms[p.lv] + " →", D.realms[p.lv + 1]) +
      row("Tu vi", num(p.xp) + " / " + num(s.need)) +
      row(p.seal ? "Đã kích hoạt Lôi Ấn" : "Thành công", s.chance + "%") +
      (s.settle ? row("Ổn định sau đột phá", waitText(s.settle)) : "") +
      btn("Xem thử thiên kiếp", "preview()") +
      "<p><small>Ba đợt sét tự động. Thất bại mất 12% tu vi yêu cầu, tăng 8% cơ hội lần sau. Nâng Hộ lôi phù để tăng tỷ lệ.</small></p>" +
      (remaining()
        ? row(
            "Ổn định cảnh giới",
            '<span id="restClock">' + waitText(remaining()) + "</span>",
          ) + "<small>Vẫn tích lũy tu vi trong thời gian này.</small>"
        : p.xp < s.need
          ? btn("Thu hoạch tu vi", "send('claim')", true)
          : btn("Độ kiếp", "send('trial',false)", true) +
            " " +
            btn(
              "Dùng đan • " +
                num(s.need * 2) +
                " ♦ (" +
                Math.min(100, s.chance + 10) +
                "%)",
              "send('trial',true)",
            )),
  );
}
async function board(mode = 0, refresh = true) {
  if (!online) return accountView();
  if (refresh) {
    if (pending) return;
    await send("state");
    if (!online) return;
  }
  const score = (q) => [D.info(q).power, q.score, q.lv, q.g][mode];
  let list = all
    .slice()
    .sort((a, b) => score(b) - score(a) || (mode === 2 ? b.xp - a.xp : 0));
  panelView(
    "Thiên bảng",
    '<select onchange="board(+this.value,false)">' +
      ["Lực chiến", "Điểm PK", "Cảnh giới", "Linh thạch"]
        .map(
          (x, i) =>
            '<option value="' +
            i +
            '" ' +
            (mode === i ? "selected" : "") +
            ">" +
            x +
            "</option>",
        )
        .join("") +
      "</select><p><small>Hạng của bạn #" +
      (1 + list.findIndex((q) => q.name === p.name)) +
      " · " +
      list.length +
      " đạo hữu</small></p>" +
      list
        .map((q, i) =>
          row(
            "#" +
              (i + 1) +
              " " +
              btn(esc(q.name), "profile(all[" + all.indexOf(q) + "])"),
            mode === 2 ? D.realms[q.lv] : num(score(q)),
          ),
        )
        .join(""),
  );
}
function arena() {
  panelView(
    "Đấu trường",
    row("Điểm PK", p.score) +
      row("Trận thắng", p.wins) +
      "<p>Chọn tên trong bảng xếp hạng để xem chỉ số và khiêu chiến, kể cả khi đối thủ đang offline.</p><p><small>10 lượt mỗi ngày · Nghỉ 30 giây giữa hai trận. Thắng nhận 80 ♦ và điểm PK, thua mất 10 điểm.</small></p>" +
      btn(online ? "Tìm đối thủ" : "Đăng nhập PK", "board(1)", true) +
      " " +
      btn("Đấu tập", "practice()") +
      " " +
      btn("Chiến tích", "historyView()") +
      "<p><small>Đấu tập với phân thân không tính điểm.</small></p>",
  );
}
function practice() {
  $("panel").close();
  play(D.fight(p, { ...p, name: "Phân thân" }, Math.random));
}
function historyView() {
  panelView(
    "Ba trận gần nhất",
    p.log.length
      ? p.log
          .map((r, i) =>
            row(
              esc(r.name) + " • " + (r.win ? "Thắng" : "Thua"),
              btn("Xem lại", "play(p.log[" + i + "])"),
            ),
          )
          .join("")
      : "Chưa có trận PK xếp hạng.",
  );
}
const ctx = $("art").getContext("2d"),
  tau = 2 * Math.PI;
function imageFor(src) {
  let i = new Image();
  i.src = src + ".webp";
  return i;
}
const monk = imageFor("meditate"),
  fighter = imageFor("hero");
function play(r, result) {
  $("panel").close();
  movie = {
    r,
    result,
    t: 0,
    speed: 1,
    last: performance.now(),
    duration: r ? Math.max(14500, r.turns.length * 600) : 9700,
  };
  $("scene").classList.add("watch");
  $("film").hidden = false;
  $("detail").textContent = "";
  $("speed").textContent = "×1";
  $("titleFilm").textContent = r
    ? p.name + "   ×   " + r.name
    : result.preview
      ? "Thiên kiếp · Xem thử"
      : "Thiên kiếp";
}
function faster() {
  if (movie) {
    movie.speed = (movie.speed % 4) * 2 || 1;
    $("speed").textContent = "×" + movie.speed;
  }
}
function finish() {
  if (!movie) return;
  let { r, result } = movie;
  movie = null;
  $("scene").classList.remove("watch");
  $("film").hidden = true;
  say(
    r
      ? (r.win ? "Chiến thắng" : "Thất bại") +
          (r.delta
            ? " • " + (r.delta > 0 ? "+" : "") + r.delta + " điểm"
            : " • Đấu tập")
      : result.msg,
  );
}
function sprite(img, n, cols, x, y, size, flip = false) {
  if (!img.naturalWidth) return;
  let b = img.naturalWidth / cols,
    h = img.naturalHeight / cols;
  ctx.save();
  ctx.translate(x, y);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(
    img,
    Math.round((n % cols) * b),
    Math.round(Math.floor(n / cols) * h),
    Math.floor(b),
    Math.floor(h),
    -size / 2,
    -size / 2,
    size,
    size,
  );
  ctx.restore();
}
function ring(c, r, color, w) {
  c.strokeStyle = color;
  c.lineWidth = w;
  c.beginPath();
  c.arc(0, 0, r, 0, tau);
  c.stroke();
}
// Draw the intricate linework once. Rotate and project the cached layers at runtime.
const reduced = globalThis.matchMedia?.(
  "(prefers-reduced-motion: reduce)",
).matches;
const clamp = (v) => Math.max(0, Math.min(1, v));
function tile(size, draw) {
  const a = document.createElement("canvas");
  a.width = a.height = size;
  const c = a.getContext("2d");
  c.translate(size / 2, size / 2);
  draw(c);
  return a;
}
function bloom(rgb) {
  return tile(128, (c) => {
    const g = c.createRadialGradient(0, 0, 0, 0, 0, 64);
    for (const [d, v] of [
      [0, 1],
      [0.12, 0.66],
      [0.42, 0.21],
      [1, 0],
    ])
      g.addColorStop(d, "rgba(" + rgb + "," + v + ")");
    c.fillStyle = g;
    c.fillRect(-64, -64, 128, 128);
  });
}
const violet = bloom("144,75,255"),
  amber = bloom("255,177,74"),
  ice = bloom("135,170,255"),
  rose = bloom("245,47,87");
function glow(tex, x, y, r, amount = 1, ry = r) {
  ctx.globalAlpha = clamp(amount);
  ctx.drawImage(tex, x - r, y - ry, 2 * r, 2 * ry);
  ctx.globalAlpha = 1;
}
// Alpha gradients, comet tails and filigree are baked once, never blurred per frame.
function astral(layer) {
  return tile(480, (c) => {
    c.scale(0.75, 0.75);
    const color = ["#b997ff", "#ffcb73", "#7aafff"][layer];
    const n = [12, 18, 6][layer];
    c.lineCap = "round";
    c.lineJoin = "round";
    function trace(width, alpha, ink = color) {
      c.globalAlpha = alpha;
      c.strokeStyle = ink;
      c.lineWidth = width;
      c.stroke();
    }
    function shine() {
      trace(19, 0.09);
      trace(9, 0.22);
      trace(4, 0.63);
      trace(1.5, 1, "#fff7ed");
    }
    function star(x, y, s) {
      c.save();
      c.translate(x, y);
      c.globalAlpha = 1;
      c.drawImage(layer === 1 ? amber : violet, -s * 2, -s * 2, s * 4, s * 4);
      c.fillStyle = "#fffaeb";
      c.beginPath();
      for (let k = 0; k < 8; k++) {
        let a = (k * tau) / 8,
          r = k % 2 ? s * 0.13 : s;
        c.lineTo(r * Math.cos(a), r * Math.sin(a));
      }
      c.fill();
      c.restore();
    }
    c.beginPath();
    for (let d of [[163, 207], [213, 247], [265]][layer]) {
      c.moveTo(d, 0);
      c.arc(0, 0, d, 0, tau);
    }
    shine();
    for (let j = 0; j < n; j++) {
      c.rotate(tau / n);
      if (layer === 0) {
        c.beginPath();
        c.moveTo(0, -125);
        c.bezierCurveTo(-65, -208, -12, -218, 0, -260);
        c.bezierCurveTo(12, -218, 65, -208, 0, -125);
        let g = c.createLinearGradient(0, -140, 0, -260);
        g.addColorStop(0, "#431a9800");
        g.addColorStop(0.69, "#9d51ed4d");
        g.addColorStop(1, "#fff1ffbe");
        c.fillStyle = g;
        c.fill();
        shine();
        c.beginPath();
        c.moveTo(0, -161);
        c.quadraticCurveTo(-25, -198, 0, -225);
        c.quadraticCurveTo(25, -198, 0, -161);
        trace(1.7, 0.8, "#eee2ff");
        star(0, -234, 10);
      } else if (layer === 1) {
        c.beginPath();
        for (let k = 0; k < 7; k++) {
          c.rotate(tau / (7 * n));
          c.moveTo(0, -244);
          c.lineTo(0, k === 6 ? -215 : -236);
        }
        c.rotate(-tau / n);
        c.moveTo(-14, -228);
        c.lineTo(0, -248);
        c.lineTo(14, -228);
        c.lineTo(0, -213);
        c.closePath();
        trace(5, 0.23);
        trace(1.6, 1, "#ffe4a0");
        if (j % 3 === 0) star(0, -231, 23);
        else {
          c.beginPath();
          c.arc(0, -229, 4, 0, tau);
          c.fillStyle = "#fff0a1";
          c.fill();
        }
      } else {
        // A tapered ribbon follows each orbiting star.
        for (let k = 0; k < 22; k++) {
          c.beginPath();
          let a = -Math.PI / 2 - k * 0.04;
          c.arc(0, 0, 278 - k * 0.55, a - 0.042, a);
          trace(17, 0.14 * (1 - k / 22));
          trace(6 * (1 - k / 22), 0.95 * (1 - k / 22), "#a3dbff");
        }
        star(0, -277, 31);
        c.beginPath();
        c.moveTo(0, -294);
        c.quadraticCurveTo(38, -260, 78, -267);
        c.lineTo(39, -255);
        c.closePath();
        trace(2, 0.95, "#c3daff");
      }
    }
  });
}
const seals = [0, 1, 2].map(astral);
function wheel(id, x, y, r, angle, alpha, flat = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flat);
  ctx.rotate(angle);
  glow(seals[id], 0, 0, r, alpha);
  ctx.restore();
}
function preview() {
  play(null, {
    trial: true,
    preview: true,
    msg: "Xem thử hoàn tất • Không trừ tài nguyên",
  });
}
const stormCloud = tile(512, (c) => {
  c.globalCompositeOperation = "lighter";
  for (let j = 0; j < 70; j++) {
    let a = j * 2.4,
      d = 45 + j * 2.5;
    c.globalAlpha = 0.32;
    c.drawImage(
      j % 3 ? violet : ice,
      Math.cos(a) * d - 55,
      Math.sin(a) * d - 55,
      110,
      110,
    );
  }
});
function stormScene(t, w, h, x, y, r) {
  const ok = movie.result.trial,
    round = Math.min(2, Math.floor(t / 2500)),
    phase = t - round * 2500;
  const u = clamp((phase - 1550) / 850),
    end = clamp((t - 7350) / 1700),
    impact = phase >= 1550 ? (1 - u) ** 1.45 : 0;
  const hue = ok ? amber : rose,
    head = y - r * 1.05;
  const text =
    t > 7700
      ? ok
        ? "Đột phá thành công"
        : "Kết giới tan vỡ"
      : ["Tụ lôi", "Hộ thể", "Lôi giáng"][
          phase < 800 ? 0 : phase < 1550 ? 1 : 2
        ] +
        "  ·  " +
        (round + 1) +
        " / 3";
  if ($("detail").textContent !== text) $("detail").textContent = text;
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  ctx.save();
  ctx.translate(x, head * 0.28);
  ctx.scale(w / 410, h / 1350);
  ctx.rotate(t * 0.00032);
  glow(stormCloud, 0, 0, 320, 0.67 * (1 - end));
  ctx.restore();
  wheel(2, x, head * 0.36, r * 1.95, -t * 0.0005, 0.65 * (1 - end), 0.19);
  wheel(1, x, head * 0.36, r * 1.52, t * 0.00073, 0.7 * (1 - end), 0.2);
  glow(ice, x, head * 0.36, r * (0.3 + clamp(phase / 1500)), 1 - end, r * 0.36);
  if (impact > 0) {
    // Seeded stepped branches keep the same lightning path between frames.
    let seed = round + 1,
      rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    ctx.beginPath();
    for (let j = -round; j <= round; j++) {
      let ax = x + j * r * 0.62,
        ay = head * 0.36;
      ctx.moveTo(ax, ay);
      for (let k = 1; k <= 24; k++) {
        let v = k / 24,
          bx =
            x +
            j * r * (0.62 - v * 0.39) +
            (rand() - 0.5) * r * 0.42 * Math.sin(v * Math.PI),
          by = head * (0.36 + 0.66 * v);
        ctx.lineTo(bx, by);
        if (k % 5 === 0) {
          for (let b = 1; b <= 5; b++)
            ctx.lineTo(
              bx + (b * 0.08 + rand() * 0.13) * r * (k % 2 ? 1 : -1),
              by + b * 0.052 * r,
            );
          ctx.moveTo(bx, by);
        }
      }
    }
    ctx.lineJoin = "round";
    for (let [size, color] of [
      [19, "#7230ed"],
      [8, "#a378ff"],
      [3, "#ffffff"],
    ]) {
      ctx.globalAlpha = clamp(impact * 5) * (size > 10 ? 0.45 : 1);
      ctx.strokeStyle = color;
      ctx.lineWidth = size;
      ctx.stroke();
    }
    glow(ice, x, head * 0.67, r * 0.36, impact, head * 0.64);
    glow(ice, x, head, r * 1.4, impact);
    glow(amber, x, head, r * 0.55, impact);
    ctx.save();
    ctx.translate(x, head);
    ctx.scale(1, 0.32);
    ctx.globalAlpha = (1 - u) * 0.9;
    ring(ctx, r * (0.15 + u * 2.6), "#ffdfb7", 3);
    ctx.restore();
    for (let i = 0; i < 44; i++) {
      let a = i * 2.4,
        d = r * u * (0.6 + (i % 6) * 0.32);
      glow(
        i % 3 ? amber : ice,
        x + d * Math.cos(a),
        head + d * Math.sin(a) + r * u * u,
        0.045 * r,
        1 - u,
      );
    }
  }
  if (end) {
    glow(hue, x, y, r * 2, Math.sin(end * Math.PI) * 0.82, h);
    for (let j = -3; j <= 3; j++)
      glow(
        hue,
        x + j * r * 0.32,
        y,
        r * 0.11,
        Math.sin(end * Math.PI) * 0.7,
        h * 1.6,
      );
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 1 - end;
    ring(ctx, end * Math.max(w, h) * 0.8, ok ? "#fff0ba" : "#ff8b92", 4);
    ctx.restore();
  }
  ctx.restore();
  return { impact, end, round, phase, u };
}
function duel(m, w, h) {
  let r = m.r,
    k = (m.t / m.duration) * r.turns.length,
    n = Math.min(r.turns.length - 1, Math.floor(k)),
    v = k - n,
    hit = r.turns[n],
    life = v < 0.48 ? (n ? r.turns[n - 1].life : r.max) : hit.life;
  let size = Math.min(h * 0.48, w * 0.42),
    y = h * 0.61;
  for (let i = 0; i < 2; i++) {
    let x = w * (i ? 0.74 : 0.26),
      dir = i ? -1 : 1,
      attacking = i === hit.i;
    ctx.fillStyle = "#171824";
    ctx.fillRect(x - w * 0.18, h * 0.3, w * 0.36, 8);
    ctx.fillStyle = i ? "#ff7863" : "#72ffec";
    ctx.fillRect(x - w * 0.18, h * 0.3, (w * 0.36 * life[i]) / r.max[i], 8);
    sprite(
      fighter,
      attacking ? 4 + Math.floor(v * 12) : v > 0.45 && v < 0.75 ? 12 : 1,
      4,
      x + dir * (attacking ? Math.sin(v * Math.PI) * w * 0.17 : 0),
      y,
      size,
      !!i,
    );
    if (!attacking && v > 0.35) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = Math.min(1, (1 - v) * 3);
      ctx.strokeStyle = hit.spell ? "#eca5ff" : "#8ffff2";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(
        dir * size * 0.32,
        0,
        v * size * 0.6,
        i ? -0.9 : 2.24,
        i ? 0.9 : 4.04,
      );
      ctx.stroke();
      ctx.fillStyle = "#ffda84";
      ctx.textAlign = "center";
      ctx.font = "bold 26px Be";
      ctx.fillText("−" + hit.damage, 0, -v * size * 0.55);
      ctx.restore();
    }
  }
  let text =
    life[0] +
    " HP   •   " +
    (hit.crit ? "Bạo kích" : hit.spell ? "Lôi kiếm" : "Trảm") +
    "   •   " +
    life[1] +
    " HP";
  if ($("detail").textContent !== text) $("detail").textContent = text;
}
function meditate(t, w, h) {
  const wide = !movie && h <= 545 && w > h,
    x = wide ? w * 0.26 : w / 2,
    y = movie
      ? h * (h < 600 ? 0.44 : 0.47)
      : wide
        ? h * 0.48
        : Math.min(h * 0.395, (h - (h <= 710 ? 225 : 285)) / 2 + 36),
    r = Math.min(
      h * (wide ? 0.29 : movie && h < 600 ? 0.16 : 0.198),
      w * (wide ? 0.17 : 0.34),
      movie || wide ? 999 : (h - (h <= 710 ? 305 : 350)) * 0.43,
    ),
    time = movie ? movie.t : t,
    ok = movie?.result.trial,
    state = movie ? stormScene(time, w, h, x, y, r) : null,
    end = state?.end || 0,
    shock = state?.impact || 0,
    z = reduced ? 0 : time * 0.00028,
    size = r * (1 + 0.018 * Math.sin(z * 5) + shock * 0.04),
    base = y + r * 0.79;
  ctx.save();
  if (shock && !reduced)
    ctx.translate(Math.sin(time) * shock * 5, Math.cos(time * 2) * shock * 4);
  ctx.globalCompositeOperation = "lighter";
  const light = end
    ? ok
      ? amber
      : rose
    : p.goldAura
      ? amber
      : [violet, ice, violet, amber][p.lv % 4];
  glow(light, x, y, r * 1.6, 0.65);
  if (p.goldAura) {
    wheel(1, x, y, size * 1.54, -z, 1);
    for (let k = 0; k < 12; k++)
      glow(
        amber,
        x + Math.cos((k * tau) / 12 + z) * size * 1.13,
        y + Math.sin((k * tau) / 12 + z) * size * 1.13,
        r * 0.24,
        0.86,
      );
  }
  wheel(0, x, y, size * 1.18, z * 0.59, 0.86);
  wheel(1, x, y, size * 1.29, -z * 1.12, 0.95);
  wheel(2, x, y, size * 1.33, z * 1.68, 0.91);
  for (let j = 0; j < 2; j++)
    wheel(
      j + 1,
      x,
      base + j * r * 0.1,
      size * (1.33 + j * 0.24),
      z * (j === 1 ? -1.25 : 1.93),
      0.92,
      0.16,
    );
  glow(light, x, base, r * 1.85, 0.72, r * 0.22);
  ctx.globalCompositeOperation = "source-over";
  const poses = [0, 1, 2, 1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1];
  const n = state
    ? end
      ? ok
        ? 8
        : 0
      : [1, 2, 3, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4, 3][
          Math.min(13, Math.floor(state.phase / 185))
        ]
    : poses[Math.floor(t / 185) % 20];
  sprite(monk, n, 3, x, y - r * 0.1 * end * (ok ? 1 : -1), r * 1.69);
  ctx.globalCompositeOperation = "lighter";
  if (state) {
    const alpha = clamp((state.phase - 650) / 780) * (1 - state.u);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = alpha;
    ring(ctx, r * 1.04, "#bfabff", 2);
    ring(ctx, r * 1.08, "#fff3d8", 1);
    ctx.restore();
    glow(ice, x, y - r, r * 0.78, alpha * 0.85, r * 0.2);
  }
  // Orbits cross behind the robe on the far side.
  for (let k = 0; k < 3; k++) {
    const a = z * (k === 1 ? -2.8 : 2.1) + (k * tau) / 3;
    ctx.save();
    ctx.translate(x, y + r * (0.26 + k * 0.09));
    ctx.rotate((k - 1) * 0.23);
    const rad = size * (1.12 + k * 0.1);
    for (let j = 0; j < 9; j++) {
      const b = a - j * 0.17;
      ctx.beginPath();
      ctx.ellipse(0, 0, rad, rad * 0.19, 0, b - 0.18, b);
      ctx.globalAlpha = (1 - j / 9) * (0.57 + 0.38 * Math.sin(b));
      ctx.strokeStyle = k === 1 ? "#ffe098" : "#ccdaff";
      ctx.lineWidth = 1 + (1 - j / 9) * 1.8;
      ctx.stroke();
    }
    const bx = Math.cos(a) * rad,
      by = Math.sin(a) * rad * 0.19;
    glow(k === 1 ? amber : ice, bx, by, r * 0.18, 0.9);
    glow(amber, bx, by, r * 0.04, 1);
    ctx.restore();
  }
  for (let i = 0; i < (quality < 0.9 ? 16 : 36); i++) {
    let v = (i * 0.618 + z * (movie ? 2.3 : 0.62)) % 1,
      a = i * 2.4 + z * 2 + v * 3,
      d = r * (0.63 + v * 0.94);
    glow(
      i % 2 ? amber : light,
      x + d * Math.cos(a),
      base - v * r * 2.15 + Math.sin(a) * r * 0.17,
      r * (0.024 + (i % 3) * 0.013),
      Math.sin(v * Math.PI),
    );
  }
  ctx.restore();
}
let last = 0,
  slowFrames = 0,
  quality = 1;
function frame(t) {
  requestAnimationFrame(frame);
  if (t - last < (quality < 0.9 ? 31 : 15)) return;
  const dt = t - last;
  last = t;
  if (dt < 200) {
    slowFrames = Math.max(0, slowFrames + (dt > 39 ? 2 : -1));
    if (slowFrames >= 12) {
      quality = Math.max(0.7, quality - 0.15);
      slowFrames = 0;
    }
  }
  let a = $("art"),
    w = a.clientWidth,
    h = a.clientHeight;
  if (!w || !h) return;
  const scale = Math.min(quality, Math.sqrt(1800000 / (w * h)));
  const width = Math.round(w * scale),
    height = Math.round(h * scale);
  if (a.width !== width || a.height !== height) {
    a.width = width;
    a.height = height;
    ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
  }
  ctx.clearRect(0, 0, w, h);
  if (movie) {
    movie.t += Math.max(0, t - movie.last) * movie.speed;
    movie.last = t;
    if (movie.t >= movie.duration) finish();
  }
  if (movie?.r) duel(movie, w, h);
  else meditate(t, w, h);
}
render();
setInterval(tick, 1000);
requestAnimationFrame(frame);
send("state");
