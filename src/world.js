import { centerOf } from "../shared/land";
import {
  drawTool,
  beds,
  bedAt,
  sites,
  props,
  allowed,
  route,
  groundLayer,
  drawProp,
  drawBed,
  herd,
  pens,
  project,
  unproject,
} from "./farm";
import { plots, priority } from "../shared/rice";
export { sites };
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
export function scene({ go, getPlayer, refresh, now, estate }) {
  const cv = $("#world"),
    c = cv.getContext("2d", { alpha: false }),
    stick = $("#stick");
  let x = 800,
    y = 440,
    [cx, cy] = project(x, y),
    selected = -1,
    fx,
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
  function walk(tx, ty, key, index = -1) {
    const path = estate.active
      ? estate.path(x, y, tx, ty)
      : route(x, y, tx, ty);
    target = { path, key, index, tx, ty };
    pan = [0, 0];
  }
  function choose(index) {
    if (index >= beds.length && !estate.active) estate.switchMap(true);
    if (estate.active) return estate.approach(estate.bed(index));
    if (selected === index && near === "field") {
      go("field");
      return;
    }
    const [a, b] = beds[index];
    walk(a, b - 80, "field", index);
  }
  function visit(k) {
    if (k === "field") {
      choose(priority(getPlayer() || {}, now()));
      return;
    }
    if (estate.active) {
      if (k === "home") return estate.approach(estate.home());
      estate.switchMap(false);
    }
    if (near === k) go(k);
    else walk(...sites[k].slice(0, 2), k);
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
      const cell = bedAt(a, b);
      const building = props.find((o) => {
        const [px, py] = project(o.x, o.y);
        return (
          o.key && Math.abs(u - px) < o.w * 0.44 && v <= py && v > py - o.h
        );
      });
      if (cell >= 0) choose(cell);
      else if (building) visit(building.key);
      else if (
        pens.some(([l, t, r, d]) => a >= l && a <= r && b >= t && b <= d)
      ) {
        if (a < 400) walk(344, 648, "pig");
        else visit("pen");
      } else if (b > 810 && a > 1020 && a < 1450) visit("dock");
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
    scale = Math.max(
      w / 2400,
      h / 1500,
      0.6,
      (Math.min(w, h) < 560 ? 0.73 : 0.94) * z,
    );
    let dx =
        axis[0] +
        (keys.d || keys.arrowright || 0) -
        (keys.a || keys.arrowleft || 0),
      dy =
        axis[1] +
        (keys.s || keys.arrowdown || 0) -
        (keys.w || keys.arrowup || 0);
    let move = !!(dx || dy);
    if (move) {
      target = null;
      const [a, b] = unproject(dx, dy);
      const speed = (dt * 244) / Math.max(1, Math.hypot(a, b));
      const canWalk = estate.active ? estate.walkable : allowed;
      if (canWalk(x + a * speed, y)) x += a * speed;
      if (canWalk(x, y + b * speed)) y += b * speed;
      if (dx) dir = Math.sign(dx);
      pan = [0, 0];
    }
    if (target) {
      let remaining = dt * 255;
      while (remaining > 0 && target.path.length) {
        const [a, b] = target.path.at(-1),
          d = Math.hypot(a - x, b - y);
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
    const [px, py] = project(x, y);
    const range = estate.active ? 2900 : 360;
    cx += (px + clamp(pan[0], -range, range) - cx) * Math.min(1, dt * 10);
    cy += (py + clamp(pan[1], -range, range) - cy) * Math.min(1, dt * 10);
    if (estate.active) {
      const [a, b] = unproject(cx, cy);
      [cx, cy] = project(clamp(a, 0, 2880), clamp(b, 0, 2880));
    }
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
    const clock = now(),
      cells = plots(p || {});
    const sprites = [];
    if (estate.active) {
      const current = estate.draw(c, t, clock, x, y, fx, sprites, {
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
      herd(c, t, q > 0);
      const dist = (i) => Math.hypot(x - beds[i][0], y - beds[i][1]);
      const closest = beds.findIndex((_, i) => dist(i) < 101);
      const newCell =
        selected >= 0 && dist(selected) < 121 ? selected : closest;
      let next = newCell >= 0 ? "field" : "";
      for (const [k, [a, b]] of Object.entries(sites)) {
        const el = pins[k],
          [u, v] = project(a, b);
        const ax = (u - left) * scale,
          ay = (v - top) * scale;
        el.style.display =
          k === "field" || ax < 45 || ax > w - 45 || ay < 105 || ay > h - 95
            ? "none"
            : "";
        el.style.left = clamp(ax, 74, w - 74) + "px";
        el.style.top = ay + 10 + "px";
        if (k !== "field" && Math.hypot(x - a, y - b) < 84) next = k;
        el.classList.toggle("near", next === k);
      }
      if (next !== near || selected !== newCell) {
        selected = newCell;
        near = next;
        refresh(near);
      }
      for (let i = 0; i < 6; i++)
        drawBed(c, i, cells[i], clock, t, selected === i, fx);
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
      for (let n = 0; n < (settings.npc ?? q + 1); n++) {
        const [a, b] = project(
          765 + Math.sin(t / 6300 + n * 11) * 402,
          434 + (n % 3) * 10,
        );
        sprites.push([
          a,
          b,
          0.65,
          n % 4,
          1 + (Math.floor(t / 145 + n) % 8),
          Math.sign(Math.cos(t / 6300 + n * 11)) || 1,
        ]);
      }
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
    const tip = py - 101 + Math.sin(t / 280) * 3;
    c.moveTo(px, tip);
    c.lineTo(px - 9, tip - 11);
    c.lineTo(px + 9, tip - 11);
    c.closePath();
    c.fill();
    c.stroke();
    if (settings.dust ?? q > 1) {
      c.fillStyle = "#fff7b099";
      for (let i = 0; i < 60; i++)
        c.fillRect(
          left + ((i * 199 + t * 0.025) % 1536),
          top + ((i * 151) % 900) + 12 * Math.sin(i + t * 0.002),
          3,
          3,
        );
    }
    if (settings.light ?? q > 0) {
      c.fillStyle =
        "rgba(27,36,91," +
        Math.max(0, 0.33 * Math.cos((clock / 720000) * 2 * Math.PI)) +
        ")";
      c.fillRect(left, top, w / scale + 2, h / scale + 2);
    }
    if ((settings.weather ?? q > 1) && Math.floor(clock / 90000) % 7 === 0) {
      c.fillStyle = "#deefff99";
      for (let i = 0; i < 350; i++)
        c.fillRect(
          left + ((i * 163) % 1536),
          top + ((i * 113 + t * 0.6) % 1024),
          1,
          13,
        );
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
      x = a;
      y = b;
      [cx, cy] = project(x, y);
      fx = null;
      near = "";
      selected = -1;
      z = zoom = 1;
      refresh("");
    },
  });
  syncDisplay();
  return {
    visit,
    near: () => near,
    cell: () => selected,
    choose,
    work: (action, index, crop) => {
      const at = performance.now();
      pose = at + 900;
      if (index != null && (estate.active || beds[index]))
        dir =
          project(
            ...(estate.active ? centerOf(estate.bed(index)) : beds[index]),
          )[0] > project(x, y)[0]
            ? 1
            : -1;
      if (index != null && (estate.active || beds[index]))
        fx = { action, index, at, crop };
    },
  };
}
