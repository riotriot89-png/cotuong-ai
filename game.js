const names = ["Vạn Kiếm", "Lôi Kiếp", "Phá Thiên"],
  icons = ["劍", "雷", "天"],
  colors = ["#08b4ad", "#9051ee", "#ed771c"],
  cd = [4, 7, 12],
  buttons = names.map((n, i) => {
    let el = document.createElement("button");
    el.innerHTML = '<i style="--c:' + colors[i] + '">' + icons[i] + "</i>" + n;
    el.onclick = () => hit(i);
    document.querySelector("section").append(el);
    return el;
  });
let s = JSON.parse(localStorage.nguyet2 || "null") || {
    xp: 0,
    lv: 1,
    g: 120,
    k: 0,
    q: 0,
    start: Date.now(),
    auto: true,
    life: 1200,
  },
  ready = [0, 0, 0],
  effects = [],
  timer;
const max = () => 1200 + 100 * s.k,
  price = () => s.lv * 60,
  loot = () =>
    Math.floor(Math.min(28800, (Date.now() - s.start) / 1000)) * (s.lv + 1),
  goal = () => 3 * (s.q + 1);
function msg(t) {
  toast.textContent = t;
  clearTimeout(timer);
  timer = setTimeout(() => (toast.textContent = ""), 1800);
}
function render() {
  localStorage.nguyet2 = JSON.stringify(s);
  level.textContent = realm(s.lv);
  qi.textContent = "Tu vi  " + Math.min(price(), s.xp) + " / " + price();
  gold.textContent = "♦ " + s.g.toLocaleString("vi") + " Linh thạch";
  auto.textContent = s.auto ? "◉ Tự đánh" : "○ Thủ công";
  stage.textContent = "NGUYỆT VỰC  ·  ẢI " + (s.k + 1);
  hp.max = max();
  hp.value = s.life;
  health.textContent = s.life + " / " + max();
  task.textContent =
    s.k >= goal() ? "Nhận thưởng ✦" : "Diệt Huyết Ma  " + (s.k % 3) + "/3  ›";
  bank.textContent = "+" + loot() + " ♦";
  cost.textContent =
    s.xp >= price() ? "Sẵn sàng độ kiếp" : "Cần " + (price() - s.xp) + " tu vi";
}
function show(t, f, ok) {
  panel.innerHTML =
    t +
    '<br><button id=claim>Nhận thưởng</button> <button onclick="panel.close()">Đóng</button>';
  claim.disabled = !ok;
  claim.onclick = () => {
    panel.close();
    f();
    render();
  };
  panel.showModal();
}
function quests() {
  show(
    "<h2>Trừ ma</h2>Đánh bại Huyết Ma " +
      Math.min(3, s.k - s.q * 3) +
      "/3<br>Thưởng 200 linh thạch và 20 tu vi",
    () => {
      s.q++;
      s.xp += 20;
      s.g += 200;
      msg("+200 linh thạch");
    },
    s.k >= goal(),
  );
}
function reward() {
  let v = loot(),
    xp = Math.floor(v / (s.lv + 1));
  show(
    "<h2>Tu luyện treo máy</h2>" +
      (s.lv + 1) +
      " linh thạch/giây · Tối đa 8 giờ<br>Đã tích lũy " +
      v +
      " linh thạch và " +
      xp +
      " tu vi",
    () => {
      s.xp += xp;
      s.g += v;
      s.start = Date.now();
      msg("+" + v + " linh thạch");
    },
    v > 0,
  );
}
function hit(i) {
  if (storm) return;
  let t = performance.now();
  if (t < ready[i]) return;
  ready[i] = t + cd[i] * 1000;
  let d = [1, 2, 4][i] * (85 + s.lv * 25);
  effects.push([i, t, d]);
  swing = t;
  style = i;
  s.life -= d;
  if (s.life <= 0) {
    s.k++;
    s.xp += 15;
    s.life = max();
    s.g += 60;
    msg("Vượt ải " + s.k + "   ✦   +60 linh thạch");
  }
  render();
}
const realms = [
  "Luyện Khí",
  "Trúc Cơ",
  "Kết Đan",
  "Nguyên Anh",
  "Hóa Thần",
  "Anh Biến",
  "Vấn Đỉnh",
  "Toái Niết",
  "Thiên Nhân",
];
const realm = (l) => realms[l - 1] || "Chân Tiên • Tầng " + (l - realms.length);
let storm = null,
  swing = -5000,
  style = 0;
const sprites = ["hero", "demon"].map((n) => {
  let a = new Image();
  a.src = n + ".webp";
  return a;
});
function upgrade() {
  if (s.xp < price()) {
    msg("Cần thêm " + (price() - s.xp) + " tu vi • Nhận thưởng Treo máy");
    return;
  }
  panel.innerHTML =
    "<h2>Thiên kiếp • " +
    realm(s.lv + 1) +
    '</h2>Chặn ít nhất 2 trong 3 đạo thiên lôi.<br>Nhấn Hộ thể khi nút sáng xanh.<br>Thất bại vẫn giữ tu vi.<br><button onclick="begin(false)">Tự canh</button> <button onclick="begin(true)" ' +
    (s.g < 150 ? "disabled" : "") +
    '>Tự hộ thể · 150 ♦</button><br><button onclick="panel.close()">Để sau</button>';
  panel.showModal();
}
function begin(bot) {
  if (storm || s.xp < price() || (bot && s.g < 150)) return;
  if (bot) s.g -= 150;
  panel.close();
  storm = { time: performance.now(), bot, count: 0, won: 0, armed: false };
  trial.hidden = false;
  document.querySelector("main").classList.add("storm");
  effects = [];
  render();
}
function guard() {
  if (!storm || storm.bot) return;
  let dt = performance.now() - storm.time;
  if (dt >= 1200 && dt < 2300) storm.armed = true;
}
function judgment(t, x, y, r) {
  let a = storm,
    dt = t - a.time;
  if (a.bot && dt >= 1200) a.armed = true;
  wave.textContent =
    "THIÊN KIẾP   " + (a.count + 1) + " / 3    •    Đã chặn " + a.won;
  sign.textContent =
    dt < 1200
      ? "Lôi vân tụ đỉnh…"
      : dt < 2300
        ? "Thiên lôi sắp giáng!"
        : a.armed
          ? "Đã hóa giải!"
          : "Trúng lôi kiếp!";
  shield.className = dt >= 1200 && dt < 2300 ? "now" : "";
  shield.textContent = a.armed
    ? "✦ Kết giới đã dựng"
    : dt < 1200
      ? "Chờ tụ lực"
      : dt < 2300
        ? "HỘ THỂ NGAY"
        : "Lôi giáng";
  f.save();
  f.translate(x, y);
  f.shadowBlur = 22;
  f.shadowColor = "#987aff";
  if (a.armed) {
    ring(f, r * 1.2, "#7affff", 5);
    ring(f, r * 1.27, "#eeeaff", 1);
  }
  if (dt > 1200)
    for (let k = -2; k <= 2; k++) {
      let path = Array.from({ length: 24 }, (_, n) => [
        (Math.random() - 0.5) * r * 0.35 + k * (24 - n) * r * 0.017,
        -y + (n / 23) * (y - (dt < 2300 ? 1.4 * r : a.armed ? r : 0)),
      ]);
      line(f, path, "#7540fd", dt < 2300 ? 2 : 11);
      line(f, path, "white", dt < 2300 ? 1 : 3);
    }
  f.restore();
  if (dt >= 3000) {
    a.won += Number(a.armed);
    a.armed = false;
    a.time = t;
    if (++a.count === 3) {
      if (a.won >= 2) {
        s.g += loot();
        s.start = Date.now();
        s.xp = Math.max(0, s.xp - price());
        s.lv++;
        msg("Độ kiếp thành công • " + realm(s.lv));
        effects.push([3, t, 0]);
      } else msg("Độ kiếp thất bại • Có thể thử lại");
      storm = null;
      trial.hidden = true;
      document.querySelector("main").classList.remove("storm");
      render();
    }
  }
}
function actors(t, x, z, y, r, W, H) {
  let phase = t - swing,
    combo = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
    idle = [0, 1, 2, 3, 2, 1][Math.floor(t / 155) % 6];
  function pose(im, n, X, size, opacity = 1) {
    let sheet = sprites[im];
    if (!sheet.naturalWidth) return;
    let b = sheet.naturalWidth / 4;
    f.save();
    f.globalAlpha = opacity;
    f.imageSmoothingQuality = "low";
    f.drawImage(
      sheet,
      Math.round((n % 4) * b),
      Math.round(Math.floor(n / 4) * b),
      Math.floor(b),
      Math.floor(b),
      X - size / 2,
      y + r - size * 0.95,
      size,
      size,
    );
    f.restore();
  }
  let attack = phase < 900 && !storm,
    step = attack ? combo[Math.floor(phase / 75)] : idle;
  let dash = attack
    ? Math.max(0, Math.sin(((phase - 140) / 760) * Math.PI)) *
      (z - x) *
      (style === 2 ? 0.63 : 0.19)
    : 0;
  let size = r * 2.25;
  for (let p of storm ? [x] : [x, z]) {
    f.save();
    f.translate(p, y + r);
    paint(f, p === x ? "floor1" : "floor2", r, (f) => {
      f.scale(1, 0.16);

      f.shadowBlur = 20;
      f.shadowColor = p === x ? "cyan" : "red";
      for (let k = 0; k < 3; k++)
        ring(f, r * (1 + k * 0.12), p === x ? "#66fff3" : "#ff8766", 3);
    });
    f.restore();
  }
  if (!storm) {
    let b = t % 4300;
    let dn =
      phase > 370 && phase < 610
        ? 12 + Math.floor((phase - 370) / 60)
        : b < 960
          ? combo[Math.floor(b / 80)]
          : idle;
    pose(
      1,
      dn,
      z - Math.sin(Math.min(1, b / 960) * Math.PI) * r * 0.5,
      r * 2.34,
    );
    if (b > 390 && b < 850) {
      f.save();
      f.translate(z, y);
      f.shadowBlur = 24;
      f.shadowColor = "red";
      let q = (b - 390) / 460;
      for (let i = -1; i <= 1; i++) {
        f.beginPath();
        f.arc(-r * 0.5, i * r * 0.17, r * q * 1.7, 2, 4.2);
        f.lineWidth = 6 * (1 - q);
        f.strokeStyle = "#ff7955";
        f.stroke();
      }
      f.restore();
    }
  }
  if (dash > 0)
    for (let k = 3; k > 0; k--)
      pose(0, step, x + dash * (1 - k * 0.22), size, 0.22 / k);
  pose(0, storm && storm.armed ? 7 : step, x + dash, size);
  if (attack && phase > 250 && phase < 800) {
    let u = (phase - 250) / 550;
    f.save();
    f.translate(x + dash, y);
    f.rotate(u * 3.4 - 1.8);
    f.globalAlpha = 1 - u;
    paint(f, colors[style], r, (f) => {
      f.shadowColor = colors[style];
      f.shadowBlur = 18;
      for (let k = 0; k < 14; k++) {
        f.beginPath();
        f.arc(0, 0, r * (1.22 - k * 0.018), -2 + k * 0.11, 1.4);
        f.globalAlpha = 1 - k / 15;
        f.strokeStyle = k ? "#65fff1" : "white";
        f.lineWidth = 4;
        f.stroke();
      }
    });
    f.restore();
  }
  if (storm) judgment(t, x, y, r);
}
render();
setInterval(() => {
  bank.textContent = "+" + loot() + " ♦";
  if (s.auto && !storm) {
    let i = ready.findIndex((x) => x <= performance.now());
    if (i >= 0) hit(i);
  }
}, 1100);
let c = halo.getContext("2d"),
  f = fx.getContext("2d"),
  tau = 2 * Math.PI;
function line(ctx, pts, col, w) {
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.beginPath();
  for (let p of pts) ctx.lineTo(...p);
  ctx.stroke();
}
function ring(ctx, r, col, w = 1) {
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, tau);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.stroke();
}
// Cache glow passes at the current viewport scale. Only transforms change each tick.
const layers = new Map();
function paint(ctx, key, r, draw) {
  const size = Math.ceil(r * 1.35 + 42);
  let item = layers.get(key);
  if (!item || item.r !== r) {
    const tile = document.createElement("canvas");
    tile.width = tile.height = size * 2;
    const brush = tile.getContext("2d");
    brush.translate(size, size);
    draw(brush);
    item = { tile, r };
    layers.set(key, item);
  }
  ctx.drawImage(item.tile, -size, -size);
}
function frame(t) {
  let W = innerWidth,
    H = innerHeight;
  for (let a of [halo, fx]) {
    if (a.width != W || a.height != H) {
      a.width = W;
      a.height = H;
    }
    a.getContext("2d").clearRect(0, 0, W, H);
  }
  let m = W <= 760,
    x = W * (m ? 0.22 : 0.28),
    z = W * (m ? 0.76 : 0.72),
    r = Math.min(H * 0.205, W * 0.17),
    y = H * (m ? 0.61 : 0.7) - r;
  if (storm) {
    x = W / 2;
    y = H * 0.47;
  }
  for (let j of storm ? [0] : [0, 1]) {
    let col = j ? "#ff3838" : "#47fff3";
    c.save();
    c.translate(j ? z : x, y);
    c.rotate((t / 6500) * (j ? -1 : 1));
    paint(c, col, r, (c) => {
      c.shadowColor = col;
      c.shadowBlur = 10;
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = 0.68;
      for (let a of [1, 1.04, 0.86]) ring(c, r * a, col, 1.5);
      for (let k = 0; k < 48; k++) {
        c.rotate(tau / 48);
        line(
          c,
          [
            [0, -r],
            [0, -r * (k % 6 ? 0.95 : 0.8)],
          ],
          col,
          2,
        );
        if (k % 6 == 0)
          line(
            c,
            [
              [0, -r * 0.9],
              [r * 0.9, 0],
              [0, r * 0.9],
              [-r * 0.9, 0],
              [0, -r * 0.9],
            ],
            col,
            0.6,
          );
      }
    });
    c.restore();
  }
  actors(t, x, z, y, r, W, H);
  for (let k = 0; k < 115; k++) {
    f.fillStyle = k % 2 ? "#fff5bc" : "#87fffa";
    f.globalAlpha = 0.5 + 0.5 * Math.sin(t / 460 + k);
    f.fillRect(
      (k * 137.74 + t * 0.009) % W,
      H - ((k * 73 + t * 0.04) % H),
      2,
      2,
    );
  }
  f.globalAlpha = 1;
  buttons.forEach((b, i) => {
    let n = Math.ceil((ready[i] - t) / 1000);
    if (b.disabled !== n > 0) b.disabled = n > 0;
    const label = n > 0 ? String(n) : icons[i];
    if (b.firstChild.textContent !== label) b.firstChild.textContent = label;
  });
  effects = effects.filter(([i, a, d]) => {
    let u = (t - a - 260) / 950;
    if (u < 0) return true;
    if (u >= 1) return false;
    f.save();
    f.globalAlpha = Math.min(1, 2 - 2 * u);
    let col = colors[i] || "#ffda71";
    f.shadowColor = col;
    f.shadowBlur = 6;
    f.translate(i == 3 ? x : z, y);
    if (i == 0)
      for (let k = -3; k <= 3; k++) {
        let h = (x - z) * Math.max(0, 1 - u * 3 + Math.abs(k) * 0.05);
        line(
          f,
          [
            [h - r, k * r * 0.36],
            [h, 0],
          ],
          "#aaffff",
          4,
        );
      }
    if (i == 1)
      for (let k = -2; k <= 2; k++)
        line(
          f,
          Array.from({ length: 15 }, (_, n) => [
            n ? (k * n * 0.04 + Math.random() * 0.3 - 0.15) * r : 0,
            (-n * y) / 13,
          ]),
          "#eeeaff",
          3,
        );
    if (i == 2) {
      f.rotate(-0.65);
      line(
        f,
        [
          [-W, 0],
          [W, 0],
        ],
        "#ffb245",
        32 * (1 - u),
      );
      line(
        f,
        [
          [-W, 0],
          [W, 0],
        ],
        "white",
        7,
      );
    }
    ring(f, r * u * 1.6, col, 6 * (1 - u));
    f.beginPath();
    for (let k = 0; k < 40; k++) {
      const l = u * r * (1 + (k % 4) * 0.3),
        dx = Math.sin(k * 2.4),
        dy = Math.cos(k * 2.4);
      f.moveTo(-dx * l, dy * l);
      f.lineTo(-dx * (l + 12), dy * (l + 12));
    }
    f.strokeStyle = "#fff9bd";
    f.lineWidth = 2;
    f.shadowBlur = 0;
    f.stroke();
    f.restore();
    if (d && !storm) {
      f.save();
      f.globalAlpha = 1 - u * u;
      f.textAlign = "center";
      f.font = "bold " + (m ? 26 : 42) + "px Georgia";
      f.shadowBlur = 6;
      f.shadowColor = "black";
      f.fillStyle = "#ffdf87";
      f.fillText("−" + d, z, y - u * r);
      f.restore();
    }
    return true;
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
