import * as T from "./three.module.min.js";
import { landscape } from "./world.js";
import { immortal } from "./figure.js";
import { swordCloud } from "./swords.js";
import { setupHands } from "./camera.js";
const $ = (id) => document.getElementById(id),
  view = $("sky");
const state = {
  throttle: 0.22,
  turn: 0,
  lift: 0,
  targetX: 0,
  targetY: 0,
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
const names = ["Triệu Kiếm", "Kiếm Trận", "Thiên Môn", "Ngự Kiếm", "Quy Nhất"];
const seals = [
  "Trỏ và giữa duỗi thẳng",
  "Xòe bàn tay",
  "Hai tay kề nhau, duỗi trỏ và giữa",
  "Chỉ bằng ngón trỏ",
  "Nắm bàn tay",
];
const paths = [
  "M15 36Q5 26 6 21Q6 18 10 20L15 25 9 7Q9 2 13 5L20 20 21 5Q23 0 26 5L25 20Q28 15 31 19Q36 18 35 25L31 36ZM25 20L24 25Q27 28 30 24L31 19M30 24Q31 28 35 26",
  "M14 36L4 21Q4 16 9 20L14 24 9 9Q10 5 13 8L18 19 16 5Q18 1 21 4L23 18 24 6Q26 3 29 6L28 19 32 12Q36 10 36 15L32 31 29 36Z",
  "M5 35L3 18Q5 14 8 19L10 23 9 7Q10 3 13 7L15 19 16 5Q19 2 19 7L19 26 15 35Z M35 35L37 18Q35 14 32 19L30 23 31 7Q30 3 27 7L25 19 24 5Q21 2 21 7L21 26 25 35Z",
  "M14 36L5 22Q4 18 9 20L14 24 14 6Q17 1 20 6L20 18Q23 13 26 17Q29 15 32 19Q37 18 36 24L32 36ZM20 18V24Q22 28 26 25V17M26 24Q28 28 31 25L32 19M31 25Q34 28 36 25",
  "M12 34Q2 21 7 14L9 10Q13 6 16 10Q19 5 23 9Q27 6 30 11Q36 9 36 16L34 26 30 34ZM8 17Q16 14 21 17Q24 20 20 22H15L12 25M16 10V16M23 9V18Q27 22 30 18V11M30 18Q32 21 36 19",
];
const order = [0, 1, 3, 4, 2];
for (const [k, i] of order.entries()) {
  const b = document.createElement("button");
  b.innerHTML =
    '<svg viewBox="0 0 40 40"><path d="' + paths[i] + '"/></svg>' + names[i];
  b.title = k + 1 + " · " + seals[i];
  b.dataset.id = i;
  b.onclick = () => cast(i);
  $("arts").append(b);
  $("seallist").insertAdjacentHTML(
    "beforeend",
    "<div><b>" + names[i] + "</b><span>" + seals[i] + "</span></div>",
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
document.querySelector(".close").onclick = () => $("guide").close();
$("full").onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch {
    announce("Trình duyệt chưa hỗ trợ toàn màn hình");
  }
};
if (!document.fullscreenEnabled) $("full").style.display = "none";
let previous = 0.22;
function toggle() {
  if (state.pilot || state.manualStop) {
    state.manualStop = !state.manualStop;
    if (state.manualStop) {
      previous = state.throttle || 0.22;
      state.throttle = 0;
      state.turn = state.lift = 0;
    } else state.throttle = previous;
    return;
  }
  if (state.throttle > 0.005) {
    previous = state.throttle;
    state.throttle = 0;
  } else state.throttle = previous;
}
$("pause").onclick = toggle;
$("throttle").oninput = (e) => {
  state.manualStop = false;
  state.throttle = e.target.value / 100;
};
const keys = new Set();
const lenses = [6, 13.2, 21, 34],
  labels = ["Gần", "Xa", "Rộng", "Toàn cảnh"];
let lens = lenses.length - 1;
try {
  const saved = localStorage.getItem("vanDuLens");
  if (saved !== null && lenses[Number(saved)] !== undefined)
    lens = Number(saved);
} catch {}
let range = lenses[lens];
$("zoom").lastElementChild.textContent = labels[lens];
$("zoom").onclick = () => {
  lens = (lens + 1) % lenses.length;
  $("zoom").lastElementChild.textContent = labels[lens];
  try {
    localStorage.setItem("vanDuLens", String(lens));
  } catch {}
  announce("Góc nhìn · " + labels[lens]);
};
let vertical = 0,
  tap = 0,
  tapTime = 0;
for (const [id, value] of [
  ["up", 1],
  ["down", -1],
]) {
  const el = $(id);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    vertical = tap = value;
    tapTime = 0.14;
  };
  el.onlostpointercapture = () => {
    if (vertical === value) vertical = 0;
  };
  el.onclick = (e) => {
    if (!e.detail) {
      tap = value;
      tapTime = 0.14;
    }
  };
}

window.addEventListener("keydown", (e) => {
  if (
    $("guide").open ||
    (e.target.matches("input,button") && e.code === "Space")
  )
    return;
  if (e.target.matches("input") && e.code.startsWith("Arrow")) return;
  if (e.repeat) return;
  if (e.code === "KeyC") $("zoom").click();
  keys.add(e.code);
  if (e.code === "Space") toggle();
  if (order[+e.key - 1] !== undefined) cast(order[+e.key - 1]);
});
window.addEventListener("keyup", (e) => keys.delete(e.code));
window.addEventListener("blur", () => {
  keys.clear();
  vertical = tap = 0;
  anchor = null;
  aimPointer = null;
  state.turn = state.lift = 0;
});
const clamp = (x, a = -1, b = 1) => Math.min(b, Math.max(a, x));
let anchor,
  aimPointer = null;
function move(e) {
  if (e.pointerId === anchor?.id) {
    anchor.turn = clamp((e.clientX - anchor.x) / 88);
    anchor.lift = clamp((anchor.y - e.clientY) / 72);
  } else if (
    mode === 3 &&
    (e.pointerId === aimPointer ||
      (e.pointerType === "mouse" && !state.tracking))
  ) {
    state.targetX = clamp((e.clientX / innerWidth) * 2 - 1);
    state.targetY = clamp(1 - (e.clientY / innerHeight) * 2);
  }
}
view.onpointerdown = (e) => {
  view.setPointerCapture(e.pointerId);
  if (mode === 3 && aimPointer === null) aimPointer = e.pointerId;
  else if (!anchor)
    anchor = { x: e.clientX, y: e.clientY, id: e.pointerId, turn: 0, lift: 0 };
  move(e);
};
view.onpointermove = move;
view.onlostpointercapture = (e) => {
  if (anchor?.id === e.pointerId) anchor = null;
  if (aimPointer === e.pointerId) aimPointer = null;
};
view.onwheel = (e) => {
  state.manualStop = false;
  state.throttle = clamp(state.throttle - e.deltaY * 0.001, 0, 1);
};
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(54, 1, 0.09, 700);
const gl = view.getContext("webgl2", { alpha: false, antialias: true });
if (!gl) {
  $("notice").textContent =
    "Hãy bật tăng tốc đồ họa hoặc dùng trình duyệt hỗ trợ WebGL 2.";
  throw Error("WebGL2 unavailable");
}
const renderer = new T.WebGLRenderer({
  canvas: view,
  context: gl,
  antialias: true,
});
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
const sunOffset = new T.Vector3(6, 11, -8);
const sun = new T.DirectionalLight(0xffe3ae, 3.1);
sun.castShadow = true;
sun.shadow.mapSize.set(768, 768);
Object.assign(sun.shadow.camera, {
  left: -3,
  right: 3,
  bottom: -3,
  top: 3,
  near: 1,
  far: 40,
});
sun.shadow.normalBias = 0.006;
sun.shadow.bias = -0.0004;
const rim = new T.DirectionalLight(0xb5eaff, 1.48);
rim.position.set(-3, 5, 5);
const flight = new T.Group(),
  rider = new T.Group();
scene.add(flight, sun, rim, new T.HemisphereLight(0xfffafa, 0x6896ad, 1.12));
flight.add(cam, rider);
flight.position.y = 16;
sun.target = rider;
const world = landscape(scene),
  animate = immortal(rider),
  cloud = swordCloud(flight);

const cardinals = ["B", "ĐB", "Đ", "ĐN", "N", "TN", "T", "TB"].map((txt) => {
  const n = document.createElement("span");
  n.textContent = txt;
  $("dial").append(n);
  return n;
});
let blast = 0,
  mode = 0;
function cast(id) {
  mode = id;
  $("aim").hidden = id !== 3;
  if (id === 3 && !state.tracking) {
    state.targetX = 0;
    state.targetY = 0.27;
  }
  if (id === 3) {
    $("prompt").textContent = "Di chuyển ngón trỏ hoặc rê chuột để dẫn kiếm";
    $("prompt").style.opacity = 1;
  } else $("prompt").style.opacity = 0;
  cloud.cast(id);
  blast = 1;
  for (const b of $("arts").children) {
    const on = +b.dataset.id === id;
    b.classList.toggle("on", on);
    b.setAttribute("aria-pressed", on);
  }
  if (id === 3)
    setTimeout(() => {
      $("prompt").style.opacity = 0;
    }, 3500);
  announce(names[id]);
  [1, 1.5, 2, 2.5].forEach((k, i) =>
    tone([294, 330, 196, 392, 220][id] * k, 1.65, i * 0.073),
  );
}
cast(0);
$("notice").style.opacity = 0;
setupHands({ state, cast, announce, names });
let quality = /swiftshader|llvmpipe/i.test(
  gl.getParameter(
    gl.getExtension("WEBGL_debug_renderer_info")?.UNMASKED_RENDERER_WEBGL ||
      gl.RENDERER,
  ),
)
  ? 0.72
  : 1;
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cam.aspect < 0.76 ? 69 : 54;
  cam.updateProjectionMatrix();
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.65,
      Math.sqrt(2300000 / innerWidth / innerHeight),
    ) * quality,
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
window.addEventListener("resize", resize);
resize();
$("prompt").style.opacity = 1;
setTimeout(() => ($("prompt").style.opacity = 0), 6600);
let last = performance.now(),
  time = 0,
  heading = 0,
  b = 0,
  v = 0,
  lift = 0,
  altitude = 16,
  tx = 0,
  ty = 0,
  slow = 0,
  stamp = 0;
const ray = new T.Vector3(),
  focus = new T.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const period = (now - last) * 0.001;
  last = now;
  if ($("guide").open || document.hidden) return;
  if (period > 0.042 && period < 1) slow++;
  else slow = Math.max(0, slow - 1);
  if (slow > 10 && quality > 0.59) {
    quality *= 0.79;
    resize();
    slow = 0;
  }
  const dt = clamp(period, 0, 0.1),
    k = 1 - Math.exp(-dt * 5);
  time += dt;
  blast *= Math.exp(-dt * 3.5);
  const key = (a, b) => +(keys.has(a) || keys.has(b));
  const turn = key("KeyD", "ArrowRight") - key("KeyA", "ArrowLeft"),
    vert = key("KeyW", "ArrowUp") - key("KeyS", "ArrowDown");
  const pitch =
    vertical ||
    vert ||
    (tapTime > 0 ? tap : 0) ||
    (anchor ? anchor.lift : state.lift);
  tapTime = Math.max(0, tapTime - dt);
  b +=
    ((turn || (anchor ? anchor.turn : state.turn)) - b) *
    (1 - Math.exp(-dt * 8));
  lift += (pitch - lift) * (1 - Math.exp(-dt * 12));
  v += (state.throttle - v) * k * 0.59;
  const follow = 1 - Math.exp(-dt * (state.tracking ? 18 : 26));
  tx += (state.targetX - tx) * follow;
  ty += (state.targetY - ty) * follow;
  if (wind) wind.gain.value = 0.09 + v * 0.42;
  heading += b * dt * 1.18;
  const speed = v * 27;
  const p = flight.position;
  p.x += Math.sin(heading) * speed * dt;
  p.z -= Math.cos(heading) * speed * dt;
  flight.rotation.y = -heading;
  altitude = clamp(altitude + lift * dt * 17, 1.2, 130);
  world.update(flight, time);
  const floor = world.clearance(p.x, p.z, p.y);
  const blocked = floor > altitude + 0.25;
  p.y += (Math.max(floor, altitude) - p.y) * (1 - Math.exp(-dt * 10));
  p.y = Math.max(floor - 0.2, p.y);
  range += (lenses[lens] - range) * k;
  const distance = range + 0.52 * v + 0.24 * blast;
  const panorama = T.MathUtils.smoothstep(range, 9, 34);
  cam.position.set(
    -b * 0.56,
    1 + distance * (0.195 + 0.184 * panorama) + lift * 0.28,
    distance,
  );
  cam.rotation.set(
    -0.163 - 0.078 * panorama + lift * 0.056,
    -0.038 * b,
    -b * 0.055,
    "YXZ",
  );
  world.setView(cam);
  if (mode === 3) {
    // Map the reticle through the current lens and bank in flight-local space.
    const sx = clamp(tx, -0.94, 0.94),
      sy = clamp(ty, -0.85, 0.85);
    const cursor = $("aim");
    cursor.style.left = 50 + sx * 50 + "%";
    cursor.style.top = 50 - sy * 50 + "%";
    ray
      .set(sx, sy, 0.5)
      .applyMatrix4(cam.projectionMatrixInverse)
      .normalize()
      .applyQuaternion(cam.quaternion);
    const depth = Math.min(
      (distance + 20) / -ray.z,
      ray.y < 0 ? (p.y + cam.position.y - 0.36) / -ray.y : Infinity,
    );
    focus.copy(cam.position).addScaledVector(ray, depth);
  }
  rider.rotation.y = -0.17 * b;
  sun.position.copy(p).add(sunOffset);
  animate(time, v, b, blast, mode === 3 ? ty : 0);
  cloud.step(time, dt, focus, b, cam);
  if (now - stamp > 100) {
    stamp = now;
    $("velocity").textContent = speed.toFixed(1).replace(".", ",");
    $("alt").textContent =
      (blocked
        ? "Vượt núi "
        : p.y < 1.4
          ? "Sát nước "
          : lift < -0.05
            ? "↓ Hạ "
            : lift > 0.05
              ? "↑ Lên "
              : "Độ cao ") +
      Math.round(p.y) +
      " m";
    $("up").classList.toggle("lit", pitch > 0.05);
    $("down").classList.toggle("lit", pitch < -0.05);
    $("throttle").value = state.throttle * 100;
    const flying = state.throttle > 0.005;
    $("pause").lastElementChild.textContent = flying ? "Dừng bay" : "Bay tiếp";
    $("pause").setAttribute(
      "aria-label",
      $("pause").lastElementChild.textContent,
    );
    $("playicon").setAttribute(
      "d",
      flying ? "M8 5v14M16 5v14" : "M7 5L18 12 7 19Z",
    );
    cardinals.forEach((n, i) => {
      const a = (i * Math.PI) / 4 - heading;
      n.style.left = 50 + Math.atan2(Math.sin(a), Math.cos(a)) * 46 + "%";
    });
  }
  renderer.render(scene, cam);
}
requestAnimationFrame(frame);
