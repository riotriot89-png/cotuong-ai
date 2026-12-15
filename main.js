import * as T from "./three.module.min.js";
import { setupPairing } from "./phone.js";
import { swordCloud } from "./swords.js";
import { setupHands } from "./camera.js";
const $ = (id) => document.getElementById(id),
  view = $("sky");
const state = {
  throttle: 0.5,
  turn: 0,
  lift: 0,
  targetX: 0,
  targetY: 0,
  dual: [
    { x: -0.52, y: 0.15 },
    { x: 0.52, y: -0.15 },
  ],
  pilot: false,
  tracking: false,
};
let timer;
function announce(s) {
  $("notice").textContent = s;
  $("notice").style.opacity = 1;
  clearTimeout(timer);
  timer = setTimeout(() => ($("notice").style.opacity = 0), 2350);
}
const names = [
  "Triệu Kiếm",
  "Kiếm Trận",
  "Thiên Môn",
  "Ngự Kiếm",
  "Quy Nhất",
  "Tam Tài",
  "Song Long",
  "Kết Giới",
  "Kiếm Vũ",
  "Song Chỉ",
];
const seals = [
  "Trỏ và giữa duỗi thẳng",
  "Xòe bàn tay",
  "Hai tay kề nhau, duỗi trỏ và giữa",
  "Chỉ bằng ngón trỏ",
  "Nắm bàn tay",
  "Duỗi ngón trỏ, giữa và áp út",
  "Duỗi ngón trỏ và ngón út",
  "Chạm cái vào trỏ, xòe ba ngón còn lại",
  "Giơ ngón cái lên, khép các ngón khác",
  "Giơ hai ngón trỏ và di chuyển riêng từng tay",
];
// One etched emblem for each formation.
const paths = [
  "M20 2l2 5-2 21-2-21zM6 11l5 2 6 15-10-12zm28 0-5 2-6 15 10-12zM12 27l8 5 8-5m-8 5v5M14 9Q2 19 11 29M26 9q12 10 3 20",
  "M20 2l5 12 13 6-13 6-5 12-5-12-13-6 13-6zM8 8l12 5 12-5-5 12 5 12-12-5-12 5 5-12zM20 16l4 4-4 4-4-4z",
  "M20 2l3 7-3 21-3-21zM10 23l10 5 10-5M20 29v7M16 33h8M7 30Q1 13 14 9M33 30Q39 13 26 9M9 17l4 2m18-2-4 2",
  "M20 2l5 14-5 12-5-12zM20 4v24m-13-6 13 6 13-6M20 28v10M15 33h10M3 10l9 7-2 5zM37 10l-9 7 2 5z",
  "M2 15Q20 3 38 15L20 4zM5 18h30M9 19v13m4-13v13m14-13v13m4-13v13M6 32h28M3 36h34M20 20l2 5-2 4-2-4z",
  "M20 3 3 33h34L20 3Zm0 8-7 16h14L20 11Zm0 0v17m-8 0 16-9M28 28l-16-9",
  "M5 19C6 4 35 0 30 17Q25 25 20 18C17 12 12 17 14 22Q17 28 25 28M35 21C34 36 5 40 10 23Q15 15 20 22C23 28 28 23 26 18Q23 12 15 12",
  "M4 20a16 16 0 1 0 32 0a16 16 0 1 0-32 0M20 4Q4 20 20 36Q36 20 20 4M4 20Q20 5 36 20Q20 35 4 20M20 10v20",
  "M10 3v26l-4-7m4 7 4-7M20 9v28l-4-8m4 8 4-8M30 3v26l-4-7m4 7 4-7M5 13l5 3 5-3m10 0 5 3 5-3",
  "M4 19C4 4 15 10 20 20S36 36 36 21C36 4 25 10 20 20S4 36 4 19ZM10 19l2-3 2 3-2 3-2-3ZM26 19l2-3 2 3-2 3-2-3Z",
];
const order = [0, 1, 3, 4, 2, 5, 6, 7, 8, 9];
const expiry = formationTimer();
const dual = state.dual.map((p) => ({ ...p }));
let page = 0;
function selectPage(n) {
  page = n;
  $("arts").dataset.page = String(page);
  $("bank").querySelector("span").textContent = page ? "2/2" : "1/2";
  $("bank").title = page ? "Xem thế tay 1–5" : "Xem thêm năm thế tay";
  $("bank").setAttribute("aria-label", $("bank").title);
}
$("bank").onclick = () => selectPage(1 - page);
selectPage(0);
for (const [k, i] of order.entries()) {
  const b = document.createElement("button");
  b.innerHTML =
    '<span class="sigil"><svg viewBox="0 0 40 40"><path d="' +
    paths[k] +
    '"/></svg></span>' +
    names[i];
  b.title = ((k + 1) % 10) + " · " + seals[i];
  b.dataset.page = String(Math.floor(k / 5));
  b.dataset.id = i;
  b.onclick = () => cast(mode === i ? -1 : i);
  $("arts").insertBefore(b, $("bank"));
  $("seallist").insertAdjacentHTML(
    "beforeend",
    "<div><b><kbd>" +
      ((k + 1) % 10) +
      "</kbd>" +
      names[i] +
      "</b><span>" +
      seals[i] +
      "</span></div>",
  );
}
let audio, wind;
function tone(f, duration, at = 0) {
  if (!audio || audio.state !== "running") return;
  const o = audio.createOscillator(),
    gain = audio.createGain(),
    now = audio.currentTime + at;
  o.frequency.value = f;
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.058, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  o.connect(gain).connect(audio.destination);
  o.start(now);
  o.stop(now + duration);
}
$("sound").onclick = async () => {
  if (!audio) {
    audio = new AudioContext();
    const buf = audio.createBuffer(1, audio.sampleRate * 3, audio.sampleRate),
      data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() - 0.5;
    const source = audio.createBufferSource();
    source.buffer = buf;
    source.loop = true;
    const filter = audio.createBiquadFilter();
    filter.frequency.value = 370;
    filter.Q.value = 0.5;
    wind = audio.createGain();
    wind.gain.value = 0.18;
    source.connect(filter).connect(wind).connect(audio.destination);
    source.start();
  } else if (audio.state === "running") await audio.suspend();
  else await audio.resume();
  const on = audio.state === "running";
  $("sound").setAttribute("aria-pressed", on);
  $("wave").setAttribute(
    "d",
    on ? "M15 9q3 3 0 6M18 6q6 6 0 12" : "m16 10 5 5m0-5-5 5",
  );
  if (on) tone(523, 1.4);
};
$("help").onclick = () => $("guide").showModal();
$("closeGuide").onclick = () => $("guide").close();
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    announce("Trình duyệt chưa hỗ trợ toàn màn hình");
  }
};
if (!document.fullscreenEnabled) $("full").style.display = "none";
let mode = -1,
  paused = false,
  rate = 1,
  tx = 0,
  ty = 0,
  tilt = 0,
  pitch = 0;
const hands = setupHands({ state, cast, hold: expiry.hold, announce, names });
setupPairing({ hands, announce });
function hideUI() {
  $("reveal").hidden = !document.body.classList.toggle("quiet");
}
$("hide").onclick = $("reveal").onclick = hideUI;
$("pause").onclick = () => {
  paused = !paused;
  if (wind) wind.gain.value = paused ? 0 : 0.16;
  $("pause").setAttribute("aria-pressed", String(paused));
  $("pause").title = paused ? "Tiếp tục (Space)" : "Tạm dừng (Space)";
  $("pause").setAttribute("aria-label", $("pause").title);
  $("playicon").setAttribute("d", paused ? "M10 7l7 5-7 5Z" : "M10 8v8m4-8v8");
};
$("rate").onclick = () => {
  rate = rate === 1 ? 1.5 : rate === 1.5 ? 2 : rate === 2 ? 0.5 : 1;
  $("rate").textContent = String(rate).replace(".", ",") + "×";
};
const views = [
  { label: "Gần", z: 15 },
  { label: "Xa", z: 25 },
  { label: "Toàn cảnh", z: 30 },
];
let lens = 1;
try {
  const saved = localStorage.getItem("vanKiemView");
  if (["0", "1", "2"].includes(saved)) lens = Number(saved);
} catch {}
function updateView() {
  $("zoom").querySelector("span").textContent = views[lens].label;
  $("zoom").setAttribute(
    "aria-label",
    "Đổi góc nhìn, hiện tại " + views[lens].label,
  );
}
updateView();
$("zoom").onclick = () => {
  lens = (lens + 1) % views.length;
  updateView();
  try {
    localStorage.setItem("vanKiemView", String(lens));
  } catch {}
  dirty = true;
};
window.addEventListener("keydown", (e) => {
  if (e.repeat || document.querySelector("dialog[open]")) return;
  if (e.code === "KeyC") $("zoom").click();
  if (e.code === "KeyH") hideUI();
  if (e.code === "Space" && !e.target.matches("button:focus-visible")) {
    e.preventDefault();
    $("pause").click();
  }
  if (e.code === "Escape" && mode !== -1) cast(-1);
  const id = order[e.key === "0" ? 9 : Number(e.key) - 1];
  if (id !== undefined) cast(id);
});
function cast(id, source = "manual") {
  expiry.begin(id, source);
  if (id >= 0) selectPage(Math.floor(order.indexOf(id) / 5));
  if (id === 9 && source !== "camera")
    state.dual = [
      { x: -0.52, y: 0.15 },
      { x: 0.52, y: -0.15 },
    ];
  mode = id;
  if (paused) $("pause").click();
  cloud.cast(id);
  for (const b of $("arts").querySelectorAll("[data-id]")) {
    b.classList.toggle("on", +b.dataset.id === id);
    b.setAttribute("aria-pressed", String(+b.dataset.id === id));
  }
  if (id < 0) return;
  [1, 1.5, 2, 2.5].forEach((k, i) =>
    tone(
      [294, 330, 196, 392, 220, 262, 440, 247, 349, 494][id] * k,
      1.8,
      i * 0.08,
    ),
  );
}
const pointers = new Map();
let hoverX = 0,
  hoverY = 0;
function move(e) {
  const active = pointers.get(e.pointerId);
  if (!active && pointers.size) return;
  hoverX = (2 * e.clientX) / innerWidth - 1;
  hoverY = 1 - (2 * e.clientY) / innerHeight;
  if (active) {
    active.x = hoverX;
    active.y = hoverY;
  }
  if (state.tracking) return;
  if (mode === 9 && active) {
    expiry.drag();
    state.dual[active.slot] = { x: hoverX, y: hoverY };
  } else if (mode === 3) {
    expiry.drag();
    state.targetX = hoverX;
    state.targetY = hoverY;
  }
}
view.onpointerdown = (e) => {
  if (pointers.size >= 2) return;
  const prev = pointers.values().next().value;
  const slot = prev ? 1 - prev.slot : Number(e.clientX > innerWidth / 2);
  pointers.set(e.pointerId, { slot });
  view.setPointerCapture(e.pointerId);
  if (prev && mode !== 9) {
    cast(9, "drag");
    state.dual[prev.slot] = { x: prev.x, y: prev.y };
  } else if (!prev && mode !== 9 && mode !== 3) cast(3, "drag");
  move(e);
};
view.onpointermove = move;
view.onlostpointercapture = (e) => pointers.delete(e.pointerId);
window.addEventListener("blur", () => pointers.clear());
view.onpointerleave = () => {
  hoverX = hoverY = 0;
};
const scene = new T.Scene();
const cam = new T.PerspectiveCamera(
  (2 * Math.atan(5 / 15) * 180) / Math.PI,
  1,
  0.1,
  100,
);
cam.position.z = views[lens].z;
const gl = view.getContext("webgl2", { alpha: false, antialias: true });
if (!gl) {
  $("notice").textContent = "Hãy mở bằng trình duyệt hỗ trợ WebGL 2.";
  $("notice").style.opacity = 1;
  throw Error("WebGL 2 required");
}
const renderer = new T.WebGLRenderer({
  canvas: view,
  context: gl,
  antialias: true,
});
const cloud = swordCloud(scene);
cast(-1);
let quality = 1;
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      2,
      Math.sqrt(2900000 / (innerWidth * innerHeight)),
    ) * quality,
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
resize();
window.addEventListener("resize", resize);
let last = performance.now(),
  t = 0,
  speed = 1,
  slow = 0,
  dirty = true;
function frame(now) {
  requestAnimationFrame(frame);
  const period = (now - last) * 0.001;
  last = now;
  if (document.hidden) return;
  if (paused && !dirty) return;
  if (
    !paused &&
    !pointers.size &&
    !$("guide").open &&
    !$("pair").open &&
    expiry.tick(period * 1000, cloud.assembling)
  )
    cast(-1);
  if (period > 0.04 && period < 1) slow++;
  else slow = Math.max(0, slow - 1);
  if (slow > 18 && quality > 0.66) {
    quality *= 0.81;
    resize();
    slow = 0;
  }
  const dt = Math.min(0.075, Math.max(period, 0));
  const k = 1 - Math.exp(-dt * 6);
  const distance = views[lens].z;
  cam.position.z = paused
    ? distance
    : cam.position.z + (distance - cam.position.z) * k;
  tx += (state.targetX - tx) * (1 - Math.exp(-dt * 20));
  ty += (state.targetY - ty) * (1 - Math.exp(-dt * 20));
  for (let i = 0; i < 2; i++) {
    dual[i].x += (state.dual[i].x - dual[i].x) * (1 - Math.exp(-dt * 18));
    dual[i].y += (state.dual[i].y - dual[i].y) * (1 - Math.exp(-dt * 18));
  }
  tilt += ((state.pilot ? state.turn : hoverX * 0.3) - tilt) * k;
  pitch += ((state.pilot ? state.lift : hoverY * 0.3) - pitch) * k;
  speed += ((state.pilot ? 0.22 + 1.65 * state.throttle : rate) - speed) * k;
  if (wind) wind.gain.value = paused ? 0 : 0.08 + 0.12 * speed;
  if (!paused) t += dt * speed;
  cloud.step(
    t,
    paused ? 0 : dt,
    cam.aspect,
    tx,
    ty,
    tilt,
    pitch,
    cam.position.z,
    dual,
    rate,
  );
  renderer.render(scene, cam);
  dirty = false;
}
window.addEventListener("resize", () => (dirty = true));
requestAnimationFrame(frame);
