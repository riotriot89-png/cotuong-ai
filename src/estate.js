import {
  unit as U,
  edge,
  gate,
  inside,
  dimensions,
  grid,
  flood,
  passable,
  footprint,
  centerOf,
  neighbors,
  initialLand,
  catalog,
  placementError,
  production,
  produce,
  expansion,
} from "../shared/land";
import { plots, tasks, crops } from "../shared/rice";
import { project, unproject, drawBed, drawProp, asset, terrain } from "./farm";
import "./estate.css";
const $ = (id) => document.getElementById(id);
const cost = (n) => n.toLocaleString("vi-VN") + " Xu";
const textAt = (n) => [
  ((n % edge) + 0.5) * U,
  (Math.floor(n / edge) + 0.5) * U,
];
function tile(x, y) {
  const a = Math.floor(x / U),
    b = Math.floor(y / U);
  return inside(edge, a, b) ? b * edge + a : -1;
}
function rect(c, x, y, w, h, fill, line) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
  if (line) {
    c.strokeStyle = line;
    c.lineWidth = 2;
    c.strokeRect(x, y, w, h);
  }
}
const terrainCache = new Map();
function grass(c, view) {
  const { width, height } = c.canvas,
    visible = new Set();
  const mid = unproject(
    (width / 2 - view.e) / (view.a / 0.86),
    (height / 2 - view.f) / (view.d / 0.5),
  );
  const range =
    Math.ceil((width / 1.72 + height / 2) / (view.a / 0.86) / 256) + 1;
  const ix = Math.floor(mid[0] / 256),
    iy = Math.floor(mid[1] / 256);
  for (let row = iy - range; row <= iy + range; row++)
    for (let col = ix - range; col <= ix + range; col++) {
      const x = col * 256,
        y = row * 256;
      const u = view.a * (x + 128) + view.c * (y + 128) + view.e,
        v = view.b * (x + 128) + view.d * (y + 128) + view.f;
      if (
        u < -256 * view.a ||
        v < -256 * view.b ||
        u > width + 256 * view.a ||
        v > height + 256 * view.b
      )
        continue;
      const id = row * 1000 + col;
      visible.add(id);
      if (!terrainCache.has(id)) terrainCache.set(id, terrain(col, row, true));
      c.drawImage(terrainCache.get(id), x, y, 256.6, 256.6);
    }
  for (const k of terrainCache.keys())
    if (!visible.has(k)) terrainCache.delete(k);
}
function garden(c, o, t) {
  const [w, h] = dimensions(o),
    x = o.x * U,
    y = o.y * U;
  if (o.kind === "path") {
    rect(c, x, y, U + 0.5, U + 0.5, "#bd975d");
    for (let j = 0; j < 3; j++)
      for (let k = 0; k < 2; k++) {
        const X = x + k * 36 + 1,
          Y = y + j * 24 + 1;
        c.beginPath();
        c.roundRect(X, Y, 34, 22, 5);
        c.fillStyle = "#8b6947";
        c.fill();
        c.beginPath();
        c.roundRect(X, Y, 33, 20, 4);
        c.fillStyle = ["#efc688", "#d7ad77", "#f6d99d", "#e2bd88"][
          (o.x + k + 3 * j) % 4
        ];
        c.fill();
        rect(c, X + 4, Y + 1, 23, 1, "#fff0bf");
        rect(c, X + 6 + ((o.x * k + j) % 8), Y + 10, 6, 2, "#b479464a");
      }
  } else if (o.kind === "pond") {
    rect(c, x, y, U * w, U * h, "#9b713b", "#633719");
    rect(c, x + 7, y + 7, U * w - 14, U * h - 14, "#43ab9e", "#97d6b3");
    for (let i = 0; i < 18; i++)
      rect(
        c,
        x + 13 + ((i * 37) % (w * U - 48)) + Math.sin(t / 790 + i) * 6,
        y + 20 + ((i * 59) % (h * U - 40)),
        18,
        2,
        "#bcfff1a8",
      );
    for (let i = 0; i < 3; i++) {
      c.fillStyle = i ? "#227877" : "#ffb445";
      c.beginPath();
      c.ellipse(
        x + w * U * 0.5 + Math.sin(t / 2100 + i) * 39,
        y + 40 + i * 27,
        12,
        5,
        Math.cos(t / 850 + i),
        0,
        7,
      );
      c.fill();
    }
  } else if (["coop", "barn", "sty"].includes(o.kind)) {
    rect(c, x + 2, y + 2, U * w - 4, U * h - 4, "#bd993f88", "#876633");
  }
}
function illustration(c, o, x, y, t, clock) {
  const { kind, turn } = o;
  const [w, h] = dimensions(o);
  const sizes = {
    palm: [126, 159],
    mango: [147, 151],
    house: [309, 226],
    coop: [165, 143],
    barn: [222, 165],
    sty: [167, 123],
    well: [112, 104],
    flowers: [75, 46],
    fence: [76, 48],
  };
  if (kind !== "pond" && kind !== "path") {
    const [width, height] = sizes[kind];
    c.save();
    c.translate(x, y);
    if (turn) c.scale(-1, 1);
    if (kind === "fence") c.transform(1.42, 0.83, 0, 1, 0, 0);
    drawProp(
      c,
      {
        id: kind,
        x: 0,
        y: kind === "fence" ? 8 : Math.min(w, h) * 16,
        w: width,
        h: height,
      },
      t,
    );
    c.restore();
  }
  const animal = { coop: "hen", barn: "cow", sty: "pig" }[kind];
  if (animal) {
    const img = asset(animal);
    const rail = (from, to) => {
      const d = to[0] - from[0],
        v = to[1] - from[1],
        count = Math.ceil(Math.abs(d) / 45);
      c.lineCap = "round";
      for (const h of [6, 20])
        for (const [color, weight, dy] of [
          ["#734322", 6, 2],
          ["#edac5e", 4, 0],
        ]) {
          c.strokeStyle = color;
          c.lineWidth = weight;
          c.beginPath();
          c.moveTo(from[0], from[1] - h + dy);
          c.lineTo(to[0], to[1] - h + dy);
          c.stroke();
        }
      for (let j = 0; j <= count; j++) {
        const X = from[0] + (j * d) / count,
          Y = from[1] + (j * v) / count;
        rect(c, X - 4, Y - 26, 8, 29, "#864426");
        rect(c, X - 3, Y - 26, 5, 26, "#d7944c");
        rect(c, X - 4, Y - 27, 8, 3, "#ffdc85");
      }
    };
    const L = project((-w * U) / 2, (h * U) / 2),
      F = project((w * U) / 2, (h * U) / 2),
      R = project((w * U) / 2, (-h * U) / 2);

    if (img.naturalWidth)
      for (let i = 0; i < 2; i++) {
        const width = animal === "hen" ? 38 : 67,
          phase = t / 1700 + i * 3 + (o.id || 0);
        c.save();
        c.translate(
          x + Math.sin(phase) * w * 14,
          y + 32 + i * 9 + Math.cos(phase) * 9,
        );
        c.scale(Math.cos(phase) > 0 ? -1 : 1, 1);
        c.rotate(Math.sin(t / 120 + i) * 0.05);
        c.drawImage(img, -width / 2, -width * 0.84, width, width * 0.84);
        c.restore();
      }
    c.save();
    c.translate(x, y);
    rail(L, F);
    rail(F, R);
    c.restore();
  }
  if (o.until) {
    const done = o.until <= clock;
    c.fillStyle = done ? "#983729" : "#392534";
    c.fillRect(x - 25, y - 50, 50, 23);
    c.fillStyle = "#fff0bb";
    c.font = "bold 15px sans-serif";
    c.textAlign = "center";
    c.fillText(
      done ? "Thu" : Math.ceil((o.until - clock) / 1000) + "s",
      x,
      y - 33,
    );
  }
}
function button(cmd, label) {
  return '<button data-plan="' + cmd + '">' + label + "</button>";
}
export function createEstate({ player, now, go, send, toast }) {
  let land,
    cells,
    owner,
    active = false,
    mode = "",
    draft = null,
    focus,
    problem = "",
    brush = "",
    chosen = new Set(),
    hits = [],
    landmarks = [],
    selection,
    nearObj,
    linked;
  const bar = $("plans"),
    panel = $("workbench");
  function renderUI() {
    document.body.classList.toggle("estate", active);
    document.body.classList.toggle("planning", !!mode);
    $("title").textContent = active ? "Nông trại" : "Làng An Bình";
    bar.hidden = !player();
    if (!player()) return;
    bar.innerHTML = active
      ? button("village", "Về làng") +
        button("build", "Xây") +
        button("brush", "Làm ruộng")
      : button("enter", "Nông trại");
    panel.hidden = !mode;
    if (!mode) return;
    const end = button("done", "Xong");
    if (mode === "edit") {
      const item = draft || focus;
      const label = item
        ? item.kind === "bed" && item.cell != null
          ? "Luống " + (item.cell + 1)
          : catalog[item.kind][0]
        : "Chọn công trình để sửa";
      panel.innerHTML =
        "<span>" +
        label +
        (draft
          ? " · " +
            (problem ||
              (!draft.id ? cost(catalog[draft.kind][3]) : "Vị trí mới"))
          : "") +
        "</span><div>" +
        button("catalog", "Xây mới") +
        (item
          ? button("rotate", "Xoay") +
            (focus && !draft
              ? button("move", "Dời") +
                (!["house", "bed"].includes(focus.kind)
                  ? button("store", "Cất")
                  : "")
              : "")
          : "") +
        (draft
          ? button("apply", "Đặt") + button("cancel", "Hủy")
          : button("expand", "Mở đất")) +
        end +
        "</div>";
      if (draft)
        $("workbench").querySelector("[data-plan=apply]").disabled = !!problem;
    } else {
      const total = chosen.size * (crops[brush]?.cost || 0);
      const detail =
        brush === "paddy"
          ? chosen.size + " / " + player().items.seed + " túi"
          : total
            ? cost(total)
            : "tối đa 12";
      panel.innerHTML =
        "<span>Quét qua các luống · " +
        chosen.size +
        " luống · " +
        detail +
        "</span><div>" +
        ["hoe", "paddy", "corn", "tomato", "water", "harvest"]
          .map((k, i) =>
            button(
              "task-" + k,
              ["Cuốc", "Lúa", "Bắp", "Cà chua", "Tưới", "Thu"][i],
            ),
          )
          .join("") +
        button("erase", "Bỏ chọn") +
        button("run", "Làm") +
        end +
        "</div>";
      panel
        .querySelector("[data-plan=task-" + brush + "]")
        .classList.add("current");
      panel.querySelector("[data-plan=run]").disabled = !chosen.size;
    }
  }
  function sync(p, action) {
    if (!p) {
      owner = null;
      land = null;
      if (active) switchMap(false);
      renderUI();
      return;
    }
    if (owner !== p.id) {
      owner = p.id;
      land = null;
      mode = "";
      focus = draft = null;
      chosen.clear();
    }
    land = p.land || initialLand();
    cells = grid(land);
    linked = flood(land.size, cells);
    landmarks = land.pieces.filter((o) => !o.stored);
    if (["build", "relocate", "store", "expand"].includes(action)) {
      draft = focus = null;
      selection = null;
    }
    if (action === "sweep") chosen.clear();
    if (action === "state" && active) {
      controller.stop();
      chosen.clear();
    }
    if (draft) problem = placementError(land, draft);
    if (active && !walkable(...controller.position()))
      controller.reset(...textAt(gate));
    renderUI();
  }
  let controller;
  function switchMap(on) {
    active = !!(on && land);
    if (!active) terrainCache.clear();
    mode = "";
    selection = nearObj = focus = draft = null;
    chosen.clear();
    controller.reset(...(active ? textAt(gate) : [800, 440]));
    renderUI();
  }
  function walkable(x, y) {
    const n = tile(x, y);
    return n >= 0 && linked[n] !== -1 && passable(cells[n]);
  }
  function path(x, y, tx, ty) {
    const start = tile(x, y),
      end = tile(tx, ty);
    if (start < 0 || end < 0) return [];
    const prev = flood(land.size, cells, start),
      steps = [];
    if (prev[end] < 0) return [];
    for (let i = end; i !== start; i = prev[i]) steps.push(textAt(i));
    steps.push(textAt(start));
    return steps;
  }
  function approach(o) {
    const [x, y] = controller.position(),
      start = tile(x, y),
      prev = flood(land.size, cells, start);
    const around = footprint(o)
      .flatMap(neighbors)
      .filter((i) => prev[i] >= 0);
    if (around.includes(start)) {
      interact(o);
      return;
    }
    const d = (i) => Math.hypot(textAt(i)[0] - x, textAt(i)[1] - y);
    around.sort((a, b) => d(a) - d(b));
    if (!around.length) return toast("Không có đường tới đây");
    selection = o.id;
    controller.walk(...textAt(around[0]), "arrive", o.cell ?? -1);
  }
  function interact(o) {
    selection = o.id;
    nearObj = o;
    if (o.kind === "bed") {
      controller.select(o.cell);
      go("field");
    } else if (o.kind === "house") go("home");
    else go("produce");
  }
  function tap(x, y, u, v) {
    const n = tile(x, y),
      o = cells[n];
    if (mode === "brush") {
      paint(x, y);
      return;
    }
    if (mode === "edit") {
      if (draft) {
        const [w, h] = dimensions(draft);
        draft.x = Math.floor(x / U) - Math.floor(w / 2);
        draft.y = Math.floor(y / U) - Math.floor(h / 2);
        problem = placementError(land, draft);
      } else
        focus =
          o ||
          hits.find((a) => Math.abs(a.u - u) < a.w && v <= a.v && v > a.v - a.h)
            ?.o ||
          null;
      renderUI();
      return;
    }
    const hit = hits.find(
      (a) => Math.abs(a.u - u) < a.w && v <= a.v && v > a.v - a.h,
    )?.o;
    const picked = o && !passable(o) ? o : hit;
    if (picked && !["flowers", "fence", "path"].includes(picked.kind)) {
      approach(picked);
      return;
    }
    if (walkable(x, y)) {
      selection = null;
      controller.walk(...textAt(n));
    } else if (
      n < 0 ||
      !inside(land.size, Math.floor(x / U), Math.floor(y / U))
    )
      toast("Đất chưa mở · Chọn Xây rồi Mở đất");
  }
  function paint(x, y) {
    const o = cells[tile(x, y)];
    if (o?.kind !== "bed" || chosen.has(o.cell) || chosen.size >= 12) return;
    const crop = plots(player())[o.cell];
    const task = crops[brush] ? "sow" : brush;
    if (
      tasks[crop.stage] !== task ||
      (task === "harvest" && crop.ready > now())
    )
      return;
    chosen.add(o.cell);
    renderUI();
  }
  function preview(item) {
    const [x, y] = controller.position();
    draft = {
      x: Math.floor(x / U),
      y: Math.floor(y / U),
      turn: 0,
      ...item,
      stored: false,
    };
    problem = placementError(land, draft);
    if (!draft.id) problem = "Chạm đất để chọn chỗ";
    focus = null;
    renderUI();
  }
  function command(cmd) {
    if (cmd === "erase") {
      chosen.clear();
      renderUI();
      return;
    }
    if (cmd === "enter" || cmd === "village") {
      switchMap(cmd === "enter");
      return;
    }
    if (!active) return;
    if (cmd === "done") {
      mode = "";
      focus = draft = null;
      chosen.clear();
      controller.center();
    }
    if (cmd === "build" || cmd === "brush") {
      controller.stop();
      mode = cmd === "build" ? "edit" : "brush";
      brush = "hoe";
      chosen.clear();
      draft = focus = null;
      if (cmd === "build") {
        renderUI();
        go("catalog");
        return;
      }
    }
    if (cmd === "expand" || cmd === "catalog") {
      go(cmd);
      return;
    }
    if (cmd === "cancel") draft = focus = null;
    if (cmd === "move" && focus) preview(focus);
    if (cmd === "rotate" && (draft || focus)) {
      if (!draft) preview(focus);
      draft.turn = 1 - draft.turn;
      problem = placementError(land, draft);
    }
    if (cmd === "store" && focus) send("store", { id: focus.id });
    if (cmd === "apply" && draft && !problem) {
      const { x, y, kind, id, turn } = draft;
      send(id ? "relocate" : "build", { kind, id, x, y, turn });
    }
    if (cmd.startsWith("task-")) {
      brush = cmd.slice(5);
      chosen.clear();
    }
    if (cmd === "run" && chosen.size)
      send("sweep", {
        cells: [...chosen],
        task: crops[brush] ? "sow" : brush,
        crop: brush,
      });
    renderUI();
  }
  function menu(k) {
    if (k === "catalog") {
      const stored = land.pieces.filter((o) => o.stored);
      return [
        "Xây nông trại",
        "<p>" +
          land.size +
          " × " +
          land.size +
          " ô · " +
          cost(player().money) +
          '</p><div class="blueprints">' +
          Object.entries(catalog)
            .filter(([, a]) => a[3])
            .map(([id, [name, w, h, price]]) =>
              button(
                "buy-" + id,
                '<img src="/' +
                  id +
                  '.webp" alt=""><strong>' +
                  name +
                  "</strong><small>" +
                  w +
                  "×" +
                  h +
                  " · " +
                  cost(price) +
                  "</small>",
              ),
            )
            .join("") +
          '</div><div class="land-actions">' +
          button("edit", "Dời, xoay hoặc cất đồ") +
          button("expand", "Mở đất") +
          "</div>" +
          stored
            .map((o) =>
              button(
                "reuse-" + o.id,
                "Đặt lại " + catalog[o.kind][0] + " · Miễn phí",
              ),
            )
            .join(""),
      ];
    }
    if (k === "expand")
      return [
        "Mở đất",
        land.size === 40
          ? "<p>Bạn đã mở hết 1.600 ô.</p>"
          : "<p>Mở rộng từ " +
            land.size +
            " × " +
            land.size +
            " lên " +
            (land.size + 4) +
            " × " +
            (land.size + 4) +
            " ô ở bốn phía.</p>" +
            button("confirm", "Mở đất · " + cost(expansion(land.size))),
      ];
    if (k === "produce" && nearObj) {
      const o = land.pieces.find((p) => p.id === nearObj.id);
      if (!o) return;
      const recipe = production[o.kind];
      if (!recipe)
        return [
          "Giếng nước",
          "<p>Giếng giúp giảm chi phí tưới từ 6 xuống 3 thể lực mỗi luống.</p>",
        ];
      const [item, num, seconds, feed] = recipe;
      return [
        catalog[o.kind][0],
        "<p>Thu " +
          (o.upgraded ? Math.ceil(num * 1.5) : num) +
          " " +
          produce[item].toLowerCase() +
          " sau " +
          seconds +
          " giây. Mỗi lượt dùng 5 thể lực.</p>" +
          (o.until
            ? '<button data-act="pickup:' +
              o.id +
              '" data-end="' +
              o.until +
              '" data-label="Thu sản phẩm">Thu sản phẩm</button>'
            : button(
                "tend-" + o.id,
                feed ? "Cho ăn · " + feed + " kg bắp" : "Chăm cây",
              ) +
              (!o.upgraded
                ? button(
                    "upgrade-" + o.id,
                    "Nâng sản lượng · " + cost(catalog[o.kind][3]),
                  )
                : "")),
      ];
    }
  }
  function dispatch(cmd) {
    const modal = document.querySelector("dialog");
    if (cmd.startsWith("buy-") || cmd.startsWith("reuse-")) {
      modal.close();
      preview(
        cmd.startsWith("buy-")
          ? { kind: cmd.slice(4) }
          : land.pieces.find((o) => o.id === Number(cmd.slice(6))),
      );
      return;
    }
    if (cmd === "edit") {
      modal.close();
      return;
    }
    if (cmd === "confirm") {
      send("expand");
      return;
    }
    if (cmd.startsWith("tend-") || cmd.startsWith("upgrade-")) {
      const [action, id] = cmd.split("-");
      send(action, { id: Number(id) });
      return;
    }
    command(cmd);
  }
  function draw(c, t, clock, x, y, fx, sprites, viewport) {
    const { left, top, width, height } = viewport;
    c.save();
    c.transform(0.86, 0.5, -0.86, 0.5, 0, 0);
    grass(c, c.getTransform());
    const low = (edge - land.size) / 2,
      high = edge - low;
    for (const [a, b, w, h] of [
      [-12, -12, 64, low + 12],
      [-12, high, 64, low + 12],
      [-12, low, low + 12, land.size],
      [high, low, low + 12, land.size],
    ])
      rect(c, a * U, b * U, w * U, h * U, "#193e3554");
    rect(
      c,
      low * U,
      low * U,
      land.size * U,
      land.size * U,
      "#ffff0000",
      "#fdec99",
    );
    if (mode === "edit") {
      c.lineWidth = 1.5;
      c.strokeStyle = "#fffaca80";
      c.beginPath();
      for (let i = low; i <= high; i++) {
        c.moveTo(i * U, low * U);
        c.lineTo(i * U, high * U);
        c.moveTo(low * U, i * U);
        c.lineTo(high * U, i * U);
      }
      c.stroke();
    }
    hits = [];
    for (let i = low - 1; i <= high; i++)
      for (const [a, b] of [
        [i, low - 1],
        [low - 1, i],
        [i, high],
        [high, i],
      ]) {
        const [u, v] = project((a + 0.5) * U, (b + 0.5) * U);
        if (
          u < left - 110 ||
          v < top ||
          u > left + width + 110 ||
          v > top + height + 185
        )
          continue;
        if ((i + 3 * b) % 4 === 1) continue;
        const kind = i % 3 === 0 ? "palm" : "mango";
        sprites.push([
          u,
          v,
          0,
          0,
          0,
          0,
          { id: kind, w: 124, h: kind === "palm" ? 158 : 105 },
        ]);
      }
    // These small flourishes vanish on built tiles and while planning.
    if (!mode) {
      for (const [id, a, b, size] of [
        ["scarecrow", 16, 22, 88],
        ["straw", 20, 17, 98],
        ["cart", 21, 16, 100],
        ["sunflower", 15, 19, 58],
        ["sunflower", 16, 19, 68],
        ["sunflower", 14, 19, 52],
        ["sunflower", 19, 16, 57],
        ["sunflower", 22, 18, 64],
        ["sunflower", 25, 21, 60],
        ["sunflower", 14, 23, 61],
        ["sunflower", 15, 23, 55],
        ["sunflower", 20, 26, 56],
        ["straw", 22, 25, 95],
        ["sunflower", 21, 25, 74],
        ["sunflower", 16, 26, 61],
        ["scarecrow", 22, 23, 90],
        ["sunflower", 23, 23, 65],
      ]) {
        if (cells[b * edge + a]) continue;
        const [u, v] = project((a + 0.5) * U, (b + 0.55) * U);
        sprites.push([u, v, 0, 0, 0, 0, { id, w: size, h: size }]);
      }
      for (let i = 0; i < 3; i++) {
        const a = 21.7 + Math.sin(t / 2800 + i * 0.51) * 1.15,
          b = 18.9 + i * 0.24 + Math.sin(t / 710 + i) * 0.07;
        if (cells[Math.floor(b) * edge + Math.floor(a)]) continue;
        const [u, v] = project(a * U, b * U),
          size = i ? 24 : 38;
        sprites.push([
          u,
          v,
          0,
          0,
          0,
          0,
          { id: "duck", n: i, w: size, h: size },
        ]);
      }
    }
    const nearTile = tile(x, y),
      adjacent = neighbors(nearTile)
        .map((n) => cells[n])
        .filter((o) => o && !passable(o) && o.kind !== "fence");
    nearObj = adjacent.find((o) => o.id === selection) || adjacent[0];
    const plotsNow = plots(player());
    for (const o of landmarks) {
      const [a, b] = centerOf(o),
        [u, v] = project(a, b);
      if (
        u < left - 200 ||
        v < top - 120 ||
        u > left + width + 200 ||
        v > top + height + 300
      )
        continue;
      const [w, h] = dimensions(o);
      if (o.kind === "bed" || o.kind === "house" || o.kind === "coop") {
        c.fillStyle = "#a97f353e";
        c.beginPath();
        c.roundRect(o.x * U - 9, o.y * U - 9, w * U + 18, h * U + 18, 23);
        c.fill();
      }
      garden(c, o, t);
      if (o.kind === "bed") {
        c.save();
        c.translate(a, b);
        c.scale(0.79, 0.99);
        drawBed(
          c,
          o.cell,
          plotsNow[o.cell],
          clock,
          t,
          chosen.has(o.cell) || (!mode && nearObj === o),
          fx,
          [0, 0],
        );
        c.restore();
      } else if (o.kind !== "path") {
        sprites.push([u, v, 0, 0, 0, 0, { piece: o }]);
        if (!passable(o) && o.kind !== "fence")
          hits.unshift({ u, v, w: w * 30, h: h * 48, o });
      }
      if (mode === "edit" && focus?.id === o.id)
        rect(c, o.x * U, o.y * U, w * U, h * U, "#ffdc5550", "#fff4b5");
    }
    if (draft) {
      const [w, h] = dimensions(draft);
      if (draft.kind === "path" || draft.kind === "pond") garden(c, draft, t);
      if (draft.kind === "bed") {
        c.save();
        c.translate(...centerOf(draft));
        c.scale(0.79, 0.99);
        drawBed(
          c,
          draft.cell ?? plotsNow.length,
          plotsNow[draft.cell] || { stage: 0 },
          clock,
          t,
          true,
          null,
          [0, 0],
        );
        c.restore();
      }
      rect(
        c,
        draft.x * U,
        draft.y * U,
        w * U,
        h * U,
        problem ? "#c8393977" : "#9cfa8a99",
        "#fff",
      );
    }
    c.restore();
    return {
      key: nearObj
        ? nearObj.kind === "bed"
          ? "field"
          : nearObj.kind === "house"
            ? "home"
            : "produce"
        : "",
      index: nearObj?.cell ?? -1,
    };
  }
  return {
    sync,
    menu,
    dispatch,
    arrive() {
      const o = landmarks.find((o) => o.id === selection);
      if (o) interact(o);
    },
    draw,
    tap,
    paint,
    walkable,
    path,
    switchMap,
    approach,
    attach: (c) => (controller = c),
    get active() {
      return active;
    },
    get planning() {
      return !!mode;
    },
    get brushing() {
      return mode === "brush";
    },
    get label() {
      return nearObj ? catalog[nearObj.kind][0] : "";
    },
    get draft() {
      return draft;
    },
    bed: (i) => landmarks.find((o) => o.cell === i),
    home: () => landmarks.find((o) => o.kind === "house"),
    illustration,
  };
}
