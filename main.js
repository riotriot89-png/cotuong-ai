import "./style.css";
import { toggle, silence, active } from "./sound.js";
import {
  createIcons,
  Heart,
  Gift,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Play,
  X,
  Menu,
  Check,
  Trash2,
  Link,
  RotateCcw,
  Mail,
  Send,
  Copy,
  Sparkles,
  Pencil,
  Mic,
  Volume2,
  VolumeX,
  ArrowLeft,
} from "lucide";
import confetti from "canvas-confetti";
const icons = () =>
  createIcons({
    icons: {
      Heart,
      Gift,
      ArrowUpRight,
      ArrowRight,
      Plus,
      Play,
      X,
      Menu,
      Trash2,
      RotateCcw,
      Copy,
      Sparkles,
      Mic,
      Volume2,
      VolumeX,
    },
  });
const $ = (s) => document.querySelector(s),
  dialog = $("dialog");
const art = [
  "Điều ước sinh nhật",
  "Vũ trụ của chúng ta",
  "Lá thư gửi bạn",
  "Một bó dịu dàng",
];
const types = ["Sinh nhật", "Kỷ niệm", "Tình yêu", "Cảm ơn"];
const texts = [
  "Tuổi mới, chúc bạn luôn có thật nhiều lý do để mỉm cười. Mong mọi điều bạn vừa ước sẽ sớm thành hiện thực!",
  "Giữa hàng triệu vì sao, thật vui vì chúng ta đã gặp nhau. Cảm ơn bạn vì những kỷ niệm lấp lánh.",
  "Có những điều thật khó để nói thành lời. Chỉ muốn bạn biết rằng có bạn ở đây, những ngày bình thường cũng trở nên đặc biệt.",
  "Tặng bạn một bó hoa nhỏ thay lời cảm ơn. Mong ngày hôm nay của bạn dịu dàng như những cánh hoa này.",
];
const defaults = (i) => ({ i, to: "Minh Anh", from: "Hoàng", text: texts[i] });
const escape = (s) =>
  s
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const icon = (name) => '<i data-lucide="' + name + '"></i>';
const picture = (i) =>
  '<span class="cover"><span class="picture p' + i + '"></span></span>';
function get(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}
function save(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
    return true;
  } catch {
    notify("Trình duyệt chưa cho phép lưu trên máy.");
    return false;
  }
}
let likes = get("gui-likes"),
  saved = get("gui-saved"),
  gift = defaults(0),
  current = "home",
  source = "demo",
  timer,
  hide,
  animate,
  stopMic,
  revision = 0,
  filter = -1;
function notify(s) {
  $("#notice").textContent = s;
  clearTimeout(hide);
  hide = setTimeout(() => ($("#notice").textContent = ""), 2600);
}
function cards(list = [0, 1, 2, 3]) {
  return list
    .map(
      (i) =>
        `<div class="card"><button data-do="choose" data-id="${i}">${picture(i)}<strong>${art[i]}</strong><small>${types[i]}</small></button><button data-do="like" aria-label="Yêu thích ${art[i]}" aria-pressed="${likes.includes(i)}" data-id="${i}" class="circle ${likes.includes(i) ? "like" : ""}">${icon("heart")}</button></div>`,
    )
    .join("");
}
$(".shelf").innerHTML = cards();
icons();
const webgl = (() => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) return false;
    const ext = gl.getExtension("WEBGL_debug_renderer_info"),
      name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software/i.test(name);
  } catch {
    return false;
  }
})();
async function scene(el, kind = "gift") {
  const id = ++revision;
  animate = null;
  if (!webgl) return;
  try {
    const { render } = await import("./art.js");
    if (id === revision && el?.isConnected) {
      animate = render(el, kind);
      el.querySelector("canvas").onwebglcontextlost = () => {
        el.replaceChildren();
        el.classList.remove("rendered");
      };
    }
  } catch {
    el.classList.remove("rendered");
  }
}
function reset() {
  revision++;
  clearTimeout(timer);
  stopMic?.();
  stopMic = null;
  animate = null;
  $(".opening")?.classList.remove("opening");
  $("#heroGift").replaceChildren();
  $("#heroGift").classList.remove("rendered");
}
function home() {
  silence();
  reset();
  dialog.close();
  dialog.innerHTML = "";
  current = "home";
  if (location.hash)
    history.replaceState(null, "", location.pathname + location.search);
  scene($("#heroGift"));
}
function show(view, html, cls = "") {
  if (!["start", "birthday", "message"].includes(view)) silence();
  reset();
  current = view;
  dialog.className = cls;
  dialog.innerHTML =
    `<button class="circle close" aria-label="Đóng" data-do="close">${icon("x")}</button>` +
    html;
  if (["start", "birthday", "message"].includes(view) && window.AudioContext)
    dialog.insertAdjacentHTML(
      "beforeend",
      `<button class="circle sound" data-do="sound" aria-label="Nhạc hộp quà" aria-pressed="${active()}">${icon(active() ? "volume-2" : "volume-x")}</button>`,
    );
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
  icons();
}
function gallery(f = -1) {
  filter = f;
  show(
    "all",
    `<h2>Kho mẫu</h2><div class="row filters">${["Tất cả", ...types].map((s, n) => `<button class="${n - 1 === f ? "on" : ""}" data-do="filter" data-id="${n - 1}">${s}</button>`).join("")}</div><div class="grid">${cards(f < 0 ? undefined : [f])}</div>`,
    "wide",
  );
}
function mine() {
  show(
    "mine",
    `<h2>Quà của tôi</h2><p class="sub">Quà và mẫu yêu thích được lưu trên trình duyệt này.</p>${saved.map((g, n) => `<div class="row saved">${picture(g.i)}<button data-do="saved" data-id="${n}">Gửi ${escape(g.to)}<small>${art[g.i]}</small></button><button data-do="delete" data-id="${n}" aria-label="Xóa">${icon("trash-2")}</button></div>`).join("") || "<p>Chưa có món quà nào được lưu.</p>"}<button class="primary" data-do="all">${icon("plus")}Tạo quà mới</button><h3>Mẫu yêu thích</h3><div class="grid">${cards(likes) || "<small>Chọn trái tim trên mẫu quà để lưu vào đây.</small>"}</div>`,
  );
}
function guide() {
  show(
    "guide",
    `<h2>Cách tạo quà</h2><h3>01. Chọn mẫu</h3><p>Thử mở hộp quà sinh nhật hoặc chọn một tấm thiệp theo dịp.</p><h3>02. Viết lời chúc</h3><p>Điền tên người nhận, lời nhắn và ký tên. Bạn có thể xem thử trước khi lưu.</p><h3>03. Chia sẻ</h3><p>Lưu quà trên máy và sao chép liên kết hoặc mã QR. Đường dẫn xem trước Cloud chỉ mở được với tài khoản có quyền truy cập.</p><button class="primary" data-do="all">Chọn mẫu ${icon("arrow-right")}</button>`,
  );
}
function edit() {
  let { i, to, from, text } = gift;
  show(
    "edit",
    `<div class="editor"><div>${picture(i)}<h3>${art[i]}</h3><small>${i === 0 ? "Hộp quà và bánh sinh nhật 3D" : "Thiệp minh họa mở lời nhắn"}</small></div><form><h2>Tạo quà</h2><label>Người nhận<input required name="to" maxlength="35" value="${escape(to)}"></label><label>Lời chúc<textarea required name="text" maxlength="450" rows="4">${escape(text)}</textarea></label><label>Người gửi<input required name="from" maxlength="35" value="${escape(from)}"></label><div class="row"><button type="button" class="outline" data-do="preview">${icon("play")}Xem thử</button><button type="submit" class="primary">Lưu quà ${icon("arrow-right")}</button></div></form></div>`,
    "studio",
  );
  $("form").onsubmit = (e) => {
    e.preventDefault();
    if (!read()) return;
    let next = [
      gift,
      ...saved.filter((g) => JSON.stringify(g) !== JSON.stringify(gift)),
    ];
    if (save("gui-saved", next)) {
      saved = next;
      share();
    }
  };
}
function read() {
  let form = $("form");
  for (let el of form.querySelectorAll("input,textarea")) {
    el.value = el.value.trim();
  }
  if (!form.reportValidity()) return false;
  gift = { i: gift.i, ...Object.fromEntries(new FormData(form)) };
  return true;
}
function link() {
  const data = new TextEncoder().encode(JSON.stringify(gift));
  return (
    location.origin +
    location.pathname +
    "#gift=" +
    btoa(String.fromCharCode(...data))
  );
}
async function share() {
  show(
    "share",
    `<h2>Quà gửi ${escape(gift.to)}</h2><p class="sub">Đã lưu trong Quà của tôi trên trình duyệt này.</p><canvas id="qr"></canvas><input readonly aria-label="Liên kết" value="${escape(link())}"><div class="row"><button class="outline" data-do="review">Xem quà</button><button data-do="copy" class="primary">${icon("copy")}Sao chép link</button></div><p class="sub">Nội dung nằm trong liên kết. Ai có link và quyền vào trang đều có thể đọc. Bản xem trước Cloud chỉ dành cho chủ tài khoản.</p>`,
    "sharing",
  );
  const qr = $("#qr"),
    url = link();
  const { default: QR } = await import("qrcode");
  if (qr.isConnected) {
    try {
      await QR.toCanvas(qr, url, {
        width: 520,
        margin: 4,
        errorCorrectionLevel: "L",
      });
    } catch {
      qr.remove();
    }
  }
}
function back() {
  if (source === "edit") edit();
  else if (source === "share") share();
  else home();
}
function start(origin) {
  source = origin;
  show(
    "start",
    `<div class="experience"><div><small>MÓN QUÀ DÀNH CHO</small><h2>${escape(gift.to)}</h2></div><button class="unpack" data-do="unwrap"><span class="stage gift"></span></button><button class="primary" data-do="unwrap">Mở quà ${icon("gift")}</button></div>`,
    "cinema",
  );
  scene($(".unpack .stage"));
}
function openBox(el) {
  if ($(".opening")) return;
  animate?.();
  el.classList.add("opening");
  timer = setTimeout(() => (gift.i === 0 ? birthday() : message()), 650);
}
function birthday() {
  show(
    "birthday",
    `<div class="experience"><div><small>CHÚC MỪNG SINH NHẬT</small><h2>${escape(gift.to)}</h2></div><div class="stage cake"></div><div><p id="wish">Hãy ước một điều rồi thổi nến nhé!</p><div class="row"><button class="primary" data-do="blow">${icon("sparkles")}Thổi nến</button>${navigator.mediaDevices?.getUserMedia ? `<button class="outline" data-do="mic">${icon("mic")}Dùng mic</button>` : ""}</div></div></div>`,
    "cinema",
  );
  scene($(".stage.cake"), "cake");
}
async function microphone(btn) {
  if (active()) {
    silence();
    const s = $(".sound");
    s.innerHTML = icon("volume-x");
    s.setAttribute("aria-pressed", "false");
    icons();
  }
  btn.disabled = true;
  $("#wish").textContent =
    "Cho phép dùng mic để thổi nến. Âm thanh không được lưu.";
  const id = revision;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { noiseSuppression: false },
    });
    let ctx, raf;
    const stop = () => {
      stream.getTracks().forEach((t) => t.stop());
      cancelAnimationFrame(raf);
      ctx?.close();
    };
    if (id !== revision) {
      stop();
      return;
    }
    stopMic = stop;
    ctx = new AudioContext();
    let a = ctx.createAnalyser();
    a.fftSize = 512;
    ctx.createMediaStreamSource(stream).connect(a);
    let samples = new Float32Array(a.fftSize),
      count = 0;
    $("#wish").textContent = "Đang nghe… Thổi nhẹ vào mic để tắt nến.";
    function listen() {
      a.getFloatTimeDomainData(samples);
      let rms = Math.sqrt(
        samples.reduce((s, v) => s + v * v, 0) / samples.length,
      );
      count = rms > 0.08 ? count + 1 : 0;
      if (count > 5) blow();
      else raf = requestAnimationFrame(listen);
    }
    listen();
    timer = setTimeout(() => {
      stop();
      stopMic = null;
      btn.disabled = false;
      $("#wish").textContent = "Chạm Thổi nến hoặc thử lại với mic.";
    }, 12000);
  } catch {
    if (id === revision) {
      stopMic?.();
      stopMic = null;
      btn.disabled = false;
      $("#wish").textContent = "Không mở được mic. Bạn có thể chạm Thổi nến.";
    }
  }
}
function celebrate() {
  let canvas = document.createElement("canvas");
  canvas.className = "confetti";
  dialog.append(canvas);
  const fire = confetti.create(canvas, {
    resize: true,
    disableForReducedMotion: true,
  });
  fire({
    particleCount: 110,
    spread: 110,
    origin: { y: 0.65 },
    colors: ["#b51f41", "#ffe7ac", "#e88f8f", "#d8a04e", "#fffdf5"],
  })?.then(() => canvas.remove());
}
function blow() {
  if (current !== "birthday") return;
  current = "blown";
  revision++;
  stopMic?.();
  stopMic = null;
  clearTimeout(timer);
  animate?.();
  $(".stage.cake").classList.add("extinguished");
  $("#wish").parentElement.innerHTML = "<p>Điều ước đã được gửi đi!</p>";
  celebrate();
  timer = setTimeout(message, 1400);
}
function message() {
  const { to, text, from, i } = gift;
  show(
    "message",
    `<article class="letter">${picture(i)}<div><small>${art[i]}</small><h2>Gửi ${escape(to)},</h2><p>${escape(text)}</p><strong>${escape(from)}</strong><div class="row"><button data-do="replay">${icon("rotate-ccw")}Xem lại</button>${source === "received" ? "" : `<button data-do="next" class="primary">${source === "edit" ? "Chỉnh sửa" : source === "share" ? "Chia sẻ" : "Tạo quà này"}${icon("arrow-right")}</button>`}</div></div></article>`,
    "letterBox",
  );
  celebrate();
}
function route() {
  if (!location.hash.startsWith("#gift=")) {
    home();
    return;
  }
  try {
    let { i, to, from, text } = JSON.parse(
      new TextDecoder().decode(
        Uint8Array.from(atob(location.hash.slice(6)), (c) => c.charCodeAt(0)),
      ),
    );
    if (
      to?.length > 35 ||
      from?.length > 35 ||
      !Number.isInteger(i) ||
      !art[i] ||
      ![to, from, text].every(
        (x) => typeof x === "string" && x.trim() && x.length <= 450,
      )
    )
      throw Error();
    gift = { i, to, from, text };
    start("received");
  } catch {
    home();
    notify("Liên kết quà không hợp lệ.");
  }
}
function close() {
  if (["start", "birthday", "blown", "message"].includes(current)) back();
  else home();
}
dialog.addEventListener("cancel", (e) => {
  e.preventDefault();
  close();
});
dialog.addEventListener("click", (e) => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (
      e.clientX < r.left ||
      e.clientY < r.top ||
      e.clientX > r.right ||
      e.clientY > r.bottom
    )
      close();
  }
});
document.addEventListener("click", async (e) => {
  const b = e.target.closest("[data-do]");
  if (!b) return;
  const n = Number(b.dataset.id);
  switch (b.dataset.do) {
    case "home":
      home();
      window.scrollTo({ top: 0, behavior: "smooth" });
      break;
    case "menu":
      show(
        "menu",
        '<h2>Gửi</h2><div class="links"><button data-do="home">Trang chủ</button><button data-do="all">Kho mẫu</button><button data-do="mine">Quà của tôi</button><button data-do="guide">Cách tạo quà</button></div>',
      );
      break;
    case "all":
    case "create":
      gallery();
      break;
    case "filter":
      gallery(n);
      break;
    case "like":
      likes = likes.includes(n) ? likes.filter((i) => i !== n) : [...likes, n];
      save("gui-likes", likes);
      $(".shelf").innerHTML = cards();
      icons();
      if (current === "all") gallery(filter);
      if (current === "mine") mine();
      break;
    case "guide":
      guide();
      break;
    case "mine":
      mine();
      break;
    case "choose":
      gift = defaults(n);
      edit();
      break;
    case "saved":
      gift = saved[n];
      share();
      break;
    case "delete":
      if (confirm("Xóa món quà đã lưu trên thiết bị này?")) {
        saved.splice(n, 1);
        save("gui-saved", saved);
        mine();
      }
      break;
    case "copy":
      try {
        await navigator.clipboard.writeText(link());
        b.textContent = "Đã sao chép";
      } catch {
        $(".sharing input").select();
        b.textContent = "Hãy sao chép link";
      }
      break;
    case "preview":
      if (read()) start("edit");
      break;
    case "review":
      start("share");
      break;
    case "demo":
      gift = defaults(0);
      start("demo");
      break;
    case "open":
      gift = defaults(0);
      source = "demo";
      openBox(b);
      break;
    case "unwrap":
      openBox($(".unpack"));
      break;
    case "replay":
      start(source);
      break;
    case "blow":
      blow();
      break;
    case "mic":
      microphone(b);
      break;
    case "next":
      if (source === "share") share();
      else edit();
      break;
    case "sound":
      toggle();
      b.setAttribute("aria-pressed", active());
      b.innerHTML = icon(active() ? "volume-2" : "volume-x");
      icons();
      break;
    case "close":
      close();
      break;
  }
});
window.onhashchange = route;
route();
