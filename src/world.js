import { rideSpeed } from "../shared/life";
import { actor, companion } from "./actors";
import { flock, dusk } from "./breeze";
import { season } from "../shared/seasons";
import { storm, pest } from "./seasons";
import { centerOf, edge, unit } from "../shared/land";
import {
  drawTool,
  asset,
  sites,
  props,
  allowed,
  route,
  groundLayer,
  drawProp,
  project,
  unproject,
} from "./farm";
import { priority, crops } from "../shared/rice";
export { sites };
const cropKeys = Object.keys(crops);
const $ = (s) => document.querySelector(s);
export const settings = JSON.parse(localStorage.cnv || "{}");
export function save() {
  localStorage.cnv = JSON.stringify(settings);
}
import { drawPerson } from "./characters";
export { portrait } from "./characters";
export function scene({ go, getPlayer, refresh, now, estate }) {
  const cv = $("#world"),
    c = cv.getContext("2d", { alpha: false }),
    stick = $("#stick"),
    knob = stick.firstElementChild;
  let sail = 0,
    petX = 0,
    petY = 0,
    petDir = 1;
  let x = 800,
    y = 440,
    [cx, cy] = project(x, y),
    selected = -1,
    fx,
    loot,
    z = settings.zoom ?? 1,
    zoom = z,
    scale = 1,
    dir = 1,
    back = false,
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
  function walk(tx, ty, key, index = -1) {
    sail = 0;
    const path = estate.active
      ? estate.path(x, y, tx, ty)
      : route(x, y, tx, ty);
    target = { path, key, index, tx, ty };
    pan = [0, 0];
  }
  function choose(index) {
    if (!getPlayer()) return go("account");
    if (!estate.active) estate.switchMap(true);
    estate.approach(estate.bed(index));
  }
  function visit(k) {
    if (sites[k][0] === null) {
      if (!getPlayer()) return go("account");
      if (!estate.active) estate.switchMap(true);
      if (k === "field") return choose(priority(getPlayer(), now()));
      if (k === "home") return estate.approach(estate.home());
      return go(k);
    }
    if (estate.active) estate.switchMap(false);
    if (near === k) go(k);
    else walk(...sites[k].slice(0, 2), k);
  }
  function stop() {
    keys = {};
    axis = [0, 0];
    joy = null;
    target = null;
    touch.clear();
    knob.style.transform = "";
  }
  window.addEventListener("blur", stop);
  window.addEventListener("keyup", (e) => delete keys[e.key.toLowerCase()]);
  window.addEventListener("keydown", (e) => {
    if (
      !getPlayer() ||
      rotate.open ||
      $("dialog").open ||
      e.ctrlKey ||
      e.metaKey ||
      e.altKey ||
      e.repeat
    )
      return;
    const k = e.key.toLowerCase();
    if (estate.planning) {
      if (k === "escape") estate.dispatch("done");
      return;
    }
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
      n = Math.max(r.width / 3, Math.hypot(a, b)),
      travel = (stick.clientWidth - knob.offsetWidth) / 2;
    axis = [a / n, b / n];
    knob.style.transform =
      "translate(" + axis[0] * travel + "px," + axis[1] * travel + "px)";
  };
  stick.onlostpointercapture = () => {
    joy = null;
    axis = [0, 0];
    knob.style.transform = "";
  };
  const changeZoom = (value) => {
    zoom = clamp(value, 0.49, 2.8);
    settings.zoom = zoom;
    clearTimeout(saveZoom);
    saveZoom = setTimeout(save, 350);
  };
  let saveZoom;
  $("#camera").onclick = (e) => {
    const cmd = e.target.closest("button")?.dataset.zoom;
    if (!cmd) return;
    if (cmd === "center") {
      pan = [0, 0];
      changeZoom(1);
    } else changeZoom(zoom * (cmd === "in" ? 1.25 : 0.8));
  };
  cv.onwheel = (e) => {
    e.preventDefault();
    changeZoom(zoom * Math.exp(-e.deltaY * 0.001));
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
    if (d) changeZoom((zoom * dist()) / d);
    else if (estate.brushing) {
      const steps = Math.ceil(Math.hypot(a, b) / 10);
      for (let j = 0; j <= steps; j++)
        estate.paint(
          ...unproject(
            cx + (p.x - (a * j) / (steps || 1) - innerWidth / 2) / scale,
            cy + (p.y - (b * j) / (steps || 1) - innerHeight / 2) / scale,
          ),
        );
    } else if (p.d > 8) {
      pan[0] -= a / scale;
      pan[1] -= b / scale;
    }
  };
  cv.onpointerup = (e) => {
    const p = touch.get(e.pointerId);
    if (p && p.d < 9) {
      const u = cx + (p.x - innerWidth / 2) / scale,
        v = cy + (p.y - innerHeight / 2) / scale;
      const [a, b] = unproject(u, v);
      if (estate.active) {
        touch.delete(e.pointerId);
        estate.tap(a, b, u, v);
        return;
      }

      const building = props.find((o) => {
        const [px, py] = project(o.x, o.y);
        return (
          o.key && Math.abs(u - px) < o.w * 0.44 && v <= py && v > py - o.h
        );
      });
      if (building) visit(building.key);
      else if (b > 810 && a > 1020 && a < 1450) visit("dock");
      else if (allowed(a, b)) walk(a, b);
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
    if (!p || inMenu) {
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
    const ratio = Math.max(
      settings.quality == null ? Math.min(devicePixelRatio, 1.25) : 0,
      Math.min(devicePixelRatio, [0.75, 1.4, 1.5, 1.8, 2][q]) *
        (settings.res || 1) *
        (1 - slow),
    );
    const rw = Math.round(w * ratio),
      rh = Math.round(h * ratio);
    if (cv.width !== rw || cv.height !== rh) {
      cv.width = rw;
      cv.height = rh;
    }
    z += (zoom - z) * Math.min(1, dt * 9);
    scale = Math.max(
      w / 5200,
      h / 3100,
      (Math.min(w, h) < 560 ? 0.46 : 0.62) * z,
    );
    let dx =
        axis[0] +
        (keys.d || keys.arrowright || 0) -
        (keys.a || keys.arrowleft || 0),
      dy =
        axis[1] +
        (keys.s || keys.arrowdown || 0) -
        (keys.w || keys.arrowup || 0);
    if (estate.active || p.ride !== 5 || dx || dy || t - sail >= 24000)
      sail = 0;
    const boost = rideSpeed[p.ride] ?? 1;
    let move = !!(dx || dy);
    if (move) {
      target = null;
      const [a, b] = unproject(dx, dy);
      const speed = (dt * 300 * boost) / Math.max(1, Math.hypot(a, b));
      const canWalk = estate.active ? estate.walkable : allowed;
      if (canWalk(x + a * speed, y)) x += a * speed;
      if (canWalk(x, y + b * speed)) y += b * speed;
      if (dx) dir = Math.sign(dx);
      back = dy < -0.05;
      pan = [0, 0];
    }
    if (target) {
      let remaining = dt * 330 * boost;
      while (remaining > 0 && target.path.length) {
        const [a, b] = target.path.at(-1),
          d = Math.hypot(a - x, b - y);
        back = a - x + b - y < -0.05;
        if (a - x !== b - y) dir = Math.sign(a - x - b + y);
        if (d <= remaining) {
          x = a;
          y = b;
          target.path.pop();
          remaining -= d;
        } else {
          x += ((a - x) * remaining) / d;
          y += ((b - y) * remaining) / d;
          remaining = 0;
        }
        move = true;
      }
      if (!target.path.length) {
        const { key, index, tx, ty } = target;
        target = null;
        if (Math.hypot(x - tx, y - ty) < 18 && key) {
          if (index >= 0) {
            selected = index;
            near = "field";
            refresh(near);
            if (!p) go("account");
          } else if (key === "arrive") estate.arrive();
          else go(key);
        }
      }
    }
    const riverPhase = ((t - sail) / 24000) * Math.PI * 2;
    const [px, py] = sail
      ? project(
          1120 + 880 * Math.sin(riverPhase),
          1020 - 40 * Math.cos(riverPhase),
        )
      : project(x, y);
    if (sail) dir = Math.cos(riverPhase) > 0 ? 1 : -1;
    const range = estate.active ? edge * unit * 1.75 : 1600;
    cx += (px + clamp(pan[0], -range, range) - cx) * Math.min(1, dt * 10);
    cy += (py + clamp(pan[1], -range, range) - cy) * Math.min(1, dt * 10);
    const [focusX, focusY] = unproject(cx, cy);
    [cx, cy] = project(
      clamp(focusX, 0, estate.active ? edge * unit : 2440),
      clamp(focusY, 0, estate.active ? edge * unit : 950),
    );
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
    const reach = (w / 1.72 + h / 2) / scale;
    const [mx, my] = unproject(cx, cy);
    const clock = now();
    const sprites = [];
    if (estate.active) {
      const current = estate.draw(c, t, clock, x, y, fx, sprites, {
        effects: settings.weather ?? q > 1,
        left,
        top,
        width: w / scale,
        height: h / scale,
      });
      if (
        near !== current.key ||
        selected !== current.index ||
        (near === "produce" && estate.label !== cv.dataset.name)
      ) {
        near = current.key;
        selected = current.index;
        cv.dataset.name = estate.label;
        refresh(near);
      }
    } else {
      c.save();
      c.transform(0.86, 0.5, -0.86, 0.5, 0, 0);
      groundLayer(
        c,
        mx - reach,
        my - reach,
        mx + reach,
        my + reach,
        t,
        settings.water ?? q > 0,
      );
      let next = "";
      for (const [k, [a, b]] of Object.entries(sites)) {
        if (a === null) continue;
        const el = pins[k],
          [u, v] = project(a, b);
        const ax = (u - left) * scale,
          ay = (v - top) * scale;
        el.style.display =
          ax < 45 || ax > w - 45 || ay < 105 || ay > h - 95 ? "none" : "";
        el.style.left = clamp(ax, 74, w - 74) + "px";
        el.style.top = ay + 10 + "px";
        if (Math.hypot(x - a, y - b) < 84) next = k;
        el.classList.toggle("near", next === k);
      }
      if (next !== near) {
        near = next;
        refresh(near);
      }
      c.restore();

      for (const o of props) {
        const [a, b] = project(o.x, o.y);
        if (
          a + o.w / 2 < left ||
          a - o.w / 2 > left + w / scale ||
          b < top ||
          b - o.h > top + h / scale
        )
          continue;
        sprites.push([a, b, 0, 0, 0, 0, o]);
      }
      for (let i = 0; i < 3; i++) {
        const phase = t / 2900 + i * 2;
        const [a, b] = project(
          2215 + Math.sin(phase) * 73,
          334 + Math.cos(phase) * 13,
        );
        sprites.push([a, b, 0, 0, 0, 0, { id: "goat", n: i, w: 63, h: 56 }]);
      }
      for (let i = 0; i < 4; i++) {
        const [a, b] = project(
          754 + Math.sin(t / 2800 + i * 0.51) * 84,
          515 + Math.sin(t / 930 + i) * 7 + i * 7,
        );
        const size = i ? 23 : 37;
        sprites.push([
          a,
          b,
          0,
          0,
          0,
          0,
          { id: "duck", n: i, w: size, h: size },
        ]);
      }
      for (let n = 0; n < (settings.npc ?? q + 1); n++) {
        const [a, b] = project(
          1010 + Math.sin(t / 8400 + n * 2.4) * 645,
          434 + (n % 3) * 10,
        );
        sprites.push([
          a,
          b,
          1.02,
          n % 4,
          1 + (Math.floor(t / 145 + n) % 8),
          Math.sign(Math.cos(t / 8400 + n * 2.4)) || 1,
        ]);
      }
    }
    if (p.pet && !sail && !estate.planning) {
      const cat = p.pet === 2;
      const tx = px - dir * (cat ? 88 + 28 * Math.sin(t / 1200) : 62),
        ty = py + (cat ? 14 * Math.sin(t / 850) : 12);
      const distance = Math.hypot(tx - petX, ty - petY);
      if (distance > 650) {
        petX = tx;
        petY = ty;
      }
      const speed = Math.min(1, dt * (cat ? 3.9 : 6.8));
      if (Math.abs(tx - petX) > 4) petDir = Math.sign(tx - petX);
      else if (!cat) petDir = dir;
      petX += (tx - petX) * speed;
      petY += (ty - petY) * speed;
      sprites.push([
        petX,
        petY,
        0,
        0,
        0,
        0,
        { pet: p.pet, running: distance > 10 },
      ]);
    }
    sprites.push([
      px,
      py,
      1,
      p?.coat || 0,
      t < pose ? 9 : move ? 1 + (Math.floor(t / (settings.anim || 92)) % 8) : 0,
      dir,
    ]);
    for (const [a, b, size, k, f, d, prop] of sprites.sort(
      (a, b) => a[1] - b[1],
    )) {
      if (prop?.pet) {
        c.save();
        c.translate(a, b);
        companion(c, prop.pet, t, prop.running, petDir);
        if (p.petName && !prop.running && !move) {
          c.font = 'bold 15px "Be Vietnam Pro",sans-serif';
          c.textAlign = "center";
          c.strokeStyle = "#422918cf";
          c.lineWidth = 4;
          c.lineJoin = "round";
          c.strokeText(p.petName, 0, -47);
          c.fillStyle = "#fff2b8";
          c.fillText(p.petName, 0, -47);
        }
        c.restore();
        continue;
      }
      if (prop?.helper) {
        const worker = asset("staff/walk" + prop.id);
        if (worker.naturalWidth) {
          c.save();
          c.translate(a, b);
          c.fillStyle = "#5031215c";
          c.beginPath();
          c.ellipse(0, 0, 23, 6, 0, 0, 7);
          c.fill();
          c.scale(prop.d < 0 ? -1 : 1, 1);
          const step = prop.moving
            ? Math.sin(t / 98)
            : Math.sin(t / 455) * 0.25;
          c.rotate(step * 0.046);
          const width = (worker.naturalWidth * 85) / worker.naturalHeight;
          c.drawImage(worker, -width / 2, -85 - 4 * Math.abs(step), width, 85);
          c.restore();
        }
        continue;
      }
      if (prop?.infested) {
        pest(c, a, b, t, prop.idx, prop.safe);
        continue;
      }
      if (prop?.piece) {
        c.globalAlpha =
          b > py && b - py < 145 && Math.abs(a - px) < 87 ? 0.55 : 1;
        estate.illustration(c, prop.piece, a, b, t, clock);
        c.globalAlpha = 1;
        continue;
      }
      if (prop) {
        if (prop.id === "fence") {
          c.save();
          c.translate(a, b);
          c.transform(0.86, 0.5, 0, 1, 0, 0);
          drawProp(c, { ...prop, x: 0, y: 0 }, t);
          c.restore();
        } else {
          c.globalAlpha =
            b > py && b - py < prop.h && Math.abs(a - px) < prop.w * 0.45
              ? 0.45
              : 1;
          drawProp(c, { ...prop, x: a, y: b }, t);
          c.globalAlpha = 1;
        }
        continue;
      }
      c.save();
      c.translate(a, b);
      const body = size === 1 ? 1.21 : size;
      c.scale(body * d, body);
      if (settings.shadow ?? q > 0) {
        c.fillStyle = "#41280750";
        c.beginPath();
        c.ellipse(
          0,
          0,
          size === 1 && p?.ride && f !== 9 && (p.ride !== 5 || sail)
            ? p.ride >= 13
              ? 60
              : 43
            : 22,
          7,
          0,
          0,
          7,
        );
        c.fill();
      }
      if (size === 1 && p?.ride) {
        actor(c, p, t, f, back, fx, !!sail);
        c.restore();
        continue;
      }
      const loaded =
        size === 1 &&
        p &&
        (p.items.mango || p.items.coconut || cropKeys.some((k) => p.items[k]));
      const basket = loaded && asset("basket");
      const carry = () => {
        if (!basket?.naturalWidth) return;
        const bounce = f ? Math.sin(t / 105) * 2 : Math.sin(t / 550);
        c.drawImage(basket, back ? -27 : -42, -57 + bounce, 34, 34);
      };
      if (!back && f !== 9) carry();
      if (size === 1 && p) actor(c, p, t, f, back, fx, !!sail);
      else
        drawPerson(
          c,
          size === 1 ? p?.model || "f" : k % 2 ? "m" : "f",
          k,
          f,
          size === 1 && back,
          t,
          size === 1 ? (p?.charm ?? 1) : 0,
          size === 1 ? fx : null,
        );
      if (back && f !== 9) carry();
      c.restore();
    }
    c.fillStyle = "#fff4a5";
    c.strokeStyle = "#65401e";
    c.lineWidth = 2;
    c.beginPath();
    if (estate.draft && estate.active && estate.draft.kind !== "bed") {
      c.globalAlpha = 0.65;
      estate.illustration(
        c,
        estate.draft,
        ...project(...centerOf(estate.draft)),
        t,
        clock,
      );
      c.globalAlpha = 1;
    }
    drawTool(
      c,
      fx,
      t,
      px,
      py,
      estate.active && fx ? centerOf(estate.bed(fx.index)) : null,
    );
    c.beginPath();
    const tip = py - 125 + Math.sin(t / 280) * 3;
    c.moveTo(px, tip);
    c.lineTo(px - 9, tip - 11);
    c.lineTo(px + 9, tip - 11);
    c.closePath();
    c.fill();
    c.stroke();
    if (loot) {
      const age = (t - loot.at) / 1650;
      if (age >= 1) loot = null;
      else {
        c.save();
        // Offset the yield from the central toast and from the animated tool.
        const side = dir > 0 ? -1 : 1;
        const extent = loot.gains.length * 41;
        c.translate(px + side * (52 + extent), py - 10 - 38 * age);
        c.globalAlpha = Math.min(1, age * 7, (1 - age) * 5);
        c.font = "bold 19px 'Be Vietnam Pro', sans-serif";
        c.textAlign = "left";
        c.lineWidth = 2;
        const stride = 82;
        for (const [i, [key, n]] of loot.gains.entries()) {
          const img = asset("goods/" + key);
          const left = stride * (i - loot.gains.length / 2);
          c.beginPath();
          c.roundRect(left, -38, 78, 37, 13);
          c.strokeStyle = "#7b4925";
          c.fillStyle = "#fff2bf";
          c.fill();
          c.stroke();
          if (img.naturalWidth) c.drawImage(img, left + 1, -36, 34, 34);
          c.fillStyle = "#30511e";
          c.fillText("+" + n, left + 35, -12, 40);
        }
        c.restore();
      }
    }
    if (settings.dust ?? q > 1) {
      // Butterflies glide in small arcs among the flowers.
      for (let i = 0; i < 7; i++) {
        const a = t / 1400 + i * 2.3;
        c.save();
        c.translate(
          left + (((i * 0.377) % 1) * w) / scale + Math.cos(a) * 43,
          top + (((i + 0.5) / 7) * h) / scale + Math.sin(a * 1.3) * 24,
        );
        c.rotate(0.42 * Math.cos(a));
        c.scale(0.18 + 0.82 * Math.abs(Math.sin(t / 92 + i)), 1);
        for (const side of [-1, 1]) {
          c.fillStyle = i % 2 ? "#fba62b" : "#fff6ab";
          c.strokeStyle = "#8c542d";
          c.lineWidth = 1;
          c.beginPath();
          c.ellipse(side * 3, -2, 3.3, 5, side * 0.6, 0, 7);
          c.fill();
          c.stroke();
          c.beginPath();
          c.ellipse(side * 2, 1, 2.5, 2.8, 0, 0, 7);
          c.fill();
        }
        c.restore();
      }
      c.fillStyle = "#fff7b099";
      for (let i = 0; i < 60; i++)
        c.fillRect(
          left + ((i * 199 + t * 0.025) % (w / scale)),
          top + ((i * 151) % (h / scale)) + 12 * Math.sin(i + t * 0.002),
          3,
          3,
        );
    }
    if (settings.light ?? q > 0)
      dusk(c, t, clock, left, top, w / scale + 2, h / scale + 2, sprites);
    if (
      !estate.planning &&
      q > 0 &&
      Math.cos((clock * Math.PI) / 360000) < 0.3
    ) {
      c.save();
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
      flock(c, t, w, h, true);
      c.restore();
    }
    const sky = season(clock);
    if (
      (settings.weather ?? q > 1) &&
      sky.phase === "active" &&
      sky.event.id === "storm"
    )
      storm(c, t, left, top, w / scale, h / scale, scale);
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
  estate.attach({
    walk,
    stop,
    position: () => [x, y],
    select: (i) => {
      near = "field";
      selected = i;
      refresh(near);
    },
    center: () => {
      pan = [0, 0];
    },
    reset: (a, b) => {
      stop();
      pan = [0, 0];
      back = false;
      pose = 0;
      x = a;
      y = b;
      [cx, cy] = project(x, y);
      fx = null;
      loot = null;
      near = "";
      selected = -1;
      z = zoom;
      refresh("");
    },
  });
  syncDisplay();
  return {
    visit,
    sail: () => {
      if (!estate.active && getPlayer()?.ride === 5) {
        stop();
        sail = performance.now();
      }
    },
    near: () => near,
    cell: () => selected,
    choose,
    work: (action, index, crop, gains) => {
      const at = performance.now();
      if (gains.length) loot = { at, gains };
      if (index == null || !estate.active) return;
      const [a, b] = project(...centerOf(estate.bed(index)));
      const [u, v] = project(x, y);
      dir = a > u ? 1 : -1;
      back = b < v;
      pose = at + 900;
      fx = { action, index, at, crop };
    },
  };
}
