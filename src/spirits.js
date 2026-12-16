import { asset } from "./farm";

// Only the visible ornaments animate. All previews share one frame clock.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const visible = new Set();
const watch = new IntersectionObserver((events) => {
  for (const e of events) {
    if (e.isIntersecting && e.target.isConnected) visible.add(e.target);
    else visible.delete(e.target);
  }
  if (visible.size && !loop) loop = requestAnimationFrame(paint);
});
let loop = 0,
  prev = 0;
export function observeBadges() {
  watch.disconnect();
  visible.clear();
  if (reduced.matches) return;
  for (const cv of document.querySelectorAll(
    "#profile .spirit,dialog[open] .spirit",
  ))
    watch.observe(cv);
}
reduced.addEventListener("change", observeBadges);
const colors = [
  "",
  "#ffe431",
  "#61ffcd",
  "#ffafd4",
  "#83ddff",
  "#ff8e35",
  "#e7a1ff",
  "#69fff0",
  "#ffcf42",
  "#adff37",
  "#da83ff",
  "#ff8547",
  "#ff90cb",
  "#ffae16",
  "#ffe6fc",
  "#5cbfff",
  "#ffb25c",
  "#e1faff",
  "#e9acff",
  "#fff7da",
  "#63ffdc",
];
function paint(t) {
  loop = 0;
  if (t - prev >= 46) {
    prev = t;
    for (const cv of visible) {
      if (!cv.isConnected) {
        visible.delete(cv);
        continue;
      }
      const w = cv.clientWidth,
        h = cv.clientHeight;
      if (!w || !h) continue;
      if (cv.width !== w * 2 || cv.height !== h * 2) {
        cv.width = w * 2;
        cv.height = h * 2;
      }
      const c = cv.getContext("2d");
      c.setTransform(2, 0, 0, 2, w, h);
      c.clearRect(-w / 2, -h / 2, w, h);
      draw(c, t, w, h, +cv.dataset.theme, cv.hasAttribute("data-ring"));
    }
  }
  if (visible.size) loop = requestAnimationFrame(paint);
}
function draw(c, t, w, h, id, round) {
  const gold = colors[id] || "#ffec83",
    tau = 2 * Math.PI;
  const scale = round ? w * 0.24 : h * 0.55;
  const orbit = (t / (5000 + id * 155)) * tau + id;
  function point(a) {
    const wave = Math.sin(a * 5 - t / 450) * 0.018;
    return round
      ? [Math.cos(a) * w * (0.318 + wave), Math.sin(a) * h * (0.318 + wave)]
      : [
          Math.sin(a) * w * 0.415,
          -Math.tanh(4 * Math.cos(a)) * h * (0.256 + wave * 2),
        ];
  }
  function sprite(key, x, y, s, angle = 0, flip = false, sy = s) {
    const im = asset("life/" + key);
    if (!im.naturalWidth) return;
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(flip ? -1 : 1, 1);
    c.drawImage(im, -s / 2, -sy / 2, s, sy);
    c.restore();
  }
  c.save();
  const [x, y] = point(orbit);
  const glow = c.createRadialGradient(x, y, 0, x, y, scale * 0.64);
  glow.addColorStop(0, gold + "dc");
  glow.addColorStop(1, gold + "00");
  c.fillStyle = glow;
  c.fillRect(x - scale, y - scale, scale * 2, scale * 2);
  if (id === 2 || id === 19) {
    if (id === 19) c.filter = "saturate(.25) brightness(1.35)";
    for (let j = 15; j >= 0; j--) {
      const a = orbit - j * (round ? 0.085 : 0.059),
        [u, v] = point(a),
        [b, d] = point(a + 0.034);
      const s = scale * (j ? 0.48 - j * 0.023 : 1.16);
      c.globalAlpha = Math.min(1, (17 - j) / 4);
      const angle = Math.atan2(d - v, b - u);
      sprite(j ? "scale" : "head", u, v, s, angle, false, s * (j ? 0.93 : 0.8));
    }
    c.filter = "none";
  } else if (id === 5 || id === 20) {
    for (let k = 0; k < 3; k++) {
      c.beginPath();
      for (let j = 0; j < 24; j++) {
        const [u, v] = point(orbit - j * 0.046);
        c.lineTo(u, v + Math.sin(t / 210 + j * 0.35 + k) * scale * 0.14);
      }
      c.strokeStyle = ["#ff4c0a9c", "#ffc12dad", "#fff579ab"][k];
      c.lineWidth = scale * (0.103 - 0.024 * k);
      c.stroke();
    }
    const beat = Math.sin(t / 133);
    const up = beat > 0;
    const size = scale * 1.37;
    const height = size * (0.43 + 0.53 * Math.abs(beat));
    const dir = round ? Math.sin(orbit) > 0 : Math.cos(orbit) < 0;
    if (id === 20) c.filter = "hue-rotate(142deg)";
    sprite(
      up ? "fire0" : "fire1",
      x,
      y + height * (up ? -0.18 : 0.15),
      size,
      Math.sin(orbit * 3) * 0.14,
      dir,
      height,
    );
    c.filter = "none";
  }
  // Each element has a distinct path: petals, lantern sparks, frost, or orbiting stars.
  for (let i = 0; i < 9; i++) {
    const a = orbit + i * 2.4,
      alpha = (0.5 + 0.5 * Math.sin(t / 295 + i * 5 + id)) ** 2;
    const [u, v] = point(a);
    c.save();
    c.translate(u, v);
    c.globalAlpha = alpha;
    const s = scale * (0.115 + 0.11 * alpha);
    c.rotate(t / 650 + i);
    c.fillStyle = i % 2 ? gold : "#fff9c9";
    if ([3, 12, 14, 18].includes(id)) {
      c.beginPath();
      c.ellipse(0, s * Math.sin(t / 340), s * 0.42, s, 0, 0, tau);
      c.fill();
    } else {
      c.beginPath();
      for (let j = 0; j < 8; j++) {
        const r = j % 2 ? s * 0.2 : s;
        c.lineTo(Math.cos((j * tau) / 8) * r, Math.sin((j * tau) / 8) * r);
      }
      c.fill();
    }
    c.restore();
  }
  c.restore();
}
