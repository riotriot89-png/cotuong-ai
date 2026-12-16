import { tree } from "../shared/life";
import { bulkDecor, decor } from "../shared/orchard";
import { timing, jobAt, present } from "../shared/workers";
import {
  pondRecipe,
  fishTypes,
  villaPrice,
  season,
  protection,
} from "../shared/seasons";
import { groundWeather, storePanel } from "./seasons";
import { img, pictureButton, recipe as diagram, seedTray } from "./pictures";
import {
  unit as U,
  edge,
  offset,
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
export function grass(c, view) {
  const { width, height } = c.canvas;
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
      // Reuse a 4x4 quilt instead of allocating a canvas per distant tile.
      const id = (row & 3) * 4 + (col & 3);
      if (!terrainCache.has(id))
        terrainCache.set(id, terrain(col & 3, row & 3, true));
      c.drawImage(terrainCache.get(id), x, y, 256.6, 256.6);
    }
}
export function garden(c, o, t) {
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
  } else if (
    ["coop", "barn", "sty", "goatpen", "hutch", "duckpond"].includes(o.kind)
  ) {
    rect(
      c,
      x + 2,
      y + 2,
      U * w - 4,
      U * h - 4,
      o.kind === "duckpond" ? "#55bbb8" : "#bd993f88",
      "#876633",
    );
  }
}
function illustration(c, o, x, y, t, clock) {
  const { kind, turn } = o;
  const [w, h] = dimensions(o);
  const sizes = {
    palm: [126, 159],
    mango: [147, 151],
    house: [309, 226],
    cottage: o.upgraded ? [255, 249] : [249, 212],
    warehouse: o.level >= 3 ? [176, 176] : [178, 145],
    coop: [165, 143],
    barn: [222, 165],
    sty: [167, 123],
    goatpen: [184, 146],
    duckpond: [160, 130],
    hive: [104, 114],
    hutch: [130, 105],
    well: [112, 104],
    flowers: [75, 46],
    fence: [76, 48],
  };
  if (kind !== "pond" && kind !== "path") {
    const [width, height] = decor[kind]?.slice(4) || sizes[kind];
    c.save();
    c.translate(x, y);
    if (turn) c.scale(-1, 1);
    if (["peach", "apricot", "bamboo", "bougain", "orchid"].includes(kind))
      c.transform(1, 0, 0.028 * Math.sin(t / 900 + x), 1, 0, 0);
    if (kind === "fence") c.transform(1.42, 0.83, 0, 1, 0, 0);
    drawProp(
      c,
      {
        id:
          kind === "warehouse" && o.level >= 3
            ? "granary"
            : kind === "cottage" && o.upgraded
              ? "villa"
              : kind,
        x: 0,
        y: kind === "fence" ? 8 : Math.min(w, h) * 16,
        w: width,
        h: height,
      },
      t,
    );
    if (kind === "lantern") {
      const g = c.createRadialGradient(0, -45, 2, 0, -45, 65);
      g.addColorStop(0, "#ffb327aa");
      g.addColorStop(1, "#ffd15100");
      c.fillStyle = g;
      c.fillRect(-65, -110, 130, 130);
    }
    if (["peach", "apricot", "fountain"].includes(kind)) {
      c.fillStyle =
        kind === "peach"
          ? "#ffbad4"
          : kind === "apricot"
            ? "#ffe268"
            : "#dbffff";
      for (let j = 0; j < 6; j++) {
        const f = (t / 3100 + j * 0.17) % 1;
        c.beginPath();
        c.ellipse(
          Math.sin(j * 29 + f * 4) * 44,
          kind === "fountain" ? -15 - Math.sin(f * Math.PI) * 30 : -74 + 96 * f,
          3,
          1.9,
          j + f * 8,
          0,
          7,
        );
        c.fill();
      }
    }
    c.restore();
  }
  if (kind === "pond") {
    const pier = asset("pier");
    if (pier.naturalWidth) c.drawImage(pier, x - 95, y - 87, 95, 87);
    const fish = asset("goods/" + (o.species || "fish"));
    if (o.until && fish.naturalWidth)
      for (let i = 0; i < 3; i++) {
        const angle = t / 1440 + i * 2.1;
        c.save();
        c.translate(x + 17 + Math.sin(angle) * 60, y + Math.cos(angle) * 23);
        c.scale(Math.cos(angle) > 0 ? -1 : 1, 1);
        c.rotate(Math.sin(t / 170 + i) * 0.14);
        c.globalAlpha = 0.88;
        c.drawImage(fish, -19, -13, 38, 26);
        c.strokeStyle = "#c4fffb";
        c.lineWidth = 1.5;
        c.beginPath();
        c.ellipse(15, 6, 9 + Math.sin(angle) * 4, 3, 0, 0, 7);
        c.stroke();
        c.restore();
      }
  }
  const animal = {
    coop: "hen",
    barn: "cow",
    sty: "pig",
    goatpen: "goat",
    hutch: "rabbit",
    duckpond: "drake",
  }[kind];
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
        const width = { hen: 38, rabbit: 41, drake: 45 }[animal] || 67,
          phase = t / 1700 + i * 3 + (o.id || 0);
        c.save();
        c.translate(
          x + Math.sin(phase) * w * 14,
          y +
            32 +
            i * 9 +
            Math.cos(phase) * 9 -
            (animal === "rabbit"
              ? Math.pow(Math.max(0, Math.sin(phase * 10)), 2) * 13
              : 0),
        );
        c.scale(
          (Math.cos(phase) > 0 ? -1 : 1) *
            (["rabbit", "drake", "goat"].includes(animal) ? -1 : 1),
          1,
        );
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
  if (kind === "hive") {
    const bee = asset("bee");
    if (bee.naturalWidth)
      for (let i = 0; i < 5; i++) {
        const a = t / 730 + i * 1.24;
        c.save();
        c.translate(
          x + Math.sin(a) * 65,
          y - 74 + Math.sin(2 * a + i) * 23 + Math.cos(t / 70) * 3,
        );
        c.scale(Math.cos(a) > 0 ? 1 : -1, 1);
        c.drawImage(bee, -11, -10, 22, 20);
        c.restore();
      }
  }
  if (o.until) {
    const [item, , seconds] = pondRecipe(o) || production[kind],
      done = clock >= o.until;
    c.save();
    c.translate(
      x,
      y - (sizes[kind]?.[1] || 58) - 5 + (done ? Math.sin(t / 300) * 3 : 0),
    );
    c.fillStyle = "#fff2bd";
    c.strokeStyle = "#5a3825";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, 0, 23, 0, Math.PI * 2);
    c.fill();
    c.stroke();
    const img = asset("goods/" + item);
    if (img.naturalWidth) c.drawImage(img, -17, -17, 34, 34);
    c.lineWidth = 5;
    c.strokeStyle = done ? "#fff967" : "#4baf6a";
    c.beginPath();
    c.arc(
      0,
      0,
      22,
      -Math.PI / 2,
      -Math.PI / 2 +
        Math.PI *
          2 *
          Math.min(1, 1 - (o.until - clock) / (o.duration ?? seconds * 1000)),
    );
    c.stroke();
    c.restore();
  }
}
function button(cmd, label) {
  return '<button data-plan="' + cmd + '">' + label + "</button>";
}
// These small flourishes vanish on built tiles and while planning.
export function flourishes(c, t, stage, low, cells, landmarks, sprites) {
  const slot = [
    [20, 16],
    [19, 14],
    [13, 15],
    [19, 12],
    [11, 18],
  ].find(([x, y]) => !cells[(y + offset) * edge + x + offset]);
  const [tx, ty] = slot
    ? [slot[0] + offset + 0.5, slot[1] + offset + 0.5]
    : [low - 1, edge / 2];
  const height = [66, 103, 165, 210][stage];
  sprites.push([
    ...project(tx * U, ty * U),
    0,
    0,
    0,
    0,
    {
      id: "life/tree" + stage,
      w: height * [1.15, 0.86, 1.14, 1.32][stage],
      h: height,
    },
  ]);
  // Soft trails lead to the new animal pens, leaving all tiles buildable.
  const hub = edge / 2;
  for (const pen of landmarks) {
    if (!["duckpond", "hive", "hutch", "goatpen"].includes(pen.kind)) continue;
    const [X, Y] = centerOf(pen);
    const steps = Math.ceil(Math.hypot(X / U - hub, Y / U - hub) * 2);
    for (let j = 1; j < steps; j++) {
      const a =
        hub + 0.5 + ((X / U - hub - 0.5) * j) / steps + 0.42 * Math.sin(j / 4);
      const b =
        hub + 0.5 + ((Y / U - hub - 0.5) * j) / steps + 0.42 * Math.sin(j / 3);
      if (cells[Math.floor(b) * edge + Math.floor(a)]) continue;
      c.fillStyle = "#d8b96585";
      c.beginPath();
      c.ellipse(a * U, b * U, 27, 26, 0, 0, 7);
      c.fill();
      c.fillStyle = "#fff0b185";
      c.beginPath();
      c.ellipse(a * U, b * U, 13, 9, j, 0, 7);
      c.fill();
    }
  }
  for (const [id, oldX, oldY, size] of [
    ["scarecrow", 16, 22, 88],
    ["flowers", 11, 20, 65],
    ["flowers", 12, 20, 56],
    ["sunflower", 11, 17, 66],
    ["straw", 12, 16, 98],
    ["straw", 13, 16, 63],
    ["sunflower", 14, 15, 61],
    ["sunflower", 23, 12, 65],
    ["flowers", 24, 12, 68],
    ["flowers", 25, 13, 62],
    ["flowers", 22, 28, 66],
    ["sunflower", 21, 28, 67],
    ["flowers", 24, 28, 62],
    ["sunflower", 27, 20, 61],
    ["straw", 26, 22, 99],
    ["flowers", 26, 24, 70],
    ["sunflower", 11, 24, 60],
    ["flowers", 12, 25, 66],
    ["straw", 18, 12, 90],
    ["flowers", 19, 12, 62],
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
    const a = oldX + offset,
      b = oldY + offset;
    if (cells[b * edge + a]) continue;
    const [u, v] = project((a + 0.5) * U, (b + 0.55) * U);
    sprites.push([u, v, 0, 0, 0, 0, { id, w: size, h: size }]);
  }
  for (let i = 0; i < 3; i++) {
    const a = offset + 21.7 + Math.sin(t / 2800 + i * 0.51) * 1.15,
      b = offset + 18.9 + i * 0.24 + Math.sin(t / 710 + i) * 0.07;
    if (cells[Math.floor(b) * edge + Math.floor(a)]) continue;
    const [u, v] = project(a * U, b * U),
      size = i ? 24 : 38;
    sprites.push([u, v, 0, 0, 0, 0, { id: "duck", n: i, w: size, h: size }]);
  }
}

export function createEstate({ player, getOffers, now, go, send, toast }) {
  let land,
    cells,
    category = 0,
    crewPaths = [],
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
    $("title").textContent = active ? "Nông trại" : "Làng quê";
    bar.hidden = !player();
    if (!player()) return;
    bar.innerHTML = active
      ? pictureButton("plan", "village", "village", "Về làng") +
        pictureButton("plan", "build", "build", "Xây") +
        pictureButton("plan", "brush", "brush", "Làm ruộng")
      : pictureButton("plan", "enter", "enter", "Nông trại");
    panel.hidden = !mode;
    if (!mode) return;
    const end = button("done", "Xong");
    if (mode === "edit") {
      const item = draft || focus;
      const bulk = draft && !draft.id && bulkDecor(draft.kind);
      const count = draft?.count || 1;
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
              (!draft.id ? cost(catalog[draft.kind][3] * count) : "Vị trí mới"))
          : "") +
        "</span><div>" +
        (bulk
          ? button("less", "−") +
            "<b>×" +
            count +
            "</b>" +
            button("more", "+") +
            button("ten", "+10")
          : button("catalog", "Xây mới")) +
        (item
          ? button("rotate", "Xoay") +
            (focus && !draft
              ? button("move", "Dời") +
                (!["house", "bed", "cottage", "warehouse"].includes(focus.kind)
                  ? button("store", "Cất")
                  : "")
              : "")
          : "") +
        (draft
          ? button(
              "apply",
              bulk ? "Mua · " + cost(catalog[draft.kind][3] * count) : "Đặt",
            ) + button("cancel", "Hủy")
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
      const seed = crops[brush] ? brush : "sow";
      panel.innerHTML =
        "<span>" +
        chosen.size +
        " / 12" +
        (crops[brush] ? " · " + detail : "") +
        '</span><div class="brushbar">' +
        pictureButton("plan", "task-hoe", "hoe", "Cuốc") +
        pictureButton("plan", "seeds", seed, "Chọn giống") +
        pictureButton("plan", "task-water", "water", "Tưới") +
        pictureButton("plan", "task-harvest", "harvest", "Thu hoạch") +
        button("erase", "Bỏ chọn") +
        button("run", "Làm") +
        end +
        "</div>";
      panel
        .querySelector(
          '[data-plan="' + (crops[brush] ? "seeds" : "task-" + brush) + '"]',
        )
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
    crewPaths = present(p, now()).map((person) => {
      const wish = [
        "bed",
        "pond",
        "bed",
        "coop",
        "mango",
        "bed",
        "house",
        "warehouse",
      ][person.id];
      const matches = landmarks.filter((o) => o.kind === wish);
      const target =
        matches[person.id % matches.length] ||
        landmarks.find((o) => o.kind === "house");
      const ends = footprint(target)
        .flatMap(neighbors)
        .filter((n) => linked[n] >= 0 && n !== gate);
      let tile = ends[person.id % ends.length] ?? gate;
      const points = [];
      while (tile !== gate) {
        points.push(project(...textAt(tile)));
        tile = linked[tile];
      }
      points.push(project(...textAt(gate)));
      return { ...person, points };
    });
    if (["build", "relocate", "store", "expand"].includes(action)) {
      const next =
        (action === "build" || action === "relocate") &&
        draft?.repeat &&
        bulkDecor(draft.kind) &&
        land.pieces.find((o) => o.stored && o.kind === draft.kind);
      if (next) preview({ ...next, repeat: true });
      else draft = focus = null;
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
    if (picked && decor[picked.kind] && !passable(picked)) return;
    if (
      picked &&
      !decor[picked.kind] &&
      !["flowers", "fence", "path"].includes(picked.kind)
    ) {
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
    if (cmd.startsWith("find-")) {
      const o = landmarks.find((o) => o.id === Number(cmd.slice(5)));
      if (!o) return;
      document.querySelector("dialog").close();
      if (!active) switchMap(true);
      approach(o);
      return;
    }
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
      category = 0;
      brush = "hoe";
      chosen.clear();
      draft = focus = null;
      if (cmd === "build") {
        renderUI();
        go("catalog");
        return;
      }
    }
    if (cmd === "expand" || cmd === "catalog" || cmd === "seeds") {
      go(cmd);
      return;
    }
    if (
      ["more", "less", "ten"].includes(cmd) &&
      draft &&
      !draft.id &&
      bulkDecor(draft.kind)
    ) {
      draft.count = Math.max(
        1,
        Math.min(
          50,
          (draft.count || 1) + (cmd === "more" ? 1 : cmd === "ten" ? 10 : -1),
        ),
      );
      draft.repeat = draft.count > 1;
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
      send(id ? "relocate" : "build", {
        kind,
        id,
        x,
        y,
        turn,
        count: draft.count,
      });
    }
    if (cmd.startsWith("task-")) {
      if (crops[cmd.slice(5)]) document.querySelector("dialog").close();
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
    if (k === "seeds") return ["Chọn giống", seedTray(player(), true, now())];
    if (k === "catalog") {
      const stored = land.pieces.filter((o) => o.stored);
      const counts = new Map();
      for (const o of stored) counts.set(o.kind, (counts.get(o.kind) || 0) + 1);
      return [
        "Xây nông trại",
        "<p>" +
          land.size +
          " × " +
          land.size +
          " ô · " +
          cost(player().money) +
          '</p><div class="shelves">' +
          ["Xây dựng", "Cây cảnh", "Trang trí"]
            .map(
              (n, i) =>
                '<button data-plan="shelf-' +
                i +
                '" aria-pressed="' +
                (i === category) +
                '">' +
                n +
                "</button>",
            )
            .join("") +
          '</div><div class="blueprints">' +
          Object.entries(catalog)
            .filter(
              ([k]) =>
                category ===
                (decor[k] ? (Object.keys(decor).indexOf(k) < 8 ? 1 : 2) : 0),
            )
            .filter(
              ([id, a]) =>
                a[3] &&
                (!["cottage", "warehouse"].includes(id) ||
                  !landmarks.some((o) => o.kind === id)),
            )
            .map(([id, [name, w, h, price]]) =>
              button(
                "buy-" + id,
                '<img src="/' +
                  (id === "fence" ? "hud/fence" : id) +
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
            .filter(
              (o, i) =>
                !bulkDecor(o.kind) ||
                stored.findIndex((a) => a.kind === o.kind) === i,
            )
            .map((o) =>
              button(
                "reuse-" + o.id,
                "Đặt lại " +
                  catalog[o.kind][0] +
                  (bulkDecor(o.kind) ? " ×" + counts.get(o.kind) : "") +
                  " · Miễn phí",
              ),
            )
            .join(""),
      ];
    }
    if (k === "expand")
      return [
        "Mở đất",
        land.size === edge
          ? "<p>Bạn đã mở hết 9.216 ô.</p>"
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
      if (o.kind === "warehouse")
        return [
          "Kho nông sản",
          storePanel(player(), getOffers()) +
            '<button data-go="bag">Túi đồ</button>',
        ];
      if (o.kind === "cottage")
        return [
          o.upgraded ? "Nhà lầu" : "Nhà vườn",
          `<div class="production"><img src="/${o.upgraded ? "villa" : "cottage"}.webp" alt=""><b>✓ Chống bão ${o.upgraded ? "và ngập" : ""}</b></div>
        <button data-act="sleep">Nghỉ ngơi · 100 ⚡</button>` +
            (o.upgraded
              ? ""
              : button(
                  "upgrade-" + o.id,
                  '<img src="/villa.webp" alt=""> Chống ngập · ' +
                    cost(villaPrice),
                )),
        ];
      if (o.kind === "pond" && !o.until)
        return [
          "Thả cá",
          '<div class="stockfish">' +
            Object.entries(fishTypes)
              .map(
                ([id, [k, n, sec, amount, food]]) =>
                  "<article><b>" +
                  produce[k] +
                  "</b>" +
                  diagram(
                    { [food]: amount },
                    k,
                    o.upgraded ? Math.ceil(n * 1.5) : n,
                    timing(player(), now(), sec * 1000, "pond") / 1000,
                    player(),
                  ) +
                  (player().items[food] >= amount
                    ? button("stock-" + o.id + "-" + id, "Thả nuôi")
                    : "<button disabled>Thiếu " +
                      (amount - (player().items[food] || 0)) +
                      " kg</button>") +
                  "</article>",
              )
              .join("") +
            "</div>" +
            (o.upgraded
              ? ""
              : button("upgrade-" + o.id, "↑ 50% · " + cost(catalog.pond[3]))),
        ];
      const recipe = pondRecipe(o) || production[o.kind];
      if (!recipe)
        return [
          "Giếng nước",
          "<p>Giếng giúp giảm chi phí tưới từ 6 xuống 3 thể lực mỗi luống.</p>",
        ];
      const [item, num, seconds, feed, food = "corn"] = recipe;
      const total = o.upgraded ? Math.ceil(num * 1.5) : num;
      return [
        catalog[o.kind][0],
        '<div class="production"><img src="/' +
          o.kind +
          '.webp" alt="">' +
          diagram(
            feed ? { [food]: feed } : {},
            item,
            total,
            (o.duration ??
              timing(player(), now(), seconds * 1000, jobAt(o.kind))) / 1000,
            player(),
          ) +
          "</div>" +
          (o.until
            ? '<button data-act="pickup:' +
              o.id +
              '" data-end="' +
              o.until +
              '" data-label="Thu ' +
              produce[item].toLowerCase() +
              '"></button>'
            : button(
                "tend-" + o.id,
                feed
                  ? img("feed") + " Cho ăn"
                  : o.kind === "hive"
                    ? "Chăm ong"
                    : "Chăm cây",
              ) +
              (!o.upgraded
                ? button(
                    "upgrade-" + o.id,
                    "↑ " +
                      Math.ceil(num * 1.5) +
                      " " +
                      produce[item] +
                      " · " +
                      cost(catalog[o.kind][3]),
                  )
                : "")),
      ];
    }
  }
  function dispatch(cmd) {
    const modal = document.querySelector("dialog");
    if (cmd.startsWith("shelf-")) {
      category = Number(cmd.slice(6));
      go("catalog");
      return;
    }
    if (cmd === "raise-warehouse") {
      modal.close();
      if (!active) switchMap(true);
      controller.stop();
      mode = "edit";
      chosen.clear();
      preview({ kind: "warehouse" });
      return;
    }
    if (cmd.startsWith("stock-")) {
      const [, id, species] = cmd.split("-");
      send("tend", { id: Number(id), species });
      return;
    }
    if (cmd.startsWith("buy-") || cmd.startsWith("reuse-")) {
      modal.close();
      preview(
        cmd.startsWith("buy-")
          ? { kind: cmd.slice(4) }
          : {
              ...land.pieces.find((o) => o.id === Number(cmd.slice(6))),
              repeat: true,
            },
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
      [-80, -80, edge + 160, low + 80],
      [-80, high, edge + 160, low + 80],
      [-80, low, low + 80, land.size],
      [high, low, low + 80, land.size],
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
    const sky = season(clock);
    if (!mode && viewport.effects) groundWeather(c, clock, t, low, high, U);
    const showPests =
      !mode &&
      viewport.effects &&
      sky.phase === "active" &&
      sky.event.id === "pests";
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
        const kind = [
          "mango",
          "bamboo",
          "palm",
          "peach",
          "palm",
          "bamboo",
          "mango",
        ][Math.abs(i * 3 + a * 9 + b * 7) % 7];
        sprites.push([
          u,
          v,
          0,
          0,
          0,
          0,
          {
            id: kind,
            w: 106 + 14 * Math.cos(i * 23),
            h:
              (kind === "palm" || kind === "bamboo" ? 142 : 106) +
              14 * Math.cos(i * 23),
          },
        ]);
      }
    if (!mode)
      flourishes(c, t, tree(player(), clock), low, cells, landmarks, sprites);
    if (!mode)
      for (const { id, until, points } of crewPaths) {
        if (until <= clock) continue;
        const span = points.length - 1;
        const phase = ((until - clock) / 680 + id * 2) % (2 * span + 8);
        const pos = Math.max(
          0,
          Math.min(span, phase - 3, span * 2 + 4 - phase),
        );
        const i = Math.floor(pos),
          a = points[i],
          b = points[Math.min(span, i + 1)],
          f = pos - i;
        const u = a[0] + (b[0] - a[0]) * f,
          v = a[1] + (b[1] - a[1]) * f;
        const d = (b[0] - a[0]) * (phase > span + 3 ? -1 : 1);
        sprites.push([
          u + ((id % 3) - 1) * 12,
          v + 7,
          0,
          0,
          0,
          0,
          { helper: true, id, d, moving: pos > 0 && pos < span },
        ]);
      }
    const nearTile = tile(x, y),
      adjacent = neighbors(nearTile)
        .map((n) => cells[n])
        .filter(
          (o) => o && !decor[o.kind] && !passable(o) && o.kind !== "fence",
        );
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
        if (showPests && plotsNow[o.cell].stage === 3)
          sprites.push([
            u,
            v,
            0,
            0,
            0,
            0,
            { infested: true, idx: o.cell, safe: !!protection(player(), sky) },
          ]);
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
    animalMap() {
      if (!land || !player()) return "";
      const pens = landmarks.filter((o) =>
        [
          "hutch",
          "duckpond",
          "goatpen",
          "hive",
          "coop",
          "barn",
          "sty",
          "pond",
          "warehouse",
          "cottage",
        ].includes(o.kind),
      );
      return (
        '<div class="destinations pens">' +
        pens
          .map((o) => {
            const id = {
              hutch: "rabbit",
              duckpond: "drake",
              goatpen: "goat",
              hive: "bee",
              coop: "hen",
              barn: "cow",
              sty: "pig",
              pond: "hud/catch",
              warehouse: "warehouse",
              cottage: "cottage",
            }[o.kind];
            return (
              '<button data-plan="find-' +
              o.id +
              '" title="' +
              catalog[o.kind][0] +
              '"><img alt="' +
              catalog[o.kind][0] +
              '" src="/' +
              id +
              '.webp">' +
              (o.until ? (o.until <= now() ? "✓" : "◷") : "") +
              "</button>"
            );
          })
          .join("") +
        "</div>"
      );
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
