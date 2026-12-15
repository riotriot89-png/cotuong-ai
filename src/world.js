export const sites = {
  home: [445, 313, "Nhà & xưởng", "House"],
  market: [1130, 363, "Chợ quê", "Store"],
  field: [555, 565, "Ruộng lúa", "Wheat"],
  dock: [995, 680, "Bến đò", "Anchor"],
};
const $ = (s) => document.querySelector(s);
export const settings = JSON.parse(localStorage.cnv || "{}");
export function save() {
  localStorage.cnv = JSON.stringify(settings);
}
const colors = ["#157f8c", "#b94039", "#763e85", "#3d6e31"];
function sprite(c, x, y, s, coat, step, dir, shadow, job) {
  c.save();
  c.translate(x, y);
  c.scale(s * dir, s);
  function oval(x, y, a, b, f) {
    c.fillStyle = f;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, 7);
    c.fill();
  }
  function line(d, f, w = 1) {
    const path = new Path2D(d);
    if (f) {
      c.fillStyle = f;
      c.fill(path);
    }
    c.lineWidth = w;
    c.stroke(path);
  }
  c.strokeStyle = "#482e21";
  c.lineJoin = c.lineCap = "round";
  if (shadow) oval(2, 0, 23, 6, "#4c321653");
  for (let i of [-1, 1]) {
    const a = i * (7 + step * 5),
      h = i * step * 4;
    oval(a + 2, h - 4, 8, 4, "#35261e");
    oval(a + 2, h - 6, 7, 3, "#a65e32");
    line("M" + i * 7 + " -26 L" + a + " " + (h - 8), null, 12);
    c.strokeStyle = "#243644";
    line("M" + i * 7 + " -26 L" + a + " " + (h - 9), null, 9);
    c.strokeStyle = "#482e21";
  }
  c.translate(0, -Math.abs(step) * 2);
  if (job) c.rotate(0.18 + 0.12 * step);
  line(
    "M-14 -20 Q-15 -52 0 -49 Q16 -50 15 -20 Q3 -16 -14 -20",
    colors[coat],
    2,
  );
  c.strokeStyle = "#ffe49c";
  line("M0 -40 L3 -21 M-8 -43 L1 -35 L9 -42", null, 1.6);
  c.strokeStyle = "#462c21";
  for (let i of [-1, 1]) {
    let a = i * (16 - step * 5);
    oval(a, -22, 5, 6, "#ffbd7e");
    line("M" + i * 11 + " -39 L" + a + " -27", null, 11);
    c.strokeStyle = colors[coat];
    line("M" + i * 11 + " -39 L" + a + " -27", null, 8);
    c.strokeStyle = "#462c21";
  }
  oval(0, -54, 19, 18, "#312323");
  oval(2, -53, 16, 15, "#d18b53");
  oval(3, -52, 15, 13, "#ffca8c");
  for (let i of [-1, 1]) {
    oval(i * 7 + 5, -52, 2.4, 3.5, "#34211e");
    oval(i * 7 + 5.6, -53, 1, 1, "white");
    oval(i * 10 + 4, -47, 3, 1.7, "#ee8c68");
  }
  line("M2 -45 Q5 -42 8 -45", null, 1.3);
  line("M-19 -59 Q-8 -85 19 -60 L13 -56 L2 -62 Q-6 -54 -19 -54", "#35251e");
  oval(0, -64, 29, 7, "#764024");
  line("M-29 -65 Q-10 -81 0 -85 Q15 -78 29 -65 Q5 -56 -29 -65", "#ffe393", 2);
  c.strokeStyle = "#c58937";
  for (let i = -24; i <= 24; i += 6)
    line("M0 -83 L" + i + " " + (-61 - Math.abs(i) * 0.16), null, 0.8);
  line("M-27 -66 Q0 -59 27 -66", null, 2);
  c.restore();
}
const atlas = document.createElement("canvas");
atlas.width = 64 * 10 * 2;
atlas.height = 100 * 4 * 2;
const ac = atlas.getContext("2d");
ac.scale(2, 2);
for (let k = 0; k < 4; k++)
  for (let f = 0; f < 10; f++)
    sprite(
      ac,
      f * 64 + 32,
      k * 100 + 94,
      1,
      k,
      f === 0 ? 0 : Math.sin((f * Math.PI) / 4),
      1,
      false,
      f === 9,
    );
export function portrait(coat) {
  const c = $("#face").getContext("2d");
  c.clearRect(0, 0, 96, 96);
  sprite(c, 48, 144, 1.65, coat, 0, 1, false, false);
}
export function scene({ go, getPlayer, refresh, now }) {
  const cv = $("#world"),
    c = cv.getContext("2d", { alpha: false }),
    stick = $("#stick"),
    base = new Image(),
    tiles = new Map();
  base.src = "/village.webp";
  let x = 768,
    y = 480,
    cx = x,
    cy = y,
    z = 1,
    zoom = 1,
    scale = 1,
    dir = 1,
    target,
    near = "",
    keys = {},
    axis = [0, 0],
    joy,
    pan = [0, 0],
    touch = new Map(),
    last = 0,
    frames = 0,
    since = 0,
    slow = 0,
    pose = 0;
  const pins = Object.fromEntries(
    Object.keys(sites).map((k) => [k, $("#" + k)]),
  );
  const clamp = (a, b, d) => Math.max(b, Math.min(d, a));
  function center(a, n, m) {
    return n > m ? m / 2 : clamp(a, n / 2, m - n / 2);
  }
  function walk(tx, ty, key) {
    target = {
      tx,
      ty,
      key,
      via: Math.abs(tx - x) > 95 && Math.abs(ty - y) > 70,
    };
    pan = [0, 0];
  }
  function visit(k) {
    if (near === k) go(k);
    else walk(...sites[k].slice(0, 2), k);
  }
  function allowed(a, b) {
    if (a < 30 || a > 1506 || b < 32 || b > 760) return false;
    if (b < 258) return a > 691 && a < 850;
    if (b < 425) return Math.abs(a - 768) < 135 + (b - 258) * 2.4;
    if (b < 510) return true;
    if (b < 710)
      return (
        Math.abs(a - 768) < Math.max(96, 378 - (b - 510) * 1.42) ||
        (a >= 930 && a <= 1030 && b < 692)
      );
    return a > 680 && a < 840;
  }
  function stop() {
    keys = {};
    axis = [0, 0];
    joy = null;
    target = null;
    touch.clear();
    stick.firstChild.style.transform = "";
  }
  window.addEventListener("blur", stop);
  window.addEventListener("keyup", (e) => delete keys[e.key.toLowerCase()]);
  window.addEventListener("keydown", (e) => {
    if (
      rotate.open ||
      $("dialog").open ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.repeat
    )
      return;
    const k = e.key.toLowerCase();
    keys[k] = 1;
    for (const [id, key] of Object.entries({
      use: "e",
      bag: "b",
      map: "m",
      phone: "p",
    }))
      if (k === (settings[id] || key)) go(id);
  });
  stick.onpointerdown = (e) => {
    if (joy != null) return;
    joy = e.pointerId;
    stick.setPointerCapture(joy);
    stick.onpointermove(e);
  };
  stick.onpointermove = (e) => {
    if (e.pointerId !== joy) return;
    const r = stick.getBoundingClientRect(),
      a = e.clientX - r.x - r.width / 2,
      b = e.clientY - r.y - r.height / 2,
      n = Math.max(36, Math.hypot(a, b));
    axis = [a / n, b / n];
    stick.firstChild.style.transform =
      "translate(" + (a / n) * 32 + "px," + (b / n) * 32 + "px)";
  };
  stick.onlostpointercapture = () => {
    joy = null;
    axis = [0, 0];
    stick.firstChild.style.transform = "";
  };
  cv.onwheel = (e) => {
    e.preventDefault();
    zoom = clamp(zoom * Math.exp(-e.deltaY * 0.001), 0.55, 2.3);
  };
  const dist = () => {
    const [a, b] = touch.values();
    return Math.hypot(a.x - b.x, a.y - b.y);
  };
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    touch.set(e.pointerId, { x: e.clientX, y: e.clientY, d: 0 });
    if (touch.size > 1) touch.forEach((p) => (p.d = 50));
  };
  cv.onpointermove = (e) => {
    const p = touch.get(e.pointerId);
    if (!p) return;
    const d = touch.size === 2 ? dist() : 0,
      a = e.clientX - p.x,
      b = e.clientY - p.y;
    p.x += a;
    p.y += b;
    p.d += Math.hypot(a, b);
    if (d) zoom = clamp((zoom * dist()) / d, 0.55, 2.3);
    else if (p.d > 8) {
      pan[0] -= a / scale;
      pan[1] -= b / scale;
    }
  };
  cv.onpointerup = (e) => {
    const p = touch.get(e.pointerId);
    if (p && p.d < 9) {
      const a = cx + (p.x - innerWidth / 2) / scale,
        b = cy + (p.y - innerHeight / 2) / scale;
      const hit = Object.keys(sites).find(
        (k) => Math.hypot(sites[k][0] - a, sites[k][1] - b) < 80,
      );
      if (hit) visit(hit);
      else if (allowed(a, b)) walk(a, b);
      else
        visit(
          a < 768 ? (b < 480 ? "home" : "field") : b < 480 ? "market" : "dock",
        );
    }
    touch.delete(e.pointerId);
  };
  cv.onpointercancel = (e) => touch.delete(e.pointerId);
  const rotate = $("#rotate");
  const portraitPhone = matchMedia(
    "(orientation: portrait) and (max-width: 700px) and (pointer: coarse)",
  );
  let animation;
  function frame(t) {
    if (document.hidden || rotate.open) return;
    animation = requestAnimationFrame(frame);
    const q =
      settings.quality ?? ((navigator.hardwareConcurrency || 4) <= 4 ? 1 : 3);
    const limit = settings.fps || (q <= 1 ? 30 : 60);
    if (t - last < 1000 / limit - 1) return;
    const dt = Math.min(0.09, (t - last) / 1000);
    last = t;
    const w = innerWidth,
      h = innerHeight,
      p = getPlayer(),
      inMenu = $("dialog").open;
    if (inMenu) {
      stop();
      return;
    }
    if (t - since >= 2000) {
      const fps = (frames * 1000) / (t - since);
      cv.dataset.fps = Math.round(fps);
      if (settings.quality == null && frames > 0 && !inMenu)
        slow = clamp(
          slow + (fps < limit * 0.72 ? 0.15 : fps > limit * 0.94 ? -0.05 : 0),
          0,
          0.45,
        );
      since = t;
      frames = 0;
    }
    frames++;
    const ratio =
      Math.min(devicePixelRatio, [0.75, 1, 1.25, 1.5, 2][q]) *
      (settings.res || 1) *
      (1 - slow);
    const rw = Math.round(w * ratio),
      rh = Math.round(h * ratio);
    if (cv.width !== rw || cv.height !== rh) {
      cv.width = rw;
      cv.height = rh;
    }
    z += (zoom - z) * Math.min(1, dt * 9);
    scale = Math.max(w / 1536, h / 1024, (Math.min(w, h) < 560 ? 0.72 : 1) * z);
    let dx =
        axis[0] +
        (keys.d || keys.arrowright || 0) -
        (keys.a || keys.arrowleft || 0),
      dy =
        axis[1] +
        (keys.s || keys.arrowdown || 0) -
        (keys.w || keys.arrowup || 0);
    if (dx || dy) target = null;
    if (target) {
      dx = target.tx - x;
      dy = target.ty - y;
      if (target.via) {
        if (Math.abs(y - 475) > 6) {
          dy = 475 - y;
          dx = 0;
        } else if (Math.abs(dx) > 6) dy = 0;
        else target.via = false;
      }
      if (Math.hypot(dx, dy) < 6) {
        const key = target.key;
        target = null;
        dx = dy = 0;
        if (key) go(key);
      } else if (!target.via && !allowed(x + dx * 0.15, y + dy * 0.15)) {
        if (y > 520 || y < 410) {
          dx = 0;
          dy = 470 - y;
        } else {
          dx = target.tx - x;
          dy = 0;
        }
      }
    }
    const move = Math.hypot(dx, dy),
      v = target
        ? Math.min(1, (240 * dt) / move)
        : (240 * dt) / Math.max(1, move);
    if (move) {
      pan = [0, 0];
      if (dx) dir = Math.sign(dx);
      if (allowed(x + dx * v, y)) x += dx * v;
      if (allowed(x, y + dy * v)) y += dy * v;
    }
    cx += (center(x + pan[0], w / scale, 1536) - cx) * Math.min(1, dt * 10);
    cy += (center(y + pan[1], h / scale, 1024) - cy) * Math.min(1, dt * 10);
    const left = Math.floor(cx - w / scale / 2),
      top = Math.floor(cy - h / scale / 2);
    c.setTransform(
      ratio * scale,
      0,
      0,
      ratio * scale,
      -left * ratio * scale,
      -top * ratio * scale,
    );
    c.fillStyle = "#193f34";
    c.fillRect(left, top, w / scale + 2, h / scale + 2);
    if (base.naturalWidth && [...tiles.values()].some((i) => !i.naturalWidth))
      c.drawImage(base, 0, 0, 1536, 1024);
    for (let n = 0; n < 16; n++) {
      const a = (n % 4) * 384,
        b = Math.floor(n / 4) * 256;
      if (
        a + 384 < left ||
        a > left + w / scale ||
        b + 256 < top ||
        b > top + h / scale
      ) {
        tiles.delete(n);
        continue;
      }
      if (!tiles.has(n)) {
        const img = new Image();
        img.src = "/tile" + n + ".webp";
        tiles.set(n, img);
      }
      const img = tiles.get(n);
      if (img.naturalWidth) c.drawImage(img, a, b, 384.6, 256.6);
    }
    let next = "";
    for (const [k, [a, b]] of Object.entries(sites)) {
      const el = pins[k];
      el.style.left = clamp((a - left) * scale, 74, w - 74) + "px";
      el.style.top =
        clamp(
          (b - top) * scale - 24,
          h < 500 ? 125 : 176,
          h - (w <= 560 ? 202 : 88),
        ) + "px";
      const close = Math.hypot(x - a, y - b) < 90;
      if (close) next = k;
      el.classList.toggle("near", close);
    }
    if (next !== near) {
      near = next;
      refresh(near);
    }
    const sprites = [];
    for (let n = 0; n < (settings.npc ?? q + 1); n++) {
      let a = 780 + Math.sin(t / 5300 + n * 11) * 540,
        b = 446 + Math.sin(n * 6.8) * 39;
      sprites.push([
        a,
        b,
        0.68,
        n % 4,
        1 + (Math.floor(t / 145 + n) % 8),
        Math.sign(Math.cos(t / 5300 + n * 11)) || 1,
      ]);
    }
    sprites.push([
      x,
      y,
      1,
      p?.coat || 0,
      t < pose ? 9 : move ? 1 + (Math.floor(t / (settings.anim || 92)) % 8) : 0,
      dir,
    ]);
    for (const [a, b, size, k, f, d] of sprites.sort((a, b) => a[1] - b[1])) {
      c.save();
      c.translate(a, b);
      c.scale(size * d, size);
      if (settings.shadow ?? q > 0) {
        c.fillStyle = "#41280750";
        c.beginPath();
        c.ellipse(0, 0, 25, 7, 0, 0, 7);
        c.fill();
      }
      c.drawImage(atlas, 128 * f, 200 * k, 128, 200, -32, -94, 64, 100);
      c.restore();
    }
    c.fillStyle = "#fff4a5";
    c.strokeStyle = "#65401e";
    c.lineWidth = 2;
    c.beginPath();
    const py = y - 101 + Math.sin(t / 280) * 3;
    c.moveTo(x, py);
    c.lineTo(x - 9, py - 11);
    c.lineTo(x + 9, py - 11);
    c.closePath();
    c.fill();
    c.stroke();
    const clock = now();
    if (settings.water ?? q > 0) {
      c.fillStyle = "#fffbd591";
      for (let n = 0; n < 35; n++)
        c.fillRect(
          1260 + ((n * 97) % 270),
          840 + ((n * 29) % 180),
          6 + 6 * Math.sin(t / 410 + n),
          1.5,
        );
    }
    if (settings.dust ?? q > 1) {
      c.fillStyle = "#fff7b099";
      for (let i = 0; i < 60; i++)
        c.fillRect(
          (i * 199 + t * 0.025) % 1536,
          100 + ((i * 151) % 900) + 12 * Math.sin(i + t * 0.002),
          3,
          3,
        );
    }
    if (settings.light ?? q > 0) {
      c.fillStyle =
        "rgba(27,36,91," +
        Math.max(0, 0.33 * Math.cos((clock / 720000) * 2 * Math.PI)) +
        ")";
      c.fillRect(0, 0, 1536, 1024);
    }
    if ((settings.weather ?? q > 1) && Math.floor(clock / 90000) % 7 === 0) {
      c.fillStyle = "#deefff99";
      for (let i = 0; i < 350; i++)
        c.fillRect((i * 163) % 1536, (i * 113 + t * 0.6) % 1024, 1, 13);
    }
  }
  function syncDisplay() {
    cancelAnimationFrame(animation);
    stop();
    if (portraitPhone.matches) {
      if (!rotate.open) rotate.showModal();
      return;
    }
    if (rotate.open) rotate.close();
    if (!document.hidden) {
      last = since = performance.now();
      frames = 0;
      animation = requestAnimationFrame(frame);
    }
  }
  rotate.oncancel = (e) => e.preventDefault();
  portraitPhone.addEventListener("change", syncDisplay);
  document.addEventListener("visibilitychange", syncDisplay);
  syncDisplay();
  return {
    visit,
    near: () => near,
    work: () => (pose = performance.now() + 900),
  };
}
