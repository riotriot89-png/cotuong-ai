const $ = (id) => document.getElementById(id),
  num = (n) => n.toLocaleString("vi-VN"),
  D = Dao;
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (k) => "&#" + k.charCodeAt(0) + ";");
const menu = [
  ["Nhân vật", "profile(p)", "M4 21Q4 14 12 14T20 21 M12 3a4 4 0 1 0 .01 0"],
  [
    "Động phủ",
    "shop()",
    "M2 10L12 3L22 10H2M5 10V20H19V10M10 20V14H14V20M2 20H22",
  ],
  [
    "Điểm danh",
    "send('daily')",
    "M3 6H21V21H3ZM7 3V8M17 3V8M3 10H21M8 15L11 18L16 13",
  ],
  ["Xếp hạng", "board()", "M2 20V10H8V20ZM8 20V4H16V20ZM16 20V13H22V20Z"],
  [
    "PK",
    "arena()",
    "M3 3L8 4L20 19L19 20L4 8ZM21 3L16 4L4 19L5 20L20 8ZM3 14L10 21M14 21L21 14",
  ],
  ["Chiến tích", "historyView()", "M4 4H20V19H4ZM8 8H16M8 12H16M8 16H13"],
];
menu.forEach(
  ([name, click, d], i) =>
    ($(i < 3 ? "left" : "right").innerHTML +=
      '<button onclick="' +
      click +
      '"><svg viewBox="0 0 24 24"><path d="' +
      d +
      '"/></svg>' +
      name +
      "</button>"),
);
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
  let s = D.info(p),
    rank = all.filter((q) => D.info(q).power > s.power).length + 1;
  $("account").textContent = online
    ? p.name + " · #" + rank
    : "Khách · Đăng nhập";
  $("rank").textContent = D.paths[p.path] + "  ·  " + D.realms[p.lv];
  $("wallet").textContent = "♦ " + num(p.g) + " linh thạch";
  $("power").innerHTML = "Lực chiến <b>" + num(s.power) + "</b>";
  $("realm").textContent = "Tu vi   " + num(p.xp) + " / " + num(s.need);
  $("fill").style.width = Math.min(100, (p.xp / s.need) * 100) + "%";
  $("income").textContent =
    "+" +
    num(s.rate * 60) +
    " linh thạch/phút   •   +" +
    num(s.qi * 60) +
    " tu vi/phút";
  $("trial").textContent =
    p.lv === 11 ? "Đã phi thăng" : p.xp >= s.need ? "✦ Độ kiếp ✦" : "Độ kiếp";
  tick();
}
function tick() {
  let b = D.bank(p, now());
  $("claim").innerHTML =
    "Thu hoạch<br><strong>+" +
    num(b.g) +
    " ♦</strong> · " +
    num(b.xp) +
    " tu vi";
}
async function send(a, val, extra = {}) {
  if (pending || movie) return;
  pending = true;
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
        $("panel").close();
        render();
        if (a !== "state" && a !== "logout") accountView();
        return;
      }
      let data = await res.json();
      if (!res.ok) throw Error(data.error);
      p = data.p;
      all = data.all;
      online = true;
      offset = data.now - Date.now();
      result = data.result;
    } else {
      result = D.act(p, a, val, now(), []);
      localStorage.daoGuest = JSON.stringify(p);
    }
    render();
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
  }
}
function accountView() {
  if (online)
    return panelView(
      "Tài khoản",
      row("Đạo danh", esc(p.name)) +
        row("Máy chủ", "Vân Hải") +
        btn("Đăng xuất", "send('logout')"),
    );
  panelView(
    "Vân Hải • Online",
    `<form onsubmit="event.preventDefault();auth(event.submitter.value)"><label>Đạo danh<input required id="username" maxlength="18" minlength="2" autocomplete="username"></label><label>Mật khẩu<input required id="pass" type="password" minlength="8" maxlength="100" autocomplete="current-password"></label><label>Hệ khi tạo nhân vật<select id="path"><option>Kiếm Tu · Bạo kích</option><option>Thể Tu · Sinh lực</option><option>Pháp Tu · Xuyên giáp</option></select></label><button value="login">Đăng nhập</button> <button value="register" class="gold">Tạo tài khoản</button></form><p><small>Nhân vật online khởi đầu riêng. Bản khách lưu trên máy, không tham gia xếp hạng. Hãy dùng mật khẩu riêng cho game.</small></p>`,
  );
}
function auth(a) {
  send(a, null, {
    name: $("username").value.trim().normalize("NFC"),
    password: $("pass").value,
    path: $("path").selectedIndex,
  });
}
function profile(q) {
  let s = D.info(q);
  panelView(
    q.name,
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
                "+6% vượt kiếp",
              ][i] +
              "</small>",
            p.gear[i] < 30
              ? btn("↑ " + num(s.cost[i]) + " ♦", "send('buy'," + i + ")")
              : "Tối đa",
          ),
        )
        .join("") +
      "<small>Nâng trận tự thu hoạch. Thu nhập tích lũy cả khi đóng game, tối đa 24 giờ.</small>",
  );
}
function prepare() {
  let s = D.info(p);
  if (p.lv === 11) return say("Đã đạt Chân Tiên");
  panelView(
    "Thiên kiếp",
    row(D.realms[p.lv] + " →", D.realms[p.lv + 1]) +
      row("Tu vi", num(p.xp) + " / " + num(s.need)) +
      row("Thành công", s.chance + "%") +
      "<p><small>Ba đợt sét tự động. Thất bại mất 10% tu vi yêu cầu, tăng 10% cơ hội lần sau. Nâng Hộ lôi phù để tăng tỷ lệ.</small></p>" +
      (p.xp < s.need
        ? btn("Thu hoạch", "send('claim')")
        : btn("Độ kiếp", "send('trial',false)", true) +
          " " +
          btn(
            "Dùng đan • " +
              num(s.need * 2) +
              " ♦ (" +
              Math.min(100, s.chance + 20) +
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
    duration: r ? Math.max(14500, r.turns.length * 600) : 8200,
  };
  $("scene").classList.add("watch");
  $("film").hidden = false;
  $("speed").textContent = "×1";
  $("titleFilm").textContent = r ? p.name + "   ×   " + r.name : "Thiên kiếp";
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
let seal, key;
function sigil(r, color) {
  if (key === r + color) return;
  key = r + color;
  seal = document.createElement("canvas");
  seal.width = seal.height = Math.ceil(r * 2.6);
  let c = seal.getContext("2d");
  c.translate(seal.width / 2, seal.height / 2);
  c.shadowColor = color;
  c.shadowBlur = 8;
  for (let n of [1, 0.97, 0.82, 0.76]) ring(c, n * r, color, 1.4);
  c.strokeStyle = color;
  c.beginPath();
  for (let i = 0; i < 96; i++) {
    c.rotate(tau / 96);
    c.moveTo(0, -r * 0.96);
    c.lineTo(0, -r * (i % 4 ? 0.93 : 0.85));
    if (!(i % 12)) c.rect(-0.54 * r, -0.54 * r, 1.08 * r, 1.08 * r);
  }
  c.stroke();
  c.fillStyle = color;
  c.font = Math.round(r * 0.09) + "px serif";
  c.textAlign = "center";
  for (let char of "乾坤震巽坎離艮兌") {
    c.fillText(char, 0, -r * 0.845);
    c.rotate(tau / 8);
  }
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
      ctx.font = "bold 26px Georgia";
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
  const x = w / 2,
    y = h * (w < 761 && h > 600 ? 0.48 : 0.49),
    r = Math.min(h * 0.224, w * 0.31),
    color = ["#83ffec", "#93ffac", "#ffdb7e", "#d69bff", "#92cfff", "#ffa789"][
      p.lv % 6
    ];
  sigil(r, color);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(t * 0.00013);
  ctx.globalAlpha = 0.78;
  ctx.drawImage(seal, -seal.width / 2, -seal.height / 2);
  ctx.restore();
  ctx.save();
  ctx.translate(x, y + r * 0.8);
  ctx.scale(1, 0.18);
  ctx.rotate(-t * 0.00032);
  ctx.drawImage(seal, -seal.width / 2, -seal.height / 2);
  ctx.restore();
  let cycle = movie ? movie.t : t,
    n = [0, 1, 2, 1, 0, 1, 2, 3, 4, 5, 6, 7, 8, 7, 6, 5, 4, 3, 2, 1][
      Math.floor(cycle / 185) % 20
    ];
  sprite(monk, n, 3, x, y, r * 1.69);
  ctx.save();
  ctx.translate(x, y);
  ctx.globalCompositeOperation = "lighter";
  for (let j = 0; j < 84; j++) {
    let k = 1 - ((j * 0.618 + t * 0.00028) % 1),
      a = t * 0.0006 + j * 2.4 + k * 3;
    ctx.fillStyle = j % 3 ? color : "#ffd893";
    ctx.globalAlpha = 0.75 * (1 - k);
    ctx.fillRect(
      Math.cos(a) * r * k * 2,
      Math.sin(a) * r * k * 1.5 + r * 0.13,
      2.4,
      2.4,
    );
  }
  ctx.globalAlpha = 0.8;
  for (let j = 0; j < 3; j++) {
    let u = t * 0.0013 + (j * tau) / 3;
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.ellipse(0, r * 0.5, r * 1.35, r * 0.29, 0.13, u, u + 1.1);
    ctx.stroke();
  }
  if (movie) {
    let phase = movie.t % 2600,
      round = Math.min(3, 1 + Math.floor(movie.t / 2600)),
      label = "Đạo thiên lôi " + round + " / 3";
    if ($("detail").textContent !== label) $("detail").textContent = label;
    if (phase > 1450 && phase < 2220) {
      ring(ctx, r * 1.1, "#d2beff", 4);
      for (let j = -2; j <= 2; j++) {
        ctx.beginPath();
        ctx.moveTo(j * r, -y);
        for (let k = 1; k <= 22; k++)
          ctx.lineTo(
            j * r * (1 - k / 22) + r * 0.2 * (Math.random() - 0.5),
            -y + ((y - r) * k) / 22,
          );
        ctx.lineWidth = 8;
        ctx.strokeStyle = "#803fb5";
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#fff";
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
let last = 0;
function frame(t) {
  requestAnimationFrame(frame);
  if (t - last < 1000 / 50) return;
  last = t;
  let a = $("art"),
    w = a.clientWidth,
    h = a.clientHeight;
  if (!w || !h) return;
  if (a.width !== w || a.height !== h) {
    a.width = w;
    a.height = h;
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
