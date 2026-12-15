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
  syncRims();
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
  $("portrait").innerHTML = rimCanvas(p.frame || 0);
  syncRims();
  $("portrait").className = frameClass(p.frame || 0) + skinClass(p.skin);
  $("nameTag").innerHTML = titleArt(p.name, p.title);
  $("rank").innerHTML =
    D.realms[p.lv] + ' <small class="phase">' + s.stage + "</small>";
  $("wallet").textContent = num(p.g);
  $("wallet").title = num(p.g) + " linh thạch";
  $("power").textContent = "Lực chiến " + num(s.power);
  $("realm").textContent = num(p.xp) + " / " + num(s.need);
  const percent = Math.min(100, Math.floor((p.xp / s.need) * 100));
  $("percent").textContent = percent + "%";
  $("fill").style.width = percent + "%";
  $("cashRate").textContent =
    "+" +
    ((s.hourly * (100 + s.bonus)) / 100).toLocaleString("vi-VN") +
    " linh thạch/giờ";

  if (max) {
    $("trialLabel").textContent = "Xem thiên kiếp";
    $("trial").className = "";
  }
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

  $("qiRate").textContent =
    b.t === 86400
      ? "Đầy 24 giờ"
      : "+" + num(b.next) + " tu vi · " + (30 - b.carry) + "s";
  $("amount").textContent = "+" + num(b.g) + " ♦ · +" + num(b.xp) + " tu vi";
  $("claim").disabled = b.t === 0;
  const stat = D.info(p),
    needed = stat.need - p.xp;
  if (p.lv < 11) {
    const left = remaining();
    $("trial").className = left === 0 && needed <= 0 ? "ready" : "";
    $("trialLabel").innerHTML =
      "Độ kiếp<small>" +
      (left
        ? "Ổn định · " + waitText(left)
        : needed <= 0
          ? stat.requiresAid && !p.seal
            ? "Cần ấn hoặc đan"
            : "Sẵn sàng"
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
      const op = !["state", "login", "logout", "register"].includes(a)
        ? globalThis.crypto?.randomUUID?.()
        : undefined;
      const request = () =>
        fetch("/api/world", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ a, val, ...extra, op }),
          signal: AbortSignal.timeout(12000),
        });
      let res;
      try {
        res = await request();
      } catch (err) {
        if (!op) throw err;
      }
      if (op && (!res || res.status === 503)) res = await request();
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
      result = D.act(p, a, val, now(), [p], Math.random, {}, extra.quote);
      localStorage.daoGuest = JSON.stringify(p);
    }
    render();
    if (D.journeys.includes(a) && !result.replay) {
      adventure(travelPage);
      $("error").textContent = result.msg;
      return;
    }
    if (
      a === "claim" &&
      $("panel").open &&
      $("heading").textContent === "Thiên kiếp"
    ) {
      prepare();
      $("error").textContent = result.msg;
      return;
    }
    if (
      a === "consume" &&
      val === 1 &&
      $("heading").textContent === "Thiên kiếp"
    ) {
      prepare();
      return;
    }
    if (a === "order" || a === "consume") {
      restoreShelf();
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
      row("Đạo danh", titleArt(p.name, p.title)) +
        row("Máy chủ", "Vân Hải") +
        btn("Đăng xuất", "send('logout')"),
    );
  const name = $("username")?.value || "";
  panelView(
    register ? "Tạo nhân vật" : "Đăng nhập",
    `<form onsubmit="event.preventDefault();auth('${register ? "register" : "login"}')">
 <label>Đạo danh<input required id="username" maxlength="18" minlength="2" autocomplete="username" value="${esc(name)}" placeholder="Tên nhân vật"></label>
 <label>Mật khẩu<input required id="pass" type="password" minlength="8" maxlength="100" autocomplete="${register ? "new-password" : "current-password"}" placeholder="Tối thiểu 8 ký tự"></label>
 ${register ? '<label>Hệ tu luyện<select id="path"><option>Kiếm Tu · Bạo kích</option><option>Thể Tu · Sinh lực</option><option>Pháp Tu · Xuyên giáp</option><option>Ma Tu · Hút sinh lực</option><option>Đan Tu · Hồi phục</option><option>Ngự Thú · Gọi thú</option></select></label>' : ""}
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
    "Hồ sơ",
    '<div class="portraitRow">' +
      portrait(q.frame, q.skin) +
      '<div class="identity">' +
      titleArt(q.name, q.title) +
      "<span>" +
      (D.goods.find((g) => g[4] === "aura" && g[5] === worn(q))?.[0] ||
        "Vân Hải") +
      "</span></div></div>" +
      row(
        "Xếp hạng",
        online
          ? "#" + (all.filter((o) => D.info(o).power > s.power).length + 1)
          : "Chơi khách",
      ) +
      row(D.paths[q.path], D.realms[q.lv] + " · " + s.stage) +
      row("Thú cưỡi", D.companion(q, "mount")) +
      row("Linh thú", D.companion(q, "pet")) +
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
function calendar() {
  const today = D.daily(p, now()).day,
    claimed = p.day === today;
  const total = p.checkins ?? (claimed ? 1 : 0);
  const n = claimed ? ((Math.max(1, total) - 1) % 7) + 1 : total % 7;
  const cells = D.gifts
    .map((id, i) => {
      const label = id === null ? "30 ♦" : D.goods[id][0];
      return (
        '<div class="' +
        (i < n ? "collected" : i === n ? "today" : "") +
        '"><small>Ngày ' +
        (i + 1) +
        '</small><i class="icon ' +
        (id === null ? "gem" : D.goods[id][3]) +
        '"></i><b>' +
        label +
        "</b><small>" +
        (i < n ? "✓ Đã nhận" : id === null ? "Linh thạch" : "+30 ♦") +
        "</small></div>"
      );
    })
    .join("");
  return (
    '<div class="questHead"><b>Điểm danh · ' +
    n +
    "/7</b>" +
    (claimed
      ? "<small>Hẹn ngày mai</small>"
      : btn("Nhận quà", "send(\'daily\')", true)) +
    '</div><div class="week">' +
    cells +
    "</div><small>Quà vào túi đồ. Bỏ lỡ một ngày vẫn giữ tiến độ. Bắt đầu vòng mới sau ngày 7.</small>"
  );
}
function bagFilters(filter) {
  return (
    '<div class="bagFilters">' +
    [
      "Tất cả",
      "Vật phẩm",
      "Vòng sáng",
      "Khung",
      "Thú cưỡi",
      "Linh thú",
      "Nhân vật",
      "Viền tên",
    ]
      .map((name, i) => btn(name, "market(3," + i + ")", i === filter))
      .join("") +
    "</div>"
  );
}
let chatEpoch = 0;
function worldChat() {
  if (!online) return accountView();
  panelView(
    "Truyền âm",
    '<div class="questHead"><b>Kênh thế giới</b><small>40 tin gần nhất</small></div><div class="feed" id="feed" role="log" aria-live="polite">Đang tải…</div><form id="compose"><input required maxlength="160" aria-label="Tin nhắn" placeholder="Gửi lời đến đạo hữu…" autocomplete="off"><button class="gold">Gửi</button></form><small>Tin công khai · Không chia sẻ thông tin cá nhân.</small>',
  );
  const epoch = ++chatEpoch,
    feed = $("feed"),
    form = $("compose"),
    input = form.querySelector("input"),
    button = form.querySelector("button");
  const live = () => epoch === chatEpoch && feed.isConnected && $("panel").open;
  let last = "",
    serial = 0;
  async function sync(text) {
    const order = ++serial;
    try {
      const res = await fetch("/api/world", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          text ? { a: "chat", val: text } : { a: "messages" },
        ),
        signal: AbortSignal.timeout(12000),
      });
      const data = await res.json();
      if (!live() || order !== serial) return;
      if (res.status === 401) {
        online = false;
        accountView();
        return;
      }
      if (!res.ok) throw Error(data.error || "Chưa kết nối");
      if (text) input.value = "";
      $("error").textContent = "";
      const key = JSON.stringify(data.messages);
      if (key === last) return;
      const follow =
        !last ||
        text ||
        feed.scrollHeight - feed.scrollTop - feed.clientHeight < 60;
      last = key;
      feed.innerHTML =
        data.messages
          .map(
            (m) =>
              '<article class="' +
              (m.name === p.name ? "mine" : "") +
              '">' +
              portrait(m.frame, m.skin) +
              "<div><b>" +
              titleArt(m.name, m.title) +
              "</b><time>" +
              new Date(m.at).toLocaleTimeString("vi-VN", {
                hour: "2-digit",
                minute: "2-digit",
              }) +
              "</time><small>" +
              esc(m.realm) +
              "</small><p>" +
              esc(m.text) +
              "</p></div></article>",
          )
          .join("") ||
        '<div class="silence">Chưa có lời truyền âm.<br>Hãy gửi lời chào đầu tiên.</div>';
      syncRims();
      if (follow) feed.scrollTop = feed.scrollHeight;
    } catch (e) {
      if (live() && order === serial) $("error").textContent = e.message;
    }
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || button.disabled) return;
    button.disabled = input.readOnly = true;
    await sync(text);
    button.disabled = input.readOnly = false;
    if (live()) input.focus();
  };
  async function poll() {
    if (!live()) return;
    if (!document.hidden && !button.disabled) await sync();
    if (live()) setTimeout(poll, 10000);
  }
  poll();
}

function missions() {
  const tasks = D.daily(p, now());
  panelView(
    "Nhiệm vụ ngày",
    calendar() +
      '<div class="questHead"><b>Nhiệm vụ · ' +
      tasks.taken.length +
      "/" +
      D.goals.length +
      "</b><small>Đổi lúc 00:00 VN</small></div>" +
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
                  btn("Thu hoạch", "send('claim')"),
                  btn("Đấu trường", "arena()"),
                ][i];
          return row(
            title +
              '<progress max="' +
              limit +
              '" value="' +
              Math.min(v, limit) +
              '"></progress>' +
              "<small>" +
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
const worn = (q) => q.aura ?? (q.goldAura ? 1 : 0);
function frameClass(id) {
  return id >= 9 ? "avatar crystal" : "avatar trim" + id;
}
function skinClass(id) {
  return id > 0 && id <= 15 ? " face" + id : "";
}
function portrait(id = 0, skin = 0) {
  return (
    '<i class="' +
    frameClass(id) +
    skinClass(skin) +
    '">' +
    rimCanvas(id) +
    "</i>"
  );
}
let shelf = 0,
  bagFilter = 0,
  shelfScroll = 0;
function restoreShelf() {
  market(shelf, bagFilter);
  $("panel").scrollTop = shelfScroll;
}
function product(i) {
  const [name, desc, price, icon, kind, code] = D.goods[i];
  if (kind === "mount" || kind === "pet")
    return (
      '<canvas class="beast" width="320" height="200" data-kind="' +
      kind +
      '" data-id="' +
      code +
      '"></canvas>'
    );
  if (kind === "skin") return '<i class="skinCard look' + code + '"></i>';
  if (kind === "title") return titleArt(p.name, code);
  if (kind === "frame") return portrait(code, p.skin);
  if (kind === "aura")
    return (
      '<i class="miniAura" style="background-image:url(' +
      auraThumb(code) +
      ')"></i>'
    );
  return '<i class="icon ' + icon + '"></i>';
}
function market(tab = 0, filter = 0) {
  shelf = tab;
  bagFilter = filter;
  const bag = tab === 3,
    prices = online ? offers : {};
  const tabs = [
    "Vật phẩm",
    "Vòng sáng",
    "Khung",
    null,
    "Thú cưỡi",
    "Linh thú",
    "Nhân vật",
    "Viền tên",
  ]
    .map((t, k) => (t ? btn(t, "market(" + k + ")", k === tab) : ""))
    .join("");
  const rows = D.goods
    .map(([name, desc, cost, icon, kind, code], i) => {
      const group =
        { frame: 2, aura: 1, mount: 4, pet: 5, skin: 6, title: 7 }[kind] || 0;
      const price = prices[i] ?? cost,
        count = p.bag?.[i] || 0;
      if (
        bag
          ? !count || (filter && filter !== [1, 2, 3, 0, 4, 5, 6, 7][group])
          : group !== tab || !price
      )
        return "";
      const active = group && (kind === "aura" ? worn(p) : p[kind]) === code;
      const owned = group && count;
      const label = bag
        ? active
          ? "Đang dùng"
          : owned
            ? "Trang bị"
            : "× " + count
        : owned
          ? "Đã sở hữu"
          : num(price) + " ♦";
      return `<button class="ware ${bag && active ? "equipped" : ""}" onclick="purchase(${i})">
        ${product(i)}<span>${name}${bag ? "" : "<small>" + desc + (D.goods[i][6] ? " · " + D.realms[D.goods[i][6]] : "") + "</small>"}</span>
        <b>${label}</b></button>`;
    })
    .join("");
  const ownedCount = D.goods.filter((_, i) => p.bag?.[i] > 0).length;
  const controls = bag
    ? row("Bộ sưu tập", ownedCount + " loại") + bagFilters(filter)
    : row("Linh thạch", num(p.g) + " ♦") +
      '<div class="shopTabs">' +
      tabs +
      "</div>";
  panelView(
    bag ? "Túi đồ" : "Cửa hàng",
    `<div class="${bag ? "satchel" : "emporium"}">${controls}
    ${rows ? '<div class="gallery">' + rows + "</div>" : '<p class="emptyShelf">' + (bag ? "Chưa có vật phẩm trong mục này." : "Chưa có món nào đang bán.") + "</p>"}</div>`,
  );
  document
    .querySelectorAll?.(".ware .beast")
    ?.forEach((n) => beastPreview(n, n.dataset.kind, +n.dataset.id, false));
}
function purchase(i, fromTrial = false) {
  if (fromTrial) {
    shelf = 0;
    bagFilter = 0;
  }
  shelfScroll = fromTrial ? 0 : $("panel").scrollTop;
  const inBag = shelf === 3;
  const [name, desc, cost, icon, kind, code] = D.goods[i],
    price = (online ? offers[i] : null) ?? cost,
    count = p.bag?.[i] || 0;
  const permanent = ["mount", "pet", "frame", "aura", "skin", "title"].includes(
      kind,
    ),
    active = (kind === "aura" ? worn(p) : p[kind]) === code;
  const trial =
    kind === "aura"
      ? '<canvas id="showcase" width="360" height="250"></canvas>'
      : '<div class="bigProduct">' + product(i) + "</div>";
  const use =
    inBag && count
      ? btn(
          permanent ? (active ? "Tháo" : "Trang bị") : "Dùng một",
          "send('consume'," + i + ")",
          true,
        )
      : "";
  const buy =
    inBag || !price || (permanent && count)
      ? !inBag && permanent && count
        ? "<p>Đã sở hữu · Trang bị trong Túi đồ</p>"
        : ""
      : p.lv < D.goods[i][6]
        ? "<p>Mở ở " + D.realms[D.goods[i][6]] + "</p>"
        : price > p.g
          ? shortfall(price)
          : btn(
              (permanent ? "Mua và dùng" : "Mua một") +
                " · " +
                num(price) +
                " ♦",
              "send('order'," + i + ",{quote:" + price + "})",
              true,
            );
  panelView(
    name,
    trial +
      "<p>" +
      desc +
      (kind === "boost"
        ? " · Cộng dồn thời lượng, tự thu trước khi dùng."
        : "") +
      (permanent ? " · Sở hữu vĩnh viễn" : " · Đang có " + count) +
      "</p>" +
      (inBag ? "" : row("Linh thạch", num(p.g) + " ♦")) +
      '<div class="checkout">' +
      use +
      buy +
      btn(inBag ? "Về túi đồ" : "Về cửa hàng", "restoreShelf()") +
      "</div>",
  );
  if (kind === "mount" || kind === "pet")
    beastPreview(
      document.querySelector(".bigProduct .beast"),
      kind,
      code,
      true,
    );
  if (kind === "aura") showPreview(code);
}
function showPreview(id) {
  const target = $("showcase"),
    c = target.getContext("2d");
  let previous = -100;
  function next(t) {
    if (!target.isConnected || !$("panel").open) return;
    if (t - previous > 40) {
      previous = t;
      c.clearRect(0, 0, 360, 250);
      c.save();
      c.translate(180, 125);
      const z = reduced ? 0 : t * 0.00028;
      c.globalCompositeOperation = "lighter";
      drawEmblem(c, id, z, 96);
      c.restore();
      if (!drawSkin(c, p.skin, 180, 125, 148) && monk.naturalWidth)
        c.drawImage(
          monk,
          0,
          0,
          monk.width / 3,
          monk.height / 3,
          102,
          47,
          156,
          156,
        );
    }
    requestAnimationFrame(next);
  }
  requestAnimationFrame(next);
}
function shortfall(price) {
  const s = D.info(p),
    pending = D.bank(p, now()).g;
  const left = price - p.g - pending;
  const minutes = Math.ceil((left * 6000) / (s.hourly * (100 + s.bonus)));
  const duration = [
    Math.floor(minutes / 1440) + " ngày",
    (Math.floor(minutes / 60) % 24) + " giờ",
    (minutes % 60) + " phút",
  ]
    .filter((x) => !x.startsWith("0 "))
    .join(" ");
  return (
    "<p>Thiếu " +
    num(price - p.g) +
    " ♦</p><small>" +
    (left <= 0
      ? "Thu hoạch để đủ mua."
      : "Khoảng " +
        duration +
        " ở tốc độ hiện tại. Thu hoạch ít nhất mỗi 24 giờ.") +
    "</small>"
  );
}
function shop() {
  let s = D.info(p);
  panelView(
    "Động phủ",
    row("Linh thạch", num(p.g) + " ♦") +
      row("Tu vi mỗi 30 giây", s.qi.toLocaleString("vi-VN")) +
      row(
        "Tăng 50% còn lại",
        num((p.boost || 0) - D.bank(p, now()).boosted) + " lượt",
      ) +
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
                "+12 tu vi/30 giây và +12 ♦/giờ",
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
  const gate = s.requiresAid && !p.seal;
  const steps = ["Sơ kỳ", "Trung kỳ", "Viên mãn"]
    .map(
      (name, i) =>
        '<div class="' +
        (name === s.stage ? "current" : "") +
        '">' +
        name +
        "<small>" +
        num((i * s.need) / 2) +
        "</small></div>",
    )
    .join("");
  const item = p.seal
    ? "Đã dùng Lôi Ấn (+15 điểm phần trăm)"
    : p.bag?.[1]
      ? btn("Dùng Lôi Ấn", "send('consume',1)")
      : online && offers[1] === 0
        ? "Lôi Ấn tạm ẩn"
        : btn("Xem Lôi Ấn", "purchase(1,true)");
  const chance = Math.min(100, s.chance + 10);
  const actions = remaining()
    ? row(
        "Ổn định cảnh giới",
        '<span id="restClock">' + waitText(remaining()) + "</span>",
      )
    : p.xp < s.need
      ? btn("Thu hoạch tu vi", "send('claim')", true)
      : (gate
          ? ""
          : btn("Độ kiếp · " + s.chance + "%", "send('trial',false)", true)) +
        (s.chance === 100 && !gate
          ? ""
          : btn(
              "Dùng đan · " + num(s.trialCost) + " ♦ · " + chance + "%",
              "send('trial',true)",
              gate,
            ));
  panelView(
    "Thiên kiếp",
    row(D.realms[p.lv] + " →", D.realms[p.lv + 1]) +
      '<div class="phaseTrack">' +
      steps +
      "</div>" +
      row("Tu vi", num(p.xp) + " / " + num(s.need)) +
      row(
        s.storm.waves + " đợt sét",
        gate ? "Dùng đan " + chance + "%" : "Thành công " + s.chance + "%",
      ) +
      (p.pet ? row("Linh thú hộ pháp", "+2%") : "") +
      (p.merit >= 9
        ? row("Công đức", "+" + Math.min(3, Math.floor(p.merit / 9)) + "%")
        : "") +
      (s.settle ? row("Ổn định sau đột phá", waitText(s.settle)) : "") +
      "<p><small>Đạt Viên mãn mới được độ kiếp. Từ Anh Biến cần Lôi Ấn hoặc dùng đan. Thất bại mất " +
      num(s.penalty) +
      " tu vi (" +
      s.lossPercent +
      "% mốc Viên mãn), cộng 8 điểm phần trăm cho lần sau.</small></p>" +
      '<div class="trialTools">' +
      item +
      (p.ward ? "Hộ trận +5%" : btn("Lập hộ trận", "adventure(2)")) +
      btn("Xem thử thiên kiếp", "preview()") +
      "</div>" +
      '<div class="trialTools">' +
      actions +
      "</div>",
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
              btn(
                portrait(q.frame, q.skin) + titleArt(q.name, q.title),
                "profile(all[" + all.indexOf(q) + "])",
              ),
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
      "<p>Chọn tên trong bảng xếp hạng để xem chỉ số và khiêu chiến, kể cả khi đối thủ đang offline.</p><p><small>10 lượt mỗi ngày · Nghỉ 30 giây giữa hai trận. Thắng nhận 8 ♦ và 3 danh vọng và điểm PK, thua mất 10 điểm.</small></p>" +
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
  fighter = imageFor("hero"),
  immortals = imageFor("visuals/selves");
const masters = imageFor("visuals/masters");
// Top left of each 300px portrait in the 1254px atlas, in skin ID order.
const skinOrigins = [
  [7, 5],
  [320, 5],
  [633, 5],
  [948, 5],
  [7, 318],
  [320, 318],
  [633, 318],
  [948, 318],
  [7, 629],
  [320, 629],
  [633, 629],
  [948, 629],
  [7, 943],
  [320, 943],
  [633, 943],
];
function drawSkin(c, id, x, y, d) {
  const origin = skinOrigins[id - 1];
  if (!origin || !masters.naturalWidth) return false;
  c.drawImage(
    masters,
    origin[0],
    origin[1],
    300,
    300,
    x - d / 2,
    y - d / 2,
    d,
    d,
  );
  return true;
}
function play(r, result) {
  $("panel").close();
  $("toast").textContent = "";
  movie = {
    r,
    result,
    t: 0,
    speed: 1,
    last: performance.now(),
    storm: r ? null : result.storm || D.info(p).storm,
    duration: r
      ? Math.max(1, r.turns.length) * 960
      : (result.storm || D.info(p).storm).waves * 2500 + 2200,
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
  if (r) return battleReport(r);
  say(result.msg);
}
function sprite(img, n, cols, x, y, size, flip = false) {
  if (img === monk && drawSkin(ctx, p.skin, x, y, size * 0.94)) return;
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
const palettes = [
  ["#68fff1", "#ffdb82"],
  ["#ffd263", "#fff4bd"],
  ["#32f4b6", "#caffeb"],
  ["#73cbff", "#f2fbff"],
  ["#ff5327", "#ffcf42"],
  ["#ff82b9", "#ffe5ea"],
  ["#428aff", "#c1edff"],
  ["#b878ff", "#ffe9ff"],
  ["#e06233", "#ffd796"],
  ["#96ffff", "#f6cf80"],
  ..."4effed:94baff ff6737:ffe890 bbd9ff:ffdb96 f5e8ba:77aaff 8e75ff:d1feff ff5e9d:fff4c0 66ffc8:fff099 ffaf25:fff7aa 75bcff:dfebff e033ff:ffce98 cb86ff:ffb8eb f63553:ffbd52 4f91ff:a5ffff ff9752:99d8ff ff472e:ffdf44 51ff96:7af8ff 54baff:dc89ff ffe697:fe96cd ab7dff:ffdb92 ffcc54:62fff6"
    .split(" ")
    .map((pair) => pair.split(":").map((h) => "#" + h)),
];
const darkInk = tile(256, (c) => {
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 128);
  g.addColorStop(0, "#081f25f0");
  g.addColorStop(0.62, "#062428cc");
  g.addColorStop(1, "#0c242500");
  c.fillStyle = g;
  c.fillRect(-128, -128, 256, 256);
});
const hues = palettes.map(([hex]) =>
  bloom([1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16)).join(",")),
);
const designs = new Map(),
  thumbs = new Map();
function emblem(id) {
  if (id >= 10) return emblem(((id - 10) % 9) + 1);
  if (designs.has(id)) return designs.get(id);
  const [color, trim] = palettes[id],
    n = [12, 16, 12, 6, 8, 5, 7, 9, 18, 9][id];
  const layers = [0, 1, 2].map((layer) =>
    tile(480, (c) => {
      c.scale(0.75, 0.75);
      c.lineWidth = 2;
      c.strokeStyle = layer === 1 ? trim : color;
      c.lineJoin = "round";
      c.shadowBlur = 7;
      c.shadowColor = color;
      const R = [195, 237, 279][layer];
      const g = c.createRadialGradient(0, 0, 75, 0, 0, 310);
      g.addColorStop(0, color + "00");
      g.addColorStop(0.6, color + "55");
      g.addColorStop(1, trim + "aa");
      c.fillStyle = g;
      ring(c, R, layer === 1 ? trim : color, layer === 1 ? 3 : 1.5);
      c.beginPath();
      const count = layer === 1 ? n * 4 : n;
      for (let k = 0; k < count; k++) {
        c.rotate(tau / count);
        if (layer === 1) {
          const l = k % 4 ? 5 : 19;
          c.moveTo(0, -R - l);
          c.lineTo(-l * 0.43, -R);
          c.lineTo(0, -R + l);
          c.lineTo(l * 0.43, -R);
          c.closePath();
          continue;
        }
        if (layer === 2) {
          c.moveTo(-18, -R);
          c.lineTo(-4, -R - 4);
          c.lineTo(0, -R - 26);
          c.lineTo(4, -R - 4);
          c.lineTo(18, -R);
          c.lineTo(0, -R + 8);
          c.closePath();
          c.moveTo(0, -R - 10);
          c.quadraticCurveTo(72, -R + 9, 95, -R + 31);
          continue;
        }
        c.moveTo(0, -106);
        switch (id) {
          case 2:
            c.bezierCurveTo(-117, -137, -7, -193, 0, -258);
            c.bezierCurveTo(7, -193, 117, -137, 0, -106);
            c.moveTo(0, -136);
            c.lineTo(0, -206);
            c.moveTo(0, -158);
            c.lineTo(27, -178);
            c.moveTo(0, -158);
            c.lineTo(-27, -178);
            break;
          case 3:
            c.lineTo(0, -265);
            for (let j = 0; j < 3; j++)
              for (let s of [-1, 1]) {
                c.moveTo(0, -145 - j * 34);
                c.lineTo(s * (47 - j * 8), -193 - j * 34);
              }
            break;
          case 4:
          case 8:
            c.bezierCurveTo(115, -145, 5, -248, 92, -248);
            c.bezierCurveTo(-50, -220, 56, -160, 0, -106);
            break;
          case 5:
            c.bezierCurveTo(-156, -154, -79, -276, 0, -220);
            c.bezierCurveTo(79, -276, 156, -154, 0, -106);
            break;
          case 6:
            c.lineTo(184, -147);
            c.lineTo(-61, -233);
            c.moveTo(17, -199);
            c.arc(10, -199, 7, 0, tau);
            break;
          case 7:
            c.lineTo(-44, -199);
            c.lineTo(-8, -184);
            c.lineTo(-22, -270);
            c.lineTo(33, -159);
            c.lineTo(0, -173);
            c.closePath();
            break;
          case 1:
            c.lineTo(-23, -168);
            c.lineTo(0, -264);
            c.lineTo(23, -168);
            c.closePath();
            break;
          default:
            c.bezierCurveTo(-70, -168, -36, -208, 0, -252);
            c.bezierCurveTo(36, -208, 70, -168, 0, -106);
            c.moveTo(0, -144);
            c.quadraticCurveTo(-36, -179, 0, -213);
            c.quadraticCurveTo(36, -179, 0, -144);
        }
      }
      if ((id !== 3 && id !== 6) || layer) c.fill("evenodd");
      c.stroke();
      c.shadowBlur = 0;
      c.lineWidth = 0.85;
      c.strokeStyle = "#fff9d6";
      c.stroke();
      if (layer === 2)
        for (let k = 0; k < n; k++) {
          c.rotate(tau / n);
          c.fillStyle = id === 9 ? "hsl(" + k * 40 + " 100% 75%)" : trim;
          c.beginPath();
          c.arc(0, -R, 5, 0, tau);
          c.fill();
        }
    }),
  );
  if (designs.size >= 3) {
    for (let k of designs.keys())
      if (k !== worn(p)) {
        designs.delete(k);
        break;
      }
  }
  designs.set(id, layers);
  return layers;
}
// Shared motifs for the orbit, avatar rim and inventory previews.
function motif(c, kind, t, s, color) {
  c.save();
  c.scale(s, s);
  c.lineJoin = "round";
  c.lineCap = "round";
  c.fillStyle = color;
  c.strokeStyle = color;
  c.lineWidth = 0.12;
  if (kind === 3 || kind === 5) {
    const flap = 0.22 + 0.78 * (0.5 + 0.5 * Math.sin(t * 4));
    for (let d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      for (let j = 0; j < 5; j++) {
        c.save();
        c.rotate(j * 0.22 - flap * 0.76);
        c.beginPath();
        c.moveTo(0, 0);
        c.quadraticCurveTo(0.45, -0.42, 1.2 - j * 0.13, -0.39);
        c.quadraticCurveTo(0.64, 0.06, 0, 0);
        c.fillStyle = j % 2 ? color : kind === 3 ? "#fff397" : "#fff";
        c.fill();
        c.restore();
      }
      c.restore();
    }
  } else if (kind === 0 || kind === 4) {
    c.beginPath();
    c.moveTo(0, 1);
    if (kind === 0) {
      c.quadraticCurveTo(-0.66, -0.28, 0.34, -1);
      c.quadraticCurveTo(0.6, 0.05, 0, 1);
    } else {
      c.bezierCurveTo(-1.2, -0.1, -0.51, -1.6, 0, -0.62);
      c.bezierCurveTo(0.47, -1.6, 1.2, -0.1, 0, 1);
    }
    c.fill();
    c.strokeStyle = "#ffffe2";
    c.lineWidth = 0.075;
    c.beginPath();
    c.moveTo(0, 1);
    c.lineTo(0, -0.5);
    c.stroke();
  } else if (kind === 2) {
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      c.rotate(tau / 6);
      c.moveTo(0, 0);
      c.lineTo(0, -1);
      c.moveTo(-0.26, -0.76);
      c.lineTo(0, -0.55);
      c.lineTo(0.26, -0.76);
    }
    c.stroke();
  } else if (kind === 1 || kind === 7) {
    for (let j = 12; j >= 0; j--) {
      c.fillStyle = j % 2 ? color : "#fff1b3";
      c.beginPath();
      c.arc(
        -j * 0.2,
        0.18 * Math.sin(t * 6 - j * 0.58),
        0.22 - j * 0.014,
        0,
        tau,
      );
      c.fill();
    }
    c.beginPath();
    c.moveTo(0.56, 0);
    c.lineTo(-0.4, -0.52);
    c.lineTo(-0.17, 0);
    c.lineTo(-0.4, 0.52);
    c.closePath();
    c.fill();
  } else {
    c.beginPath();
    for (let k = 0; k < 8; k++) {
      let a = (k * tau) / 8,
        d = k % 2 ? 0.2 : 1;
      c.lineTo(Math.cos(a) * d, Math.sin(a) * d);
    }
    c.fill();
  }
  c.restore();
}
const prisms = [
  "#ff408e",
  "#55faff",
  "#ffb622",
  "#9974ff",
  "#54ff87",
  "#ff4635",
  "#428fff",
  "#ff6cff",
];
const stars = new Map();
function sparkle(c, t, r, n, colors) {
  c.save();
  c.globalCompositeOperation = "lighter";
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996 + t * (i % 2 ? -0.18 : 0.23),
      k = 0.5 + 0.5 * Math.sin(i * 31 + t * (2.6 + (i % 5) * 0.6)),
      d = r * (0.86 + 0.37 * ((i * 0.618) % 1) + 0.04 * Math.sin(t + i));
    const color = colors[i % colors.length];
    if (!stars.has(color))
      stars.set(
        color,
        tile(96, (b) => {
          let g = b.createRadialGradient(0, 0, 0, 0, 0, 48);
          g.addColorStop(0, "white");
          g.addColorStop(0.16, color);
          g.addColorStop(1, color + "00");
          b.fillStyle = g;
          b.fillRect(-48, -48, 96, 96);
          b.fillStyle = "#fff";
          b.beginPath();
          for (let j = 0; j < 8; j++) {
            let l = j % 2 ? 4 : j % 4 ? 46 : 34;
            b.lineTo(l * Math.cos((j * tau) / 8), l * Math.sin((j * tau) / 8));
          }
          b.closePath();
          b.fill();
        }),
      );
    let s = r * (0.025 + 0.13 * k ** 4) * (n <= 20 ? 1.12 : 1);
    c.globalAlpha = 0.36 + 0.64 * k;
    c.drawImage(
      stars.get(color),
      Math.cos(a) * d - s,
      Math.sin(a) * d - s,
      s * 2,
      s * 2,
    );
  }
  c.restore();
}
const trimColors = [
  "#bdfa7a",
  "#36ffce",
  "#b6f3ff",
  "#ff762e",
  "#ff9ec5",
  "#c2ecff",
  "#ff3556",
  "#ffcb50",
  "#c998ff",
  ...prisms,
];
// Shared vector effects for world, shop thumbnails and animated previews.
function celestial(c, id, z, r) {
  const index = id - 10,
    family = index % 5,
    tier = Math.floor(index / 5),
    n = 6 + 2 * tier;
  const [h, g] = palettes[id],
    t = z * (tier % 2 ? -1 : 1);
  c.save();
  c.scale(r / 100, r / 100);
  c.lineJoin = "round";
  const sheen = c.createLinearGradient(-90, -90, 90, 90);
  [h, g, "#fff6da", h, g].forEach((v, j) => sheen.addColorStop(j / 4, v));
  ring(c, 78, g + "9c", 1);
  ring(c, 84, sheen, 1.7);
  around(c, 48, -t * 0.37, (i) => {
    c.fillStyle = i % 4 ? h : g;
    c.fillRect(-0.65, -81, 1.3, i % 4 ? 2 : 6);
  });
  around(c, n, t * 0.56, (j) => {
    const pulse = Math.sin(t * 6 + j * 2.4);
    c.translate(0, -83);
    c.scale(1, 1 + 0.125 * pulse);
    if (family === 0) {
      paint(
        c,
        "M-22 2Q-9 -3 0 -29Q9 -3 22 2Q0 14 -22 2Z",
        h + "42",
        sheen,
        1.4,
      );
      paint(c, "M-10 1Q-4 -5 0 -20Q4 -5 10 1", g + "66", g, 1);
      gem(c, 0, -8, 4, h);
    } else if (family === 1) {
      paint(
        c,
        "M-24 9Q-19 -27 35 -23Q0 -17 -2 5Q-9 -9 -24 9Z",
        h + "66",
        sheen,
        1.6,
      );
      paint(c, "M-15 3Q-2 -19 25 -21", null, g, 1.5);
    } else if (family === 2) {
      c.rotate(t * 1.3);
      paint(c, "M0 -21L4 -5L15 0L4 4L0 21L-4 4L-15 0L-4 -5Z", h + "bb", g, 1.1);
      gem(c, 0, 0, 6, g);
    } else if (family === 3) {
      c.rotate(t * 0.88);
      paint(c, "M-16 0A16 16 0 1 0 16 0Q0 18 -16 0Z", h + "bf", g, 1.2);
      gem(c, 0, -3, 4.5, g);
    } else {
      paint(c, "M-16 10L3 -8L-4 -9L12 -31L5 -12L14 -12Z", h + "ba", g, 1.3);
      paint(c, "M3 -8L-12 -18L-10 -25", null, h, 1.2);
    }
  });
  if (tier === 1) {
    around(c, 6, -t * 0.8, () => {
      c.translate(0, -101);
      c.rotate(t);
      paint(c, "M0 -8L2 -2L8 0L2 2L0 8L-2 2L-8 0L-2 -2Z", g, h, 0.9);
    });
  } else if (tier === 2) {
    around(c, 8, t * 0.38, () => {
      c.beginPath();
      c.arc(0, 0, 101, -1.93, -1.58);
      c.strokeStyle = g + "98";
      c.lineWidth = 1.3;
      c.stroke();
      gem(c, 0, -101, 3, h);
    });
  } else if (tier === 3) {
    around(c, 16, -t * 0.44, (i) => {
      c.translate(0, -100 - 8 * Math.sin(i + t * 4));
      c.rotate(t);
      gem(c, 0, 0, 3.6, i % 2 ? h : g);
    });
  }
  around(c, 3 + tier, -t * 1.65, (i) => {
    const d = 106 + 5 * Math.sin(t * 5 + i);
    flare(c, 0, -d, 15, hues[id]);
    gem(c, 0, -d, 3.5, g);
    c.beginPath();
    c.arc(0, 0, d, -2, -1.61);
    c.strokeStyle = h + "af";
    c.lineWidth = 1.5;
    c.stroke();
  });
  c.restore();
}
const enamel = [
  "ff664b ffe181",
  "71eaff e5faff",
  "a774ff ffc6fb",
  "38e7ba d5ff9a",
  "ff79ba ffe9b1",
  "ffa542 fff7ac",
  "497fff 80ffff",
  "cb65ff ffd78a",
  "87d946 95ffed",
  "ff4d72 ffabce",
  "ff8446 fff0db",
  "40bcff ffc883",
  "8359ff e1eaff",
  "11d5a4 fff3ab",
  "e546ad f7d1ff",
  "ef4453 ffe688",
  "5ad4ff fafaff",
  "a968ff 88faff",
  "39efa0 ffe39a",
  "ff99a1 fff4d2",
  "ff592d fff1ac",
  "479cff adefff",
  "b455ff ffdce4",
  "58ffdd ffe781",
  "ff4c95 fff599",
].map((pair) => pair.split(" ").map((v) => "#" + v));
function titleArt(name, id) {
  if (!Number.isInteger(id) || id < 1 || id > 25) return esc(name);
  const [a, b] = enamel[id - 1],
    type = Math.floor((id - 1) / 5);
  const crest = [
    "✦",
    "❄",
    "☾",
    "❧",
    "❀",
    "♛",
    "✧",
    "✵",
    "♢",
    "✿",
    "☀",
    "❆",
    "✶",
    "✥",
    "❁",
    "♜",
    "✴",
    "☽",
    "❖",
    "✾",
    "♕",
    "✷",
    "✹",
    "✺",
    "✤",
  ][id - 1];
  return `<span class="edict e${type}" style="--ink:${a};--foil:${b};--pace:${2.2 + (id % 5) * 0.41}s" data-mark="${crest}"><strong>${esc(name)}</strong></span>`;
}
function imperial(c, id, t) {
  const i = id - 29,
    [h, g] = enamel[i],
    family = Math.floor(i / 5),
    k = i % 5;
  const bevel = c.createLinearGradient(-50, -48, 52, 50);
  [h, "#fff9da", g, "#6f422f", h, "#fff6ca"].forEach((v, j) =>
    bevel.addColorStop(j / 5, v),
  );
  ring(c, 46, "#091222", 11);
  ring(c, 46, bevel, 8);
  ring(c, 46, "#171b37", 4);
  ring(c, 42, g, 1.5);
  around(c, 24 + k * 4, t * 0.16, (j) => {
    c.fillStyle = j % 3 ? h : g;
    c.fillRect(-1, -48, 2, 4);
  });
  const motifs = [
    "M-11 0Q-17 -12 -6 -19L-5 -8Q3 -10 1 -27Q22 -7 9 0Z",
    "M-9 0L-13 -17L-5 -12L0 -27L6 -12L13 -17L9 0Z",
    "M-15 -2Q-19 -17 0 -23Q-12 -6 14 -8Q4 5 -15 -2Z",
    "M0 1Q-24 -7 -14 -21Q-4 -18 0 -7Q6 -20 15 -21Q23 -6 0 1Z",
    "M0 0Q-25 -2 -19 -14Q-9 -17 -6 -9Q-8 -20 0 -24Q8 -20 6 -9Q9 -17 19 -14Q25 -2 0 0",
  ];
  around(c, [6, 8, 5, 4][family], family === 2 ? t * 0.13 : 0, (j) => {
    c.translate(0, -49);
    const s = (j % 2 ? 0.55 : 1) + 0.06 * Math.sin(t * 3 + j);
    c.scale(s, s);
    c.rotate(0.09 * Math.sin(t * 2 + j));
    paint(c, motifs[k], bevel, "#fff5c3", 1.2);
    gem(c, 0, -6, 6, h);
  });
  mirror(c, () => {
    c.translate(43, 0);
    c.rotate(0.08 * Math.sin(t * 3));
    const wings = [
      "M0 11Q6 -15 33 -25L21 -8L29 -9L11 8Z",
      "M0 9L6 -21L13 -9L27 -28L21 -4L29 2L10 12Z",
      "M2 -16C47 -35 32 13 12 6C33 0 23 -21 2 -6Z",
      "M0 -8Q35 -37 31 -9L15 1Q33 10 17 20L2 10Z",
    ];
    paint(c, wings[family], bevel, g, 1.4);
    gem(c, 5, 0, 8, h);
  });
  around(c, 3, t * (0.62 + i * 0.018), () => {
    c.translate(0, -53);
    c.shadowBlur = 7;
    c.shadowColor = h;
    gem(c, 0, 0, 5, g);
  });
  gem(c, 0, 49, 10, h);
}
function royalRim(c, i, t) {
  const [h, g] = palettes[[17, 18, 21, 15, 11, 12, 27, 20, 10, 24, 22, 29][i]];
  const k = i % 6;
  const motif = [
    "M0 0Q-16 -6 -5 -23Q9 -17 0 0Z",
    "M-13 0A13 13 0 0 1 13 0Q0 -11 -13 0Z",
    "M-10 -8L0 -25L10 -8L0 3Z",
    "M0 0Q-8 -24 -20 -17Q-18 -2 0 0Q18 -2 20 -17Q8 -24 0 0",
    "M-17 0L-20 -14L-8 -8L0 -25L8 -8L20 -14L17 0Z",
    "M0 0V-24M-9 -19L0 -11L9 -19M-7 -10L0 -5L7 -10",
  ][k];
  const gilt = c.createLinearGradient(-52, -45, 52, 42);
  [h, "#fff1be", g, h, "#fff2d0"].forEach((v, n) =>
    gilt.addColorStop(n / 4, v),
  );
  ring(c, 46, "#101729", 10);
  ring(c, 46, gilt, 6);
  ring(c, 42, g, 1.5);
  around(c, 32, t * 0.22, (j) => {
    c.fillStyle = j % 2 ? "#fff7d0" : h;
    c.fillRect(-1, -52, 2, 3);
  });
  around(c, i < 6 ? 6 : 8, t * 0.09 * (i < 6 ? 1 : -1), (j) => {
    c.translate(0, -47);
    c.scale(0.74, 0.76 + 0.16 * Math.sin(t * 2.6 + j));
    paint(c, motif, k === 5 ? null : h + "d9", gilt, 2);
    gem(c, 0, -5, 5, g);
  });
  around(c, 3, -t * 0.7, () => {
    flare(c, 0, -52, 12, hues[10 + i]);
    gem(c, 0, -52, 3, "#fff");
  });
  if (i >= 6)
    mirror(c, () => {
      c.translate(40, 21);
      c.rotate(-0.09 * Math.sin(t * 2));
      paint(
        c,
        "M0 0Q28 -8 33 -27Q28 4 4 10Q25 7 27 0Q22 18 -1 17Z",
        h + "af",
        gilt,
        1.5,
      );
    });
  gem(c, 0, 49, 9 + Math.sin(t * 3), h);
}

function animateRim(node, t) {
  const c = node.getContext("2d"),
    id = +node.dataset.trim,
    h = trimColors[id],
    g = "#ffe6a0",
    sin = Math.sin;
  c.setTransform(1, 0, 0, 1, 80, 80);
  c.clearRect(-80, -80, 160, 160);
  c.save();
  c.lineJoin = "round";
  if (id >= 29) {
    imperial(c, id, t);
    c.restore();
    return;
  }
  if (id >= 17) {
    royalRim(c, id - 17, t);
    c.restore();
    return;
  }
  if (id >= 9) {
    ring(c, 45, "#17162c", 8);
    ring(c, 48, g, 2);
    ring(c, 44, h, 4);
    ring(c, 41, g, 1);
    around(c, 36, t * 0.11, (i) => {
      c.fillStyle = i % 3 ? "#fff6bd" : "#532849";
      c.fillRect(-1, -47, 2, 4);
    });
    around(c, 2, -t, () => {
      c.beginPath();
      c.arc(0, 0, 49, 0, 0.76);
      c.strokeStyle = "#fffde4";
      c.lineWidth = 1.8;
      c.stroke();
      flare(c, 49, 0, 13, id % 2 ? amber : ice);
    });
  }
  switch (id) {
    case 0:
      mirror(c, () => {
        for (let i = 0; i < 6; i++) {
          c.save();
          c.rotate(0.4 + i * 0.43);
          c.translate(0, -52);
          c.rotate(1 + 0.45 * sin(t * 2 + i));
          motif(c, 0, t, 11, h);
          c.restore();
        }
      });
      break;
    case 1:
    case 7:
      around(c, id === 1 ? 1 : 2, (id === 1 ? -1 : 1) * t * 0.76, () => {
        for (let j = 20; j >= 0; j--) {
          c.save();
          c.rotate(-j * 0.096);
          c.translate(0, -53 - 4 * sin(t * 5 - j * 0.6));
          gem(c, 0, 0, 8 - j * 0.29, j % 2 ? h : g);
          c.restore();
        }
        c.translate(0, -54);
        paint(c, "M13 1L0 9 -17 4 -9 0 -20 -13 -4 -6 5 -8Z", h, g, 1.5);
        gem(c, 3, -2, 3, "#ff3232");
      });
      if (id === 7) flare(c, 0, 53, 23, amber);
      break;
    case 2:
      for (let i = 0; i < 12; i++) {
        c.save();
        c.translate(
          (i % 2 ? -1 : 1) * (46 + 10 * sin(t + i)),
          ((i * 39 + t * 30) % 120) - 60,
        );
        c.rotate(t + i);
        motif(c, 2, t, 8, h);
        c.restore();
      }
      break;
    case 3:
    case 5:
      c.save();
      c.translate(0, id === 3 ? -39 : 41);
      motif(c, id, t * (id === 3 ? 1 : 0.45), id === 3 ? 36 : 48, h);
      c.restore();
      break;
    case 4:
      around(c, 7, 0, (i) => {
        c.translate(0, -53);
        blossom(c, t * 0.3 + i, 10 + 4 * sin(t * 2 + i));
      });
      break;
    case 6:
      mirror(c, () => {
        c.translate(41, -25);
        c.rotate(0.16 * sin(t * 3));
        paint(c, "M-8 4Q25 -16 5 -45Q12 -19 -15 -12L0 -8Z", "#6e123c", h, 3);
        flare(c, 6, -39, 12, rose);
      });
      break;
    case 8:
      c.rotate(t * 0.45);
      paint(c, "M0 -67L39 54 -62 -21 62 -21 -39 54Z", null, h, 1.6);
      around(c, 5, 0, (i) => {
        c.translate(0, -65);
        motif(c, 8, t, 10 + 3 * sin(t * 3 + i), g);
      });
      break;
    case 9:
      around(c, 8, 0, (i) => {
        c.translate(0, -42);
        c.scale(1, 0.8 + 0.22 * sin(t * 2 + i * 0.78));
        paint(c, "M0 0Q-21 -10 0 -33Q21 -10 0 0", "#cf1568", g, 1.7);
        paint(c, "M0 0Q-11 -6 0 -26Q9 -6 0 0", h, "#ffaeda", 1.5);
        gem(c, 0, -9, 5, g);
      });
      break;
    case 10:
      around(c, 12, -t * 0.28, (i) => {
        c.translate(0, -45);
        c.scale(1, 0.75 + 0.26 * sin(i * 2 + t * 3));
        paint(c, "M-10 -2L-6 -20 0 -30 8 -17 10 -2Z", "#2186d5", h, 2);
        paint(c, "M0 -30L-6 -4 6 -12Z", "#daffff");
      });
      break;
    case 11:
      around(c, 6, t * 0.4, (i) => {
        c.translate(0, -47);
        c.rotate(0.18 * sin(t * 2));
        paint(c, "M-17 0Q-10 -26 8 -28Q-3 -13 16 -4L3 3Z", "#fd7820", g, 2);
        gem(c, 0, -10, 8, h);
        flare(c, 0, -15, 16, amber);
      });
      break;
    case 12:
      around(c, 5, 0, (i) => {
        c.translate(0, -51 - 6 * sin(t * 2 + i));
        c.rotate(t);
        paint(
          c,
          "M0 -18L5 -6 17 -5 8 4 11 15 0 9 -11 15 -8 4 -17 -5 -5 -6Z",
          "#6d34e1",
          g,
          1.5,
        );
        gem(c, 0, 0, 9, h);
      });
      break;
    case 13:
      mirror(c, () => {
        for (let i = 0; i < 5; i++) {
          c.save();
          c.rotate(2.74 - i * 0.55);
          c.translate(0, -46);
          c.rotate(0.24 * sin(t * 2 + i));
          paint(c, "M0 1Q-6 -26 20 -26Q19 -2 0 1", "#12754e", g, 1.6);
          paint(c, "M0 1Q10 -18 20 -26Q13 -9 0 1", h);
          c.restore();
        }
      });
      gem(c, 0, 52, 16, h);
      break;
    case 14:
      around(c, 7, 0, (i) => {
        c.translate(0, -43);
        c.transform(
          1,
          0,
          0.36 * sin(t * 6 + i),
          0.84 + 0.19 * sin(t * 5 + i),
          0,
          0,
        );
        paint(
          c,
          "M-15 0Q-14 -17 -4 -22L-4 -12Q6 -19 3 -33Q23 -4 4 2Z",
          h,
          g,
          1.3,
        );
        paint(c, "M-7 0L5 -18 3 1Z", "#ffce43");
      });
      break;
    case 15:
      around(c, 4, 0.2 * sin(t), () => {
        c.translate(0, -49);
        paint(
          c,
          "M-26 5Q-12 -18 -16 -22L-6 -11 0 -29 6 -11 18 -22Q11 -9 26 5L0 -1Z",
          "#1947bc",
          "#88faff",
          2,
        );
        gem(c, 0, -8, 9, g);
      });
      around(c, 4, t, () => flare(c, 0, -51, 16, ice));
      break;
    case 16:
      around(c, 9, t * 0.32, (i) => {
        c.translate(0, -54);
        c.rotate(t * 1.7 + i);
        c.scale(0.65 + 0.31 * sin(t * 3 + i), 1);
        gem(c, 0, 0, 21, "hsl(" + i * 40 + " 98% 57%)");
      });
      break;
  }
  if (id >= 9) {
    c.globalCompositeOperation = "source-atop";
    const enamel = c.createLinearGradient(0, -72, 0, 74);
    ["#fff7b965", "#24002d30", "#ffffff59", "#1100327a", "#ffe59a55"].forEach(
      (v, i) => enamel.addColorStop(i / 4, v),
    );
    c.fillStyle = enamel;
    c.fillRect(-80, -80, 160, 160);
  }
  sparkle(c, t, 53, 10, [h, g]);
  c.restore();
}
// Only visible portraits are drawn, at most 24 frames a second.
const activeRims = new Set();
let rimObserver;
function rimCanvas(id) {
  return (
    '<canvas aria-hidden="true" class="rim" width="160" height="160" data-trim="' +
    id +
    '"></canvas>'
  );
}
function syncRims() {
  if (!document.querySelectorAll) return;
  if (!rimObserver)
    rimObserver = new IntersectionObserver((items) => {
      for (const item of items)
        if (item.isIntersecting) activeRims.add(item.target);
        else activeRims.delete(item.target);
    });
  rimObserver.disconnect();
  activeRims.clear();
  document.querySelectorAll(".rim").forEach((n) => rimObserver.observe(n));
}
let rimTime = -100;
function rimLoop(t) {
  if (t - rimTime < 42) return;
  rimTime = t;
  for (const n of activeRims)
    if (n.isConnected && !movie && (!$("panel").open || n.closest("dialog")))
      animateRim(n, reduced ? 1 : t * 0.001);
}
// Reuse vector outlines. Each costume assembles and animates its own moving parts.
const outlines = new Map();
function paint(c, path, fill, edge, width = 1) {
  if (!outlines.has(path)) outlines.set(path, new Path2D(path));
  const shape = outlines.get(path);
  if (fill) {
    c.fillStyle = fill;
    c.fill(shape);
  }
  if (edge) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke(shape);
  }
}
function around(c, n, angle, draw) {
  for (let i = 0; i < n; i++) {
    c.save();
    c.rotate(angle + (i * tau) / n);
    draw(i);
    c.restore();
  }
}
function mirror(c, draw) {
  for (const side of [-1, 1]) {
    c.save();
    c.scale(side, 1);
    draw(side);
    c.restore();
  }
}
function gem(c, x, y, s, hue) {
  c.save();
  c.translate(x, y);
  c.scale(s, s);
  paint(c, "M0 -1L.72 0 0 1 -.72 0Z", hue, "#fff2aa", 0.12);
  paint(c, "M0 -.85L0 .45 -.55 0Z", "#fffd");
  c.restore();
}
function blossom(c, t, s) {
  around(c, 5, t, (i) => {
    c.scale(s, s);
    paint(
      c,
      "M0 0 C-1.1 -.6 -.34 -1.4 0 -.88 C.35 -1.4 1 -.5 0 0",
      "#ff679cce",
      "#ffe2ef",
      0.065,
    );
    paint(c, "M0 0L0 -.68", null, "#ffefb4", 0.05);
  });
  gem(c, 0, 0, s * 0.26, "#ffbc40");
}
function flare(c, x, y, r, tex) {
  c.drawImage(tex, x - r, y - r, r * 2, r * 2);
}
function drawEmblem(c, id, z, r) {
  if (id >= 10) return celestial(c, id, z, r);
  const t = z / 0.28,
    [h, g] = palettes[id],
    sin = Math.sin,
    cos = Math.cos;
  c.save();
  c.scale(r / 100, r / 100);
  c.lineJoin = "round";
  switch (id) {
    case 0: // Interlocking jade seals
      for (const j of [0, 1, 2]) {
        c.save();
        c.rotate((j === 1 ? -1 : 1) * z + j * 1.1);
        const s = 62 + j * 6 + sin(t + j) * 3;
        c.scale(s, s);
        paint(
          c,
          "M-1 -.76L-.76 -1H.76L1 -.76V.76L.76 1H-.76L-1 .76Z",
          "#0c766b12",
          j === 1 ? g : h,
          0.018,
        );
        around(c, 4, 0, () =>
          paint(
            c,
            "M-.5 -.93H-.69V-.8H-.58V-.87H-.8V-.58H-.87V-.69H-.93V-.5",
            null,
            h,
            0.023,
          ),
        );
        c.restore();
      }
      ring(c, 63, h, 1);
      around(c, 8, -z, (i) => {
        gem(c, 0, -88, 8, g);
        flare(c, 0, -88, 16, ice);
      });
      break;
    case 1: // Solar dial and moving laurel branches
      ring(c, 76, g, 2);
      ring(c, 80, h, 0.65);
      around(c, 48, z * 0.46, (i) => {
        c.scale(1, 1 + 0.07 * sin(t * 2 + (i * Math.PI) / 6));
        paint(
          c,
          i % 4 ? "M-1 -81L0 -97 1 -81" : "M-4 -81L0 -117 4 -81 0 -90Z",
          i % 4 ? "#ffc152a0" : h,
        );
        if (i % 4 === 0) flare(c, 0, -98, 15, amber);
      });
      mirror(c, () => {
        for (let i = 0; i < 14; i++) {
          c.save();
          c.rotate(2.92 - i * 0.19);
          c.translate(0, -69);
          c.rotate(0.15 * sin(t * 2 + i * 0.4));
          paint(c, "M0 0Q6 -9 16 -5Q8 0 0 0Q9 1 11 10Q2 7 0 0", g);
          c.restore();
        }
      });
      break;
    case 2: // Petals unfold in three independent waves
      for (let j = 0; j < 3; j++)
        around(c, 8, j * 0.38 + z * (j === 1 ? -1 : 0.65), (i) => {
          let k = 0.5 + 0.5 * sin(t * 1.7 - j * 0.94 + i * 0.785);
          c.translate(0, -41);
          c.scale(1.24 - j * 0.17, 0.99 - j * 0.19 + 0.25 * k);
          paint(c, "M0 4Q-36 -21 0 -62Q36 -21 0 4", "#0fad7355", h, 1.25);
          paint(c, "M0 0Q-18 -25 0 -55Q-6 -27 0 0", "#8affc075", g, 0.55);
          gem(c, 0, -62, 3 + k * 2, g);
        });
      break;
    case 3:
      c.save();
      c.rotate(-z * 0.7);
      paint(
        c,
        "M0 -79L68 -39V39L0 79 -68 39V-39Z M0 -70L61 -35V35L0 70 -61 35V-35Z",
        null,
        h,
        1,
      );
      c.restore();
      around(c, 6, -z * 0.7, (i) => {
        c.scale(1, 0.91 + 0.1 * sin(t * 1.8 + i * 1.047));
        paint(c, "M0 -38L-7 -77 0 -117 7 -77Z", "#5db6ff88", g, 1.4);
        mirror(c, () =>
          paint(
            c,
            "M3 -64L32 -93 23 -70 5 -55 M3 -84L19 -100 6 -78",
            "#51a6ff8c",
            h,
            1.3,
          ),
        );
        gem(c, 0, -78, 8, g);
        flare(c, 0, -106, 15, ice);
      });
      around(c, 18, 0, (i) => {
        c.rotate((-i * tau) / 18);
        c.translate(
          99 * sin(i * 8 + t * 0.35),
          ((i * 49 + t * 25) % 200) - 100,
        );
        c.rotate(i + t);
        motif(c, 2, t, 3 + (i % 4), g);
      });
      break;
    case 4:
      around(c, 8, -z * 2, (i) => {
        paint(
          c,
          "M0 -67 Q-49 -74 -64 -29 Q-54 -62 0 -61",
          "#e02e1670",
          "#ff7314",
          0.8,
        );
        c.translate(0, -72);
        c.transform(1, 0.16 * sin(t * 5 + i), 0.24 * cos(t * 4 + i), 1, 0, 0);
        paint(
          c,
          "M-6 12C-48 -10 10 -47 39 -30Q15 -29 13 -12Q29 -23 40 -14Q12 -16 10 5Z",
          "#ff360386",
          h,
          1.4,
        );
        paint(c, "M-9 8Q-19 -14 20 -28Q-1 -14 4 4Z", "#ffad29cd", g, 0.9);
        flare(c, 0, 0, 25, amber);
      });
      break;
    case 5:
      mirror(c, (side) => {
        c.rotate(0.05 * sin(t * 1.5 + side));
        paint(
          c,
          "M3 85Q117 62 86 -39Q73 -77 19 -94Q118 -77 92 26Q74 79 3 85 M85 -14Q76 -60 41 -59 M83 27Q119 1 110 -36",
          "#a9445d",
          g,
          1.6,
        );
        for (let [x, y, s] of [
          [30, -89, 16],
          [60, -74, 10],
          [48, -57, 12],
          [90, -37, 22],
          [109, -29, 9],
          [99, 4, 14],
          [80, 40, 17],
          [60, 61, 10],
        ]) {
          c.save();
          c.translate(x, y);
          blossom(c, x + 0.3 * sin(t + y), s * (0.8 + 0.21 * sin(t * 2 + x)));
          c.restore();
        }
      });
      for (let i = 0; i < 26; i++) {
        c.save();
        c.translate(
          95 * sin(i * 23) + 12 * sin(i + t),
          ((i * 31 + t * 36) % 210) - 105,
        );
        c.rotate(t * 2 + i);
        motif(c, 4, t, 4, h);
        c.restore();
      }
      break;
    case 6:
      for (let j = 0; j < 3; j++) {
        c.save();
        c.rotate(j * 1.047 + z * 0.5);
        c.scale(1, 0.46 + 0.16 * sin(t + j));
        ring(c, 107, h, 1.4);
        c.rotate(t * (0.8 + j * 0.3));
        c.scale(1, 2);
        flare(c, 102, 0, 22, ice);
        gem(c, 102, 0, 7, g);
        c.restore();
      }
      c.rotate(-z);
      paint(c, "M0 -95L41 86 -74 -59 93 21 -93 21 74 -59 -41 86Z", null, g, 1);
      around(c, 7, 0, (i) => {
        flare(c, 0, -95, 16 + 6 * sin(t * 3 + i), ice);
        c.translate(0, -95);
        motif(c, 8, t, 11, g);
      });
      break;
    case 7:
      around(c, 3, z, (i) => {
        c.rotate(i * 0.698);
        paint(c, "M0 -108L94 54H-94Z", null, "#ad68ff98", 1.1);
        gem(c, 0, -108, 9, g);
      });
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        for (let i = 0; i < 91; i++) {
          const a = (i * tau) / 90 + z,
            r = 81 + j * 4 + sin(i * 7.32 + t * 21 + j) * sin(i * 0.87) * 15;
          c.lineTo(r * cos(a), r * sin(a));
        }
        c.strokeStyle = j === 1 ? g : h;
        c.lineWidth = j === 1 ? 1.5 : 3;
        c.stroke();
      }
      around(c, 9, -z, () => {
        c.translate(0, -82);
        paint(c, "M4 -16L-8 1H-1L-5 15 9 -4H2Z", g);
      });
      break;
    case 8:
      c.globalCompositeOperation = "source-over";
      c.fillStyle = "#100a1bec";
      c.beginPath();
      c.arc(0, 0, 80, 0, tau);
      c.fill();
      c.globalCompositeOperation = "lighter";
      for (let j = 0; j < 6; j++) ring(c, 81 + j * 1.5, h + "50", 3);
      ring(c, 80, g, 2);
      c.rotate(-0.42);
      for (const d of [1, -1]) {
        c.save();
        c.scale(1, d);
        c.beginPath();
        for (let i = 0; i <= 60; i++) {
          const a = (i * Math.PI) / 60;
          c.lineTo(120 * cos(a), 19 * sin(a) + 8 * sin(2 * a + t) * sin(a));
        }
        c.strokeStyle = h;
        c.lineWidth = 2;
        c.stroke();
        for (let i = 0; i < 16; i++) {
          let a = (i * 0.196 + t * 0.6) % Math.PI;
          c.fillStyle = i % 3 ? h : g;
          c.fillRect(
            120 * cos(a) - 1,
            19 * sin(a) + 8 * sin(2 * a + t) * sin(a),
            2.5,
            2.5,
          );
        }
        c.scale(0.97, 0.71);
        c.strokeStyle = g;
        c.lineWidth = 0.85;
        c.stroke();
        c.restore();
      }
      around(c, 36, z, (i) => {
        flare(c, 0, -84, 9 + 8 * sin(t * 3 + i), amber);
      });
      flare(c, 80 * cos(t), 80 * sin(t), 37, amber);
      break;
    case 9:
      mirror(c, () => {
        for (let i = 8; i >= 0; i--) {
          c.save();
          c.translate(27, 24);
          c.rotate(0.26 + i * 0.197 + 0.19 * sin(t * 2 - i * 0.34));
          c.scale(1, 0.97 - 0.044 * i);
          const tint = "hsla(" + ((i * 37 + t * 37) % 360) + ",98%,60%,.53)";
          paint(c, "M0 0C-10 -60 23 -75 16 -130Q48 -69 0 0", tint, g, 1);
          paint(
            c,
            "M0 0Q23 -59 16 -116 M12 -51L26 -87 M14 -63L8 -86",
            null,
            "#fffbc9",
            0.8,
          );
          gem(c, 18, -105, 6, tint);
          c.restore();
        }
      });
      around(c, 9, z, () => gem(c, 0, -68, 6, g));
      break;
  }
  if (id !== 8) sparkle(c, t, 85, id === 6 ? 35 : 14, [h, g]);
  c.restore();
}
function auraThumb(id) {
  if (!thumbs.has(id)) {
    const a = tile(144, (c) => {
      c.globalCompositeOperation = "lighter";
      drawEmblem(c, id, 0.3, 56);
    });
    thumbs.set(id, a.toDataURL());
    if (id !== worn(p)) designs.delete(id);
  }
  return thumbs.get(id);
}
function wheel(id, x, y, r, angle, alpha, flat = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, flat);
  ctx.rotate(angle);
  glow(emblem(worn(p))[id], 0, 0, r, alpha);
  ctx.restore();
}
function preview() {
  play(null, {
    trial: true,
    preview: true,
    msg: "Xem thử hoàn tất • Không trừ tài nguyên",
  });
}
// Build the cloud density once. Two drifting layers catch the discharge light.
const thunderBank = tile(512, (c) => {
  let seed = 1327;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < 420; j++) {
    const x = rand() * 512,
      y = rand() * 170 + 12,
      r = 12 + rand() * 62;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(86,102,151,.32)");
    g.addColorStop(0.72, "rgba(21,29,58,.45)");
    g.addColorStop(1, "rgba(7,11,27,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
});
let strikeCache;
function strikePaths(w, head, level, round) {
  const key = [w, head, level, round].join("/");
  if (strikeCache?.key === key) return strikeCache;
  let seed = 18461 + round * 1777 + level * 3049;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const groups = [new Path2D(), new Path2D(), new Path2D()];
  function channel(ax, ay, bx, by, depth) {
    let points = [
      [ax, ay],
      [bx, by],
    ];
    for (let n = 0; n < 6 - depth; n++) {
      const next = [points[0]];
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i - 1],
          [a, b] = points[i];
        const k = (rand() - 0.5) * 0.47,
          p = 0.38 + 0.24 * rand();
        next.push(
          [x + (a - x) * p - (b - y) * k, y + (b - y) * p + (a - x) * k],
          points[i],
        );
      }
      points = next;
    }
    const path = groups[depth];
    path.moveTo(ax, ay);
    for (const [x, y] of points) path.lineTo(x, y);
    if (depth === 2) return;
    const forks = depth ? 3 : 7 + Math.floor(level * 0.55);
    for (let i = 0; i < forks; i++) {
      const v = 0.05 + 0.8 * rand();
      const [x, y] = points[Math.floor(v * (points.length - 1))];
      const side = depth ? Math.sign(bx - ax) : rand() > 0.5 ? 1 : -1;
      const length =
        (depth ? 0.14 : 0.54) *
        Math.min(head, w * 0.68) *
        (0.32 + rand()) *
        (1 - v * 0.57);
      channel(
        x,
        y,
        x + side * length,
        y + length * (0.12 + rand() * 0.94),
        depth + 1,
      );
    }
  }
  const origin = w * 0.5 + (rand() - 0.5) * Math.min(w * 0.56, head * 1.14);
  channel(origin, -5, w / 2, head, 0);
  strikeCache = { key, groups, origin };
  return strikeCache;
}
function stormScene(t, w, h, x, y, r) {
  const ok = movie.result.trial,
    { waves, level } = movie.storm,
    round = Math.min(waves - 1, Math.floor(t / 2500)),
    phase = t - round * 2500;
  const u = clamp((phase - 1550) / 850),
    end = clamp((t - waves * 2500 + 150) / 1700),
    impact = phase >= 1550 ? (1 - u) ** 1.45 : 0;
  const hue = ok ? amber : rose,
    head = y - r * 1.05;
  const text =
    t > waves * 2500 + 200
      ? ok
        ? "Đột phá thành công"
        : "Kết giới tan vỡ"
      : ["Tụ lôi", "Hộ thể", "Lôi giáng"][
          phase < 800 ? 0 : phase < 1550 ? 1 : 2
        ] +
        "  ·  " +
        (round + 1) +
        " / " +
        waves;
  if ($("detail").textContent !== text) $("detail").textContent = text;
  const bank = level >= 8 ? rose : level >= 4 ? violet : ice;
  const tint = level >= 8 ? "#ff582e" : level >= 4 ? "#9947ff" : "#338aff";
  const rim = level >= 8 ? "#ffd28a" : level >= 4 ? "#e0bbff" : "#9fefff";
  const { groups, origin } = strikePaths(w, head, level, round);
  const leader = clamp((phase - 1290) / 260);
  const charge = clamp(phase / 1450) * (1 - u) * (1 - end);
  const flash = reduced ? 0.24 * impact : impact ** 2;
  const drift = reduced ? 0 : Math.sin(t * 0.00039) * w * 0.045;
  ctx.save();
  ctx.globalAlpha = 0.87 * (1 - end);
  ctx.drawImage(
    thunderBank,
    -w * 0.09 + drift,
    -head * 0.27,
    w * 1.18,
    head * 1.52,
  );
  ctx.globalAlpha = 0.63 * (1 - end);
  ctx.drawImage(
    thunderBank,
    -w * 0.09 - drift,
    -head * 0.29,
    w * 1.18,
    head * 1.24,
  );
  ctx.globalCompositeOperation = "lighter";
  glow(
    bank,
    origin,
    head * 0.14,
    head * 1.35,
    0.52 * charge + flash,
    head * 0.44,
  );
  glow(bank, x, head, r * 2.1, flash * 0.65);
  if (!reduced) {
    for (let i = 0; i < 26; i++) {
      const v = (i * 0.618 + t * 0.00049) % 1;
      glow(
        bank,
        (w * i * 0.38197 + w * v * 0.033) % w,
        v * h,
        1 + (i % 3),
        0.54 * Math.sin(v * Math.PI),
        3 + (i % 6),
      );
    }
  }
  // A faint leader descends before the bright return stroke.
  if (leader > 0 && u < 1) {
    ctx.save();
    const reach = head * (1 - (1 - leader) ** 1.6);
    ctx.beginPath();
    ctx.rect(0, 0, w, reach + 2);
    ctx.clip();
    const scale = Math.max(0.75, Math.min(1.28, head / 230));
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const strength =
      phase < 1550 ? leader * 0.37 : reduced ? 0.48 * impact : impact ** 1.5;
    for (let i = 2; i >= 0; i--) {
      const width = [1, 0.39, 0.16][i] * scale;
      for (const [size, color, alpha] of [
        [32, tint, 0.08],
        [14, tint, 0.22],
        [6, rim, 0.56],
        [2.25, "#ffffff", 1],
      ]) {
        if (i === 2 && size > 6) continue;
        if (i === 1 && size > 14) continue;
        ctx.lineWidth = Math.max(0.48, width * size);
        ctx.globalAlpha = strength * alpha;
        ctx.strokeStyle = color;
        ctx.stroke(groups[i]);
      }
    }
    ctx.restore();
    if (phase < 1550) glow(bank, x, head, r * 0.47, leader * 0.45);
  }
  if (impact > 0) {
    // Short travelling arcs cling to the curved shield.
    if (!reduced) {
      for (const sign of [-1, 1]) {
        const tip = clamp(u * 1.6) * 2.65;
        ctx.beginPath();
        for (let k = 0; k <= 48; k++) {
          const a = tip * (0.46 + (0.54 * k) / 48);
          const rad =
            r *
            (1.05 +
              0.019 * Math.sin(k * 35 + round) +
              0.012 * Math.cos(k * 6.51 + sign));
          ctx.lineTo(x + sign * rad * Math.sin(a), y - rad * Math.cos(a));
        }
        ctx.globalAlpha = impact * 0.36;
        ctx.strokeStyle = tint;
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.globalAlpha = impact;
        ctx.strokeStyle = rim;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        glow(
          bank,
          x + sign * r * 1.05 * Math.sin(tip),
          y - r * 1.05 * Math.cos(tip),
          r * 0.24,
          impact,
        );
      }
    }
    // Shield contact and two expanding pressure waves.
    glow(bank, x, head, r * 1.15, flash);
    glow(amber, x, head, r * 0.46, flash * 0.84);
    glow(ice, x, head, r * 1.84, flash * 0.76, r * 0.056);
    for (let j = 0; j < 2; j++) {
      const v = clamp((u - j * 0.135) * 1.28);
      if (!v) continue;
      ctx.save();
      ctx.translate(x, head + r * 0.06 * v);
      ctx.scale(1, 0.19);
      ctx.globalAlpha = (1 - v) ** 2 * (reduced ? 0.2 : 0.86);
      ring(ctx, r * (0.12 + 2.45 * (1 - (1 - v) ** 2)), j ? tint : rim, 3 - j);
      ctx.restore();
    }
    if (!reduced) {
      for (let i = 0; i < 32 + level * 2; i++) {
        const a = i * 2.39996,
          speed = 0.74 + (i % 7) * 0.218;
        const vx = Math.cos(a) * r * speed,
          vy = (Math.sin(a) * 0.57 - 0.26) * r * speed;
        const v = Math.max(0, u - 0.038);
        ctx.beginPath();
        ctx.moveTo(x + vx * v, head + vy * v + r * 1.42 * v * v);
        ctx.lineTo(x + vx * u, head + vy * u + r * 1.42 * u * u);
        ctx.globalAlpha = impact * 0.88;
        ctx.strokeStyle = i % 4 ? rim : "#fff1bf";
        ctx.lineWidth = 0.8 + (i % 3) * 0.45;
        ctx.stroke();
      }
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
const stance = imageFor("visuals/stance"),
  cast = imageFor("visuals/cast");
let standing = false;
function changePose(value) {
  standing = value;
  $("pose").textContent = value ? "Ngồi" : "Đứng";
  try {
    localStorage.setItem("daoPose", value ? "stand" : "sit");
  } catch {}
}
try {
  if (localStorage.getItem("daoPose") === "stand") changePose(true);
} catch {}
// Feet are aligned separately per row, including the default hero in slot 16.
function actor(id, x, feet, height, attack = false, dir = 1) {
  const img = attack ? cast : stance;
  if (!img.naturalWidth) return false;
  const index = id >= 1 && id <= 15 ? id - 1 : 15,
    row = index >> 2,
    col = index % 4;
  const edges = attack
    ? [0, 256, 512, 768, 1024]
    : [
        [0, 250, 507, 768, 1024],
        [0, 244, 497, 755, 1024],
        [0, 229, 498, 760, 1024],
        [0, 229, 483, 748, 1024],
      ][row];
  const bottom = (attack ? [341, 714, 1098, 1490] : [374, 755, 1133, 1527])[
    row
  ];
  const sourceH = attack ? 303 : 374,
    scale = height / 374,
    width = edges[col + 1] - edges[col];
  ctx.save();
  ctx.translate(x, feet);
  ctx.scale(dir, 1);
  ctx.drawImage(
    img,
    edges[col],
    bottom - sourceH,
    width,
    sourceH,
    (-width * scale) / 2,
    -sourceH * scale,
    width * scale,
    sourceH * scale,
  );
  ctx.restore();
  return true;
}
function exchange(m, w, h, hit, v, sz) {
  const side = hit.i,
    d = side ? -1 : 1,
    base = w * (side ? 0.74 : 0.26),
    target = w - base;
  const skins = m.r.skins || [
    p.skin,
    all.find((q) => q.name === m.r.name)?.skin,
  ];
  const ease = (t) => {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  };
  const charge = ease(v / 0.21),
    rush = ease((v - 0.21) / 0.21),
    back = ease((v - 0.59) / 0.34),
    impact = Math.max(0, (v - 0.48) / 0.45);
  const lunge = (hit.spell ? 0.05 : 0.23) * w;
  const x =
    base + d * (lunge * rush - 0.034 * w * charge * (1 - rush)) * (1 - back);
  const kick = Math.sin(Math.PI * impact) * Math.exp(-impact * 2.4);
  const y = h * 0.61,
    feet = y + sz * 0.52,
    tx = target + d * kick * w * (hit.crit ? 0.16 : 0.1);
  const striking = v > 0.265 && v < 0.66;
  const school = m.r.paths?.[side] ?? 2;
  const tint = hit.spell ? elements[school] : side ? "#ff9954" : "#54efff";
  ctx.save();
  function ring(cx, cy, r, ry, opacity) {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.strokeStyle = tint;
    ctx.lineWidth = 2;
    ctx.shadowColor = tint;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.ellipse(cx, cy, r, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const px of [base, target]) ring(px, feet, sz * 0.34, sz * 0.055, 0.68);
  function draw(id, px, py, a, dir) {
    const body = m.r.boss && dir < 0 ? sz * 1.22 : sz;
    if (!actor(id, px, py, body, a, dir))
      sprite(fighter, a ? 7 : 1, 4, px, py - sz * 0.5, sz, dir < 0);
  }
  arts(school, x, y, tx, sz, v, d, hit);
  ctx.save();
  if (hit.life[1 - side] === 0 && v > 0.55) {
    const fade = ease((v - 0.55) / 0.43);
    ctx.globalAlpha = 1 - fade;
    ctx.translate(0, fade * sz * 0.14);
  }
  draw(
    skins[1 - side],
    tx,
    feet - kick * sz * (hit.dodge ? 0.62 : 0.16),
    false,
    -d,
  );
  ctx.restore();
  const lift = hit.spell
    ? sz * 0.105 * Math.sin(Math.PI * v)
    : sz * 0.055 * Math.sin(Math.PI * rush);
  if (striking && rush < 1) {
    for (let j = 3; j > 0; j--) {
      ctx.globalAlpha = 0.33 / j;
      draw(skins[side], x - d * j * w * 0.044 * rush, feet - lift, true, d);
    }
    ctx.globalAlpha = 1;
  }
  draw(skins[side], x, feet - lift, striking, d);
  const palm = x + d * sz * (striking ? 0.29 : 0.12),
    py = feet - lift - sz * (striking ? 0.55 : 0.58);
  ctx.globalCompositeOperation = "lighter";
  if (v < 0.59) {
    const progress = ease((v - 0.29) / 0.19),
      ex = palm + (target - palm) * progress,
      ey = py + (y - py) * progress;
    ctx.shadowColor = tint;
    ctx.shadowBlur = 4;
    if (v > 0.29) {
      for (let j = -1; j <= 1; j++) {
        ctx.strokeStyle = j ? tint : "#fff";
        ctx.lineWidth = sz * (j ? 0.014 : 0.03);
        ctx.beginPath();
        ctx.moveTo(palm, py);
        for (let i = 1; i <= 20; i++) {
          const f = i / 20;
          ctx.lineTo(
            palm + (ex - palm) * f,
            py +
              (ey - py) * f +
              Math.sin(f * Math.PI) *
                sz *
                (hit.spell ? 0.08 * Math.sin(i * 4 + v * 68 + j) : 0.1 * j),
          );
        }
        ctx.stroke();
      }
    }
    const radius = sz * (hit.spell ? 0.145 : 0.105) * (0.1 + charge);
    const glow = ctx.createRadialGradient(ex, ey, 0, ex, ey, radius);
    glow.addColorStop(0, "white");
    glow.addColorStop(0.26, tint);
    glow.addColorStop(1, tint + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(ex - radius, ey - radius, radius * 2, radius * 2);
  }
  if (impact > 0 && impact < 1) {
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1 - impact;
    const r = sz * (0.08 + Math.sqrt(impact) * (hit.crit ? 0.68 : 0.43));
    ring(target, y, r * 0.54, r, 1 - impact);
    for (let i = 0; i < (hit.crit ? 32 : 16); i++) {
      const a = i * 2.4,
        dx = Math.cos(a) * r * (1 + (i % 3) * 0.35),
        dy = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(target + dx * 0.55, y + dy * 0.55);
      ctx.lineTo(target + dx, y + dy);
      ctx.strokeStyle = i % 2 ? tint : "#fff";
      ctx.lineWidth = 1 + (i % 3);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = "source-over";
    ctx.textAlign = "center";
    ctx.font = "bold " + (hit.crit ? 29 : 22) + "px Be";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#101229";
    ctx.fillStyle = hit.crit ? "#ffd255" : "white";
    const label = hit.dodge
        ? "Né"
        : (hit.block ? "Đỡ " : "") + "−" + hit.damage,
      top = y - sz * (0.38 + 0.26 * impact);
    ctx.strokeText(label, target, top);
    ctx.fillText(label, target, top);
  }
  ctx.restore();
}
function duel(m, w, h) {
  let r = m.r,
    k = (m.t / m.duration) * r.turns.length,
    n = Math.min(r.turns.length - 1, Math.floor(k)),
    v = k - n,
    hit = r.turns[n],
    life = v < 0.48 ? (n ? r.turns[n - 1].life : r.max) : hit.life;
  if (Number.isInteger(r.land)) backdrop(r.land, w, h);
  let size = Math.min(h * 0.45, w * 0.55);
  for (let i = 0; i < 2; i++) {
    let x = w * (i ? 0.74 : 0.26);
    const fury =
      (Math.floor((n + (v > 0.48 ? 1 : 0) + (i === r.turns[0].i ? 1 : 0)) / 2) %
        3) /
      2;
    ctx.fillStyle = "#24334a";
    ctx.fillRect(x - w * 0.18, h * 0.61 - size * 0.65 + 10, w * 0.36, 3);
    ctx.fillStyle = "#ffcf60";
    ctx.fillRect(x - w * 0.18, h * 0.61 - size * 0.65 + 10, w * 0.36 * fury, 3);
    ctx.fillStyle = "#171824";
    ctx.fillRect(x - w * 0.18, h * 0.61 - size * 0.65, w * 0.36, 8);
    ctx.fillStyle = i ? "#ff7863" : "#72ffec";
    ctx.fillRect(
      x - w * 0.18,
      h * 0.61 - size * 0.65,
      (w * 0.36 * life[i]) / r.max[i],
      8,
    );
  }
  ctx.save();
  if (!reduced && m.t < 220) ctx.globalAlpha = 0.15 + (0.85 * m.t) / 220;
  if (!reduced && hit.crit && v > 0.48 && v < 0.63)
    ctx.translate(Math.sin(v * 134) * 3, Math.cos(v * 96) * 2);
  exchange(m, w, h, hit, v, size);
  ctx.restore();
  if (hit.spell) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.font = "bold " + Math.min(24, w * 0.051) + "px Noto";
    ctx.fillStyle = elements[r.paths?.[hit.i] ?? 2];
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 6;
    ctx.fillText(
      D.ultimates[r.paths?.[hit.i] ?? 2],
      w / 2,
      h * 0.61 - size * 0.78,
    );
    ctx.restore();
  }
  let text =
    life[0] +
    " HP   •   " +
    (hit.dodge
      ? "Né"
      : hit.block
        ? "Đỡ"
        : hit.heal
          ? "Hồi +" + hit.heal
          : hit.reflect
            ? "Phản " + hit.reflect
            : hit.crit
              ? "Bạo kích"
              : hit.spell
                ? "Tuyệt kỹ"
                : "Chưởng") +
    "   •   " +
    life[1] +
    " HP";
  if ($("detail").textContent !== text) $("detail").textContent = text;
}
// Local coordinates around the saddle or the centre of the companion.
function creature(c, kind, id, x, y, size, t) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  c.lineJoin = "round";
  c.lineCap = "round";
  const sin = Math.sin,
    cos = Math.cos,
    gold = "#ffda84",
    ink = "#152037",
    white = "#fff8dc";
  const draw = (d, f, e = ink, w = 1.4) => paint(c, d, f, e, w);
  function oval(x, y, a, b, f, angle = 0) {
    c.beginPath();
    c.ellipse(x, y, a, b, angle, 0, tau);
    c.fillStyle = f;
    c.fill();
  }
  function eye(x, y, s) {
    oval(x, y, s, s * 1.13, ink);
    oval(x - s * 0.22, y - s * 0.33, s * 0.34, s * 0.4, "white");
  }
  function silk(a, b, d) {
    const g = c.createLinearGradient(0, -33, 0, 39);
    g.addColorStop(0, a);
    g.addColorStop(0.55, b);
    g.addColorStop(1, d);
    return g;
  }
  if (kind === "mount") {
    const flap = sin(t * 2.7);
    if (id === 1) {
      // Flying crane, individual primary feathers lag the wing root
      mirror(c, () => {
        c.translate(8, 5);
        c.rotate(-0.14 - 0.32 * flap);
        for (let j = 0; j < 10; j++) {
          c.save();
          c.rotate(0.074 * j + 0.07 * sin(t * 2.7 - j * 0.34));
          c.scale(1 - j * 0.047, 1);
          draw(
            "M0 0Q37 -26 109 -24Q79 -1 0 10Z",
            silk("#fff", "#d1e6ff", "#425680"),
            "#52658a",
            0.8,
          );
          draw(
            "M68 -17Q85 -23 109 -24Q97 -12 68 -9L81 -15Z",
            "#273958",
            "#759bbc",
            0.6,
          );
          c.restore();
        }
        draw("M0 5Q47 -9 71 -16Q56 2 0 13", white, "#a09abd");
      });
      draw(
        "M-40 1Q-9 -8 46 7L71 24 32 19Q-26 38 -40 1",
        silk("#fff", "#fff", "#5d7cac"),
      );
      draw(
        "M-19 18C-72 26 -51 -30 -78 -17L-94 -24Q-64 -47 -54 -12Q-49 5 -26 1",
        white,
      );
      draw("M-90 -23L-119 -12 -84 -16Z", "#cd912e");
      draw("M-90 -25Q-77 -36 -69 -26Z", "#ef3341");
      eye(-82, -22, 2.3);
      draw("M-56 -2Q-44 10 -28 5L-34 21Q-48 18 -56 -2", "#b32934", gold);
      gem(c, -41, 13, 6, "#50fbec");
    } else if (id === 2) {
      mirror(c, () => {
        c.save();
        c.rotate(0.4 * flap);
        c.transform(1, 0.09 * sin(t * 3), 0, 1, 0, 0);
        draw(
          "M0 1C45 -1 80 -39 114 -36Q97 7 35 29L0 17Z",
          silk("#a8ffff", "#2d70bc", "#27225f"),
          "#9bfaff",
        );
        for (let i = 0; i < 5; i++) {
          c.save();
          c.translate(-i * 7, i * 4);
          draw("M51 2Q80 -6 104 -30Q84 -2 51 2", "#72ffed91", "#70ddff", 0.6);
          c.restore();
        }
        c.restore();
        c.save();
        c.rotate(0.18 * sin(t * 3));
        draw("M16 9Q65 49 87 15Q71 58 12 19", "#29d4e8", gold);
        c.restore();
      });
      draw(
        "M-49 7Q-38 -5 0 2Q38 -5 49 7Q22 50 0 32Q-22 50 -49 7",
        silk("#0ae3f7", "#1546a3", "#7b4ace"),
        gold,
      );
      mirror(c, () => {
        eye(26, 13, 5);
        gem(c, 15, 24, 4, "cyan");
      });
      gem(c, 0, 17, 12, "#b88bff");
    } else {
      for (let i = 34; i >= 0; i--) {
        const u = i / 34,
          xx = -69 + u * 179,
          yy = 7 + sin(u * 7 - t * 3) * u * 20;
        c.save();
        c.translate(xx, yy);
        c.scale(1 - u * 0.75, 1 - u * 0.75);
        draw("M-8 -11L10 -28 6 -11", gold);
        oval(0, 0, 13, 15, "#0d3853");
        oval(0, -1, 12, 13, i % 2 ? "#248d90" : "#22b59b");
        oval(0, 9, 9, 4, gold);
        draw("M-5 -7L4 0 -5 5", null, "#b6ffbf", 1.5);
        c.restore();
      }
      c.translate(-75, 2 + sin(t * 3) * 2);
      draw("M-9 -12L16 -40 12 -27 32 -33 4 -6", gold);
      draw(
        "M-36 3L-17 -7 -15 -19 2 -16 28 -22 14 -6 28 0 5 9 -13 17 -35 12Z",
        silk("#baffad", "#11a78c", "#142749"),
        gold,
      );
      draw("M-21 -7L-3 -5 -14 0Z", "#ffdf33");
      eye(-14, -4, 2);
      c.rotate(0.14 * sin(t * 4));
      draw("M-31 6Q-63 30 2 30Q30 30 35 42", null, gold, 1.4);
    }
  } else {
    // Distinct companion silhouettes
    const rabbit = id === 1,
      fox = id === 2,
      fur = rabbit
        ? silk("#fff", "#fff2df", "#b58985")
        : fox
          ? silk("#ffcd65", "#ff8139", "#93263a")
          : silk("#9998ff", "#51509c", "#25234d");
    if (fox)
      for (let j = 0; j < 3; j++) {
        c.save();
        c.translate(11, 18);
        c.rotate(0.3 * j + 0.23 * sin(t * 3 + j));
        draw("M0 0Q9 -40 30 -43Q61 -52 57 -67Q74 -4 0 0", fur);
        draw("M32 -30L36 -45Q55 -52 57 -67Q66 -39 43 -24L44 -36Z", white);
        c.restore();
      }
    oval(0, 15, 22, 24, fur);
    oval(0, 18, 15, 18, white);
    mirror(c, () => {
      c.save();
      c.translate(12, -17);
      c.rotate(0.25 + 0.13 * sin(t * 3));
      if (rabbit) {
        oval(0, -19, 9, 29, white);
        oval(0, -23, 4, 20, "#ffadc2");
      } else {
        draw("M-8 0L12 -24 16 7", fur);
        draw("M1 -2L10 -15 12 2", fox ? "#813338" : gold);
      }
      c.restore();
      if (id === 3) {
        c.save();
        c.translate(15, 6);
        c.rotate(0.72 * sin(t * 7));
        draw("M0 0Q27 -18 42 -9L32 -3 41 0 31 5 34 9Q20 22 0 10", fur, gold);
        c.restore();
      }
      oval(11, 34, 8, 5, white);
    });
    oval(0, -6, 29, 24, ink);
    oval(0, -6, 28, 23, fur);
    mirror(c, () => {
      oval(11, -3, 13, 13, id === 3 ? gold : white);
      if (sin(t * 2.5) > 0.975) oval(11, -4, 5, 1, ink);
      else eye(11, -4, id === 3 ? 9 : 5);
      oval(18, 4, 4, 2, "#fb9490");
    });
    draw("M-4 1L4 1 0 6Z", id === 3 ? "#ff8120" : ink);
    gem(c, 0, -20, 5, gold);
    draw("M-18 10Q0 22 18 10L14 18Q0 24 -14 18Z", "#9c2542", gold);
    gem(c, 0, 20, 7, "#26dee4");
  }
  c.restore();
}
function beastPreview(target, kind, id, animated) {
  const c = target.getContext("2d");
  let last = -100;
  function step(ms) {
    if (ms - last >= 48) {
      const t = reduced ? 0 : ms / 1000;
      last = ms;
      c.clearRect(0, 0, 320, 200);
      flare(c, 160, 103, 104, ice);
      creature(
        c,
        kind,
        id,
        160,
        100 + Math.sin(t * 2) * 6,
        kind === "pet" ? 1.38 : 1.23,
        t,
      );
    }
    if (animated && !reduced && target.isConnected && $("panel").open)
      requestAnimationFrame(step);
  }
  step(0);
}

function meditate(t, w, h) {
  const desktop = !movie && w > 900 && h > 590;
  const wide = !movie && h <= 545 && w > h,
    x = wide ? w * 0.26 : w / 2,
    y = movie
      ? h * (h < 600 ? 0.44 : 0.47)
      : wide
        ? h * 0.48
        : desktop
          ? (h - 148) * 0.52 + 10
          : Math.min(h * 0.395, (h - (h <= 710 ? 225 : 285)) / 2 + 36),
    r = desktop
      ? Math.min((h - 160) * 0.235, w * 0.177)
      : Math.min(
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
    ctx.translate(
      Math.sin(time * 0.05) * shock * 1.6,
      Math.cos(time * 0.032) * shock * 2.3,
    );
  ctx.globalCompositeOperation = "source-over";
  glow(darkInk, x, y, r * 1.7, 0.48);
  ctx.globalCompositeOperation = "lighter";
  const id = worn(p);
  const light = end ? (ok ? amber : rose) : hues[id];
  glow(light, x, y, r * 1.55, 0.68);
  ctx.save();
  ctx.translate(x, y);
  drawEmblem(ctx, id, z, size * 1.3);
  ctx.restore();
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
  const seconds = reduced ? 0 : t / 1000,
    ride = !movie && p.mount,
    bob = ride ? r * 0.032 * Math.sin(seconds * 2) : 0;
  if (ride)
    creature(ctx, "mount", p.mount, x, y + r * 0.61 + bob, r * 0.011, seconds);
  sprite(
    monk,
    n,
    3,
    x,
    y + bob - (ride ? 0.08 : 0) * r - r * 0.1 * end * (ok ? 1 : -1),
    r * 1.69,
  );
  if (!movie && p.pet)
    creature(
      ctx,
      "pet",
      p.pet,
      x - r * (1.02 + 0.065 * Math.sin(seconds)),
      y + r * (0.015 + 0.075 * Math.cos(seconds * 2)),
      r * 0.006,
      seconds,
    );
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
      ctx.strokeStyle = palettes[id][k % 2];
      ctx.lineWidth = 1 + (1 - j / 9) * 1.8;
      ctx.stroke();
    }
    const bx = Math.cos(a) * rad,
      by = Math.sin(a) * rad * 0.19;
    glow(k === 1 ? amber : light, bx, by, r * 0.18, 0.9);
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
  quality = localStorage.daoLite === "1" ? 0.75 : 1;
function frame(t) {
  requestAnimationFrame(frame);
  rimLoop(t);
  if (t - last < (quality < 0.9 ? 31 : 15)) return;
  if (!movie && $("panel").open) return;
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
function zenMode() {
  const hidden = $("scene").classList.toggle("zen");
  const label = hidden ? "Hiện giao diện" : "Ẩn giao diện";
  $("zen").title = label;
  $("zen").setAttribute("aria-label", label);
}
