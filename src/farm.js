import { growth } from "../shared/rice.js";
export const sites = {
  market: [1112, 360, "Chợ quê", "Store"],
  exchange: [496, 360, "Chợ người chơi", "Coins"],
  dock: [1120, 808, "Bến giao hàng", "Anchor"],
  kitchen: [1744, 360, "Bếp làng", "House"],
  home: [null, null, "Nhà & xưởng", "House"],
  field: [null, null, "Ruộng của tôi", "Wheat"],
  pen: [null, null, "Chuồng trại", "Sprout"],
  fishing: [null, null, "Câu cá", "Fish"],
};
// Frame the village in small groves and keep the sightlines to the stalls open.
const groves = [
  ["palm", 135, 340, 152, 202],
  ["mango", 267, 270, 175, 166],
  ["bamboo", 365, 166, 155, 184],
  ["peach", 636, 219, 161, 160],
  ["bamboo", 891, 220, 149, 182],
  ["palm", 1294, 330, 159, 211],
  ["bamboo", 1452, 350, 132, 161],
  ["mango", 1480, 140, 182, 172],
  ["bamboo", 188, 723, 137, 166],
  ["palm", 84, 808, 156, 212],
  ["peach", 1362, 813, 153, 152],
  ["palm", 1475, 850, 142, 181],
  ["bougain", 955, 354, 86, 82],
  ["lotus", 382, 336, 69, 55],
  ["lantern", 586, 348, 65, 96],
  ["lantern", 1226, 342, 65, 96],
  ["bench", 851, 331, 110, 80],
  ["rose", 1282, 366, 68, 45],
  ["wheel", 492, 858, 138, 141],
  ["bamboo", 430, 830, 114, 145],
];
const canopy = [
  ["mango", 178, 167],
  ["bamboo", 149, 190],
  ["peach", 156, 158],
  ["palm", 148, 196],
  ["mango", 146, 139],
];
function grove(x, y, i) {
  const [id, w, h] = canopy[(i * 7 + Math.floor(i / 3)) % canopy.length];
  const scale = 0.85 + 0.18 * Math.sin(i * 47);
  prop(id, x, y, w * scale, h * scale, 0, 0);
}
const obstacles = [];
export const props = [];
function prop(id, x, y, w, h, bw, bh, key) {
  props.push({ id, x, y, w, h, key });
  if (bw) obstacles.push([x - bw / 2, y - bh, x + bw / 2, y + 4]);
}
prop("house", 496, 334, 332, 246, 246, 138, "exchange");
prop("vendor", 1112, 334, 223, 202, 220, 104, "market");
prop("market", 650, 684, 238, 172, 180, 88, "market");
prop("cart", 695, 333, 115, 98, 75, 39);
prop("straw", 755, 338, 75, 60, 0, 0);
prop("scarecrow", 932, 705, 86, 100, 0, 0);
prop("straw", 782, 760, 111, 90, 0, 0);
for (const [x, y, id] of [
  [536, 657, "sunflower"],
  [748, 665, "basket"],
  [797, 740, "rose"],
  [971, 741, "sunflower"],
  [460, 767, "bougain"],
  [1014, 745, "rose"],
  [550, 834, "lotus"],
  [1200, 789, "basket"],
]) {
  prop(id, x, y, 58, 52, 0, 0);
}
for (const [id, x, y, w, h] of groves) prop(id, x, y, w, h, w * 0.28, 24);
for (const [a, b, y] of [
  [338, 424, 378],
  [580, 737, 378],
  [946, 1034, 378],
  [1198, 1258, 378],
  [75, 308, 547],
  [1248, 1440, 550],
  [470, 855, 847],
]) {
  for (let x = a; x < b; x += 43) prop("fence", x, y, 46, 44, 43, 10);
}
// The eastern bank has a shared kitchen, garden and orchard.
prop("kitchen", 1744, 334, 257, 217, 190, 110, "kitchen");
prop("cart", 1584, 344, 118, 95, 78, 45, "kitchen");
prop("well", 1992, 330, 120, 114, 69, 45);
prop("hive", 2145, 665, 116, 110, 63, 40);
prop("goatpen", 2230, 301, 208, 160, 150, 85);
prop("flowers", 2090, 684, 94, 69, 42, 21);
prop("flowers", 2030, 684, 89, 64, 42, 21);
prop("flowers", 2205, 692, 90, 61, 42, 21);
for (let i = 0; i < 8; i++) {
  prop("sunflower", 1510 + i * 55, 741, 63, 64, 0, 0);
  prop("fence", 1510 + i * 43, 766, 46, 44, 43, 10);
}
for (let i = 0; i < 26; i++) {
  const x = -720 + i * 155 + Math.sin(i * 5) * 33;
  grove(x, 48 + Math.sin(i * 7) * 43, i);
  if (i % 3) grove(x - 63, -104 + Math.sin(i) * 45, i + 7);
}
for (let i = 0; i < 7; i++)
  for (const x of [-48, 2495]) grove(x, 110 + i * 122, 10 + i);
for (let i = 0; i < 4; i++) {
  prop("mango", 1920 + i * 137, 177, 163, 154, 42, 26);
  prop("palm", 1948 + i * 137, 584, 137, 183, 30, 20);
}
function river(x) {
  return 871 + 12 * Math.sin(x / 97) + 8 * Math.sin(x / 43);
}
export function allowed(x, y) {
  if (
    x < 20 ||
    y < 95 ||
    x > 2440 ||
    (y > river(x) - 6 && !(x > 1065 && x < 1175 && y < 946))
  )
    return false;

  return !obstacles.some(
    ([a, b, d, e]) => x > a - 6 && x < d + 6 && y > b - 4 && y < e + 4,
  );
}
// Search the walking grid only when the destination changes.
const cols = 312,
  rows = 128,
  free = new Uint8Array(cols * rows),
  prev = new Int32Array(free.length),
  queue = new Int32Array(free.length);
for (let i = 0; i < free.length; i++)
  free[i] = +allowed((i % cols) * 8, Math.floor(i / cols) * 8);
export function route(x, y, tx, ty) {
  const start = Math.round(y / 8) * cols + Math.round(x / 8);
  let head = 0,
    len = 1,
    best = start,
    dist = Infinity;
  prev.fill(-1);
  prev[start] = start;
  queue[0] = start;
  while (head < len) {
    const i = queue[head++],
      score = ((i % cols) * 8 - tx) ** 2 + (Math.floor(i / cols) * 8 - ty) ** 2;
    if (score < dist) {
      best = i;
      dist = score;
    }
    if (score <= 32) break;
    for (const d of [
      -1,
      1,
      -cols,
      cols,
      -cols - 1,
      -cols + 1,
      cols - 1,
      cols + 1,
    ]) {
      const j = i + d;
      if (!free[j] || prev[j] !== -1) continue;
      if (
        Math.abs(d) !== cols &&
        Math.abs(d) !== 1 &&
        (!free[i + Math.sign(d) * cols] || !free[j - Math.sign(d) * cols])
      )
        continue;
      prev[j] = i;
      queue[len++] = j;
    }
  }
  const path = [];
  for (let i = best; i !== start; i = prev[i])
    path.push([(i % cols) * 8, Math.floor(i / cols) * 8]);
  return path;
}
function rng(seed) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function ellipse(c, x, y, w, h, color, rot = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, rot, 0, 7);
  c.fill();
}
function stroke(c, x, y, a, b, color, width = 1) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(a, b);
  c.stroke();
}
function box(c, x, y, w, h, r, color) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function surface(w, h) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  return cv.getContext("2d");
}
export function terrain(cx, cy, privateFarm = false, distant = false) {
  const size = distant ? 128 : 256;
  const c = surface(size, size),
    r = rng(cx + cy * 13 + 82);
  const X = cx * 256,
    Y = cy * 256;
  c.scale(size / 256, size / 256);
  c.translate(-X, -Y);
  function ground(x, y) {
    if (privateFarm)
      return Math.sin(x / 47) + Math.sin(y / 74) > 0.6 ? "#a3c749" : "#8fbb49";
    const lane = Math.min(
      Math.abs(y - 440 - 10 * Math.sin(x / 122)) - 46,
      Math.abs(x - 1112 + 10 * Math.sin(y / 112)) - 48,
      Math.abs(x - 1744) - 38 + Math.max(0, y - 440),
      Math.abs(x - 490) - 37 + Math.max(0, y - 446, 280 - y),
    );
    const d =
      lane + 5 * Math.sin(y / 23 + x / 31) + 4 * Math.cos(y / 13 - x / 21);
    if (y > river(x))
      return y < river(x) + 9
        ? "#916035"
        : y < river(x) + 15
          ? "#84dac0"
          : y < river(x) + 52
            ? "#4ab9aa"
            : "#368e92";
    if (d < 0) return d < -10 ? "#efbd77" : "#dbac62";

    return d < 5
      ? "#b7c250"
      : Math.sin(x * 0.024 + y * 0.014) + Math.sin(y * 0.041 - x * 0.03) > 0.5
        ? "#a3c749"
        : "#8fbb49";
  }
  const step = distant ? 4 : 2;
  for (let y = Y; y < Y + 256; y += step)
    for (let x = X; x < X + 256; x += step) {
      c.fillStyle = ground(x, y);
      c.fillRect(x, y, step, step);
    }
  for (let i = 0; i < (distant ? 320 : 1250); i++) {
    const x = X + r() * 256,
      y = Y + r() * 256,
      kind = ground(x, y);
    if (!privateFarm && y > river(x)) {
      if (i % 9 === 0) ellipse(c, x, y, 3 + r() * 16, 1, "#bcffde40");
      continue;
    }
    if (kind === "#efbd77" || kind === "#dbac62") {
      ellipse(
        c,
        x,
        y,
        1 + r() * 7,
        r() * 2,
        r() < 0.5 ? "#ffdb9859" : "#ba76341c",
      );
      continue;
    }
    ellipse(
      c,
      x,
      y,
      2 + r() * 7,
      r() * 3,
      r() < 0.5 ? "#e7ea5729" : "#42702d25",
    );
    if (i % 5 === 0) {
      for (let j = -1; j <= 1; j++)
        stroke(
          c,
          x,
          y,
          x + j * 3,
          y - r() * 6 - 2,
          j === -1 ? "#d6e55b" : "#609b37",
          1.7,
        );
      if (i % 85 === 0) {
        ellipse(c, x, y - 4, 3, 2, i % 2 ? "#fff3bc" : "#f99750");
        ellipse(c, x, y - 5, 1, 1, "#ffbd35");
      }
    }
  }
  if (privateFarm) return c.canvas;
  // A continuous bank hides the raster edge even at reduced camera resolution.
  if (Y + 256 > 830 && Y < 940) {
    c.lineJoin = "round";
    for (const [dy, width, color] of [
      [7, 24, "#749842"],
      [11, 20, "#775032"],
      [12, 14, "#c68d52"],
      [17, 9, "#245e58"],
      [20, 9, "#6bd0b5"],
      [17, 2, "#d1f7d4"],
    ]) {
      c.beginPath();
      for (let x = X - 20; x < X + 280; x += 3) c.lineTo(x, river(x) + dy);
      c.strokeStyle = color;
      c.lineWidth = width;
      c.stroke();
    }
    for (let i = 0; i < 32; i++) {
      const x = X + r() * 256,
        y = river(x) - r() * 6;
      for (let j = -2; j <= 2; j++)
        stroke(
          c,
          x,
          y,
          x + j * 4,
          y - 4 - r() * 13,
          j % 2 ? "#649435" : "#b5d357",
          2,
        );
    }
  }
  for (let yy = Math.floor(Y / 24) * 24; yy < Y + 256; yy += 24)
    for (let xx = X; xx < X + 256; xx += 32) {
      const x = xx + 15,
        y = yy + 12;
      if (
        y > 807 ||
        (Math.abs(y - 440) > 31 &&
          Math.abs(x - 1112) > 31 &&
          !(
            y > 260 &&
            y < 440 &&
            (Math.abs(x - 490) < 21 || Math.abs(x - 1744) < 28)
          ))
      )
        continue;
      box(c, xx, yy, 31, 23, 5, "#8e7258");
      box(
        c,
        xx,
        yy,
        30,
        20,
        5,
        ["#c6b18a", "#e7cfa2", "#beaf94", "#e5bd86"][Math.floor(r() * 4)],
      );
      stroke(c, xx + 5, yy + 3, xx + 24, yy + 3, "#fff4cb80", 2);
    }
  return c.canvas;
}
const chunks = new Map(),
  assets = new Map();
export function asset(name) {
  if (!assets.has(name)) {
    const img = new Image();
    img.src = "/" + name + ".webp";
    assets.set(name, img);
  }
  return assets.get(name);
}
export function groundLayer(c, left, top, right, bottom, t, water) {
  const used = new Set();
  // Reject projected chunks outside the viewport before generating soil and grass.
  const view = c.getTransform(),
    marginX = 256 * Math.abs(view.a),
    marginY = 256 * Math.abs(view.b);

  for (let x = Math.floor(left / 256) * 256; x < right; x += 256)
    for (let y = Math.floor(top / 256) * 256; y < bottom; y += 256) {
      const u = view.a * (x + 128) + view.c * (y + 128) + view.e;
      const v = view.b * (x + 128) + view.d * (y + 128) + view.f;
      if (
        u < -marginX ||
        v < -marginY ||
        u > c.canvas.width + marginX ||
        v > c.canvas.height + marginY
      )
        continue;
      const distant = view.a < 0.38;
      const i = x + 100000 * y + (distant ? 1 : 0);
      used.add(i);
      if (!chunks.has(i))
        chunks.set(i, terrain(x / 256, y / 256, false, distant));
      c.drawImage(chunks.get(i), x, y, 256.5, 256.5);
    }
  for (const i of chunks.keys()) if (!used.has(i)) chunks.delete(i);
  // Decorative village rice paddies. No farming interactions outside personal estates.
  for (const [x, y, w, h] of [
    [783, 556, 260, 162],
    [210, 575, 235, 200],
    [522, 70, 152, 100],
    [917, 75, 225, 118],
  ]) {
    if (x + w < left || y + h < top || x > right || y > bottom) continue;
    box(c, x - 4, y - 4, w + 8, h + 8, 10, "#856135");
    box(c, x, y, w, h, 10, "#dac05a");
    box(c, x + 5, y + 5, w - 10, h - 10, 9, "#538c5b");
    for (let row = 0; row < (h - 15) / 18; row++) {
      c.save();
      const breeze = 0.075 * Math.sin(t / 575 + row * 0.36);
      for (let col = 0; col < (w - 17) / 18; col++) {
        const level = 19 + ((col * 3 + row) % 6);
        c.save();
        c.translate(x + 10 + col * 18, y + 11 + row * 18);
        upright(c);
        c.transform(1, 0, breeze, 1, 0, 0);
        c.drawImage((plants[level] ??= tuft(level)), -18, -44, 36, 49);
        c.restore();
      }
      c.restore();
    }
  }
  for (const [id, x, y] of [
    ["pumpkin", 1480, 540],
    ["carrot", 1700, 540],
    ["strawberry", 1220, 535],
    ["wheat", 38, 153],
    ["cabbage", 2020, 50],
  ]) {
    if (x + 185 < left || x > right || y + 144 < top || y > bottom) continue;
    box(c, x, y, 182, 144, 12, "#996036");
    const img = asset(id);
    if (!img.naturalWidth) continue;
    for (let i = 0; i < 20; i++) {
      c.save();
      c.translate(x + 18 + (i % 5) * 36, y + 25 + Math.floor(i / 5) * 35);
      upright(c);
      c.drawImage(img, -21, -34, 42, 39);
      c.restore();
    }
  }
  if (bottom < 790) return;
  if (water)
    for (let i = 0; i < 185; i++) {
      const x = (i * 193) % 2450;
      ellipse(
        c,
        x + 7 * Math.sin(t / 720 + i),
        river(x) + 25 + ((i * 61) % 114),
        8 + 7 * Math.sin(t / 510 + i),
        1.2,
        "#c9ffe5a3",
      );
    }
  for (let i = 0; i < 60; i++) {
    const x = Math.floor(i / 5) * 217 + 38 * Math.cos(i * 7);
    if (x > 972 && x < 1350) continue;
    const y = river(x) + 55 + Math.sin(i * 4) * 18;
    ellipse(c, x, y, 10, 5, "#2c7557");
    ellipse(c, x, y - 2, 9, 4, "#86bf47");
    if (i % 4 === 0)
      for (let j = -1; j <= 1; j++)
        ellipse(c, x + j * 3, y - 7, 2.5, 5, "#ffd3dc", j * 0.55);
  }
  for (let j = 0; j < 11; j++) {
    box(c, 1058, 813 + j * 13, 124, 15, 3, "#714124");
    box(c, 1058, 813 + j * 13, 124, 12, 3, j % 2 ? "#ba7842" : "#d99451");
    stroke(c, 1067, 816 + j * 13, 1175, 816 + j * 13, "#f6bc71", 2);
  }
  for (const x of [1063, 1176])
    for (const y of [828, 900, 948]) {
      box(c, x - 6, y - 20, 13, 22, 2, "#744122");
      ellipse(c, x, y - 20, 7, 4, "#f1b55e");
    }
  const boat = asset("boat");
  if (boat.naturalWidth) {
    c.save();
    c.translate(1290, 956);
    upright(c);
    c.drawImage(
      boat,
      -100,
      -88 + (water ? Math.sin(t / 750) * 3 : 0),
      200,
      100,
    );
    c.restore();
  }
}
export function drawProp(c, o, t) {
  const { id, x, y, w, h } = o;
  if (id === "fence") {
    for (const j of [-28, -14]) {
      box(c, x - 23, y + j, 46, 8, 2, "#844323");
      box(c, x - 23, y + j, 46, 5, 2, "#ecb568");
    }
    box(c, x - 22, y - 39, 10, 41, 2, "#814525");
    box(c, x - 21, y - 39, 7, 37, 2, "#daa253");
    box(c, x - 21, y - 40, 8, 4, 2, "#ffe199");
    return;
  }
  const img = asset(id);
  if (!img.naturalWidth) return;
  c.save();
  c.translate(x + 5, y - 3);
  c.scale(w * 0.54, h * 0.14);
  const shade = c.createRadialGradient(0, 0, 0, 0, 0, 1);
  shade.addColorStop(0, "#362a167a");
  shade.addColorStop(1, "#362a1600");
  ellipse(c, 0, 0, 1, 1, shade);
  c.restore();
  c.save();
  c.translate(x, y);
  if (
    id.startsWith("life/tree") ||
    id === "palm" ||
    id === "mango" ||
    id === "sunflower" ||
    id === "scarecrow"
  )
    c.transform(1, 0, 0.012 * Math.sin(t / 850 + x), 1, 0, 0);
  if (id === "goat") {
    const phase = t / 2900 + o.n * 2;
    c.scale(Math.cos(phase) > 0 ? 1 : -1, 1);
    c.rotate(0.04 * Math.sin(phase * 22));
  }
  if (id === "duck") {
    const phase = t / 2800 + o.n * 0.51;
    c.scale(Math.cos(phase) < 0 ? 1 : -1, 1);
    c.rotate(Math.sin(t / 126 + o.n) * 0.085);
  }
  c.drawImage(img, -w / 2, -h, w, h);
  c.restore();
}
const soil = [],
  plants = [];
function patch(stage) {
  const c = surface(172, 136),
    r = rng(963);
  box(c, 2, 4, 168, 132, 16, "#71431e");
  box(c, 2, 1, 168, 128, 16, "#d39b4f");
  box(
    c,
    7,
    6,
    158,
    117,
    12,
    stage === 3 ? "#528982" : stage ? "#874522" : "#ad6f38",
  );
  for (let j = 0; j < 4; j++) {
    const y = 19 + j * 27;
    if (stage !== 3) {
      box(c, 11, y - 6, 150, 21, 9, stage ? "#683519" : "#925226");
      box(c, 12, y - 7, 149, 15, 7, stage ? "#af6332" : "#c58546");
      box(c, 15, y - 6, 142, 4, 2, stage ? "#d58e46" : "#e7a764");
    }
    for (let k = 0; k < 120; k++)
      ellipse(
        c,
        14 + r() * 143,
        y + r() * 22 - 6,
        r() * (stage === 3 ? 11 : 4) + 0.5,
        r() * 2,
        r() < 0.5 ? "#3a180f2f" : "#ffef9d40",
      );
    if (stage === 2)
      for (let k = 0; k < 7; k++) {
        const x = 21 + k * 21;
        ellipse(c, x, y + 5, 6, 3, "#784022");
        ellipse(c, x, y + 3, 3, 1.7, "#ffe795", -0.6);
        ellipse(c, x + 4, y + 4, 3, 1.5, "#ffc35b", 0.35);
      }
  }
  for (let i = 0; i < 125; i++) {
    const x = r() * 168,
      y = r() * 126;
    if (x < 10 || x > 160 || y < 6 || y > 120)
      ellipse(c, x, y, 3, 2, "#9b632d");
  }
  return c.canvas;
}
function tuft(level) {
  const c = surface(96, 144);
  c.scale(2, 2);
  c.translate(24, 66);
  const f = level / 24,
    h = 9 + f * 40,
    r = rng(122);
  const color =
    f < 0.55
      ? ["#235b27", "#4c9625", "#84c72b", "#c4e73d"]
      : f < 0.8
        ? ["#3e7122", "#77a71f", "#a4c129", "#dae037"]
        : ["#7f6719", "#b89919", "#e1bb2b", "#ffe462"];
  for (let i = 0; i < 17; i++) {
    const side = i % 2 ? -1 : 1,
      dx = side * (2 + r() * 17) * (0.45 + f * 0.55),
      dy = h * (0.4 + r() * 0.67);
    c.fillStyle = color[(i + Math.floor(i / 4)) % 4];
    c.beginPath();
    c.moveTo(-2, 0);
    c.quadraticCurveTo(dx * 0.25, -dy, dx, -dy * 0.69);
    c.quadraticCurveTo(dx * 0.35, -dy * 0.75, 2, 0);
    c.fill();
  }
  if (f > 0.52)
    for (let i = -1; i <= 1; i++) {
      const x = i * 7 + 1,
        y = -h - 4 + r() * 7;
      stroke(c, 0, 0, x, y, color[3], 1.5);
      for (let k = 0; k < 9; k++) {
        const px = x + (i < 0 ? -1 : 1) * k * 1.12,
          py = y - 2 + k * k * 0.15 + (k % 2) * 2.4;
        ellipse(c, px, py, 1.7, 2.8, "#865313", -0.5);
        ellipse(
          c,
          px - 0.3,
          py - 0.7,
          1.45,
          2.5,
          f < 0.78 ? "#dfe64d" : k % 2 ? "#ffd13c" : "#fff18b",
          -0.5,
        );
      }
    }
  return c.canvas;
}
export function drawBed(c, index, cell, clock, t, selected, fx, location) {
  const [x, y] = location,
    f = growth(cell, clock),
    age = fx && fx.index === index ? (t - fx.at) / 1000 : 99;
  const cutting = age < 1 && fx.action === "harvest";
  const stage = cutting ? 3 : cell.stage,
    crop = cutting ? fx.crop : cell.crop;
  c.save();
  c.translate(x, y);
  if (selected) {
    box(c, -90, -73, 180, 144, 19, "#fff29c");
  }
  const soilType = stage === 3 && crop && crop !== "paddy" ? 1 : stage;
  c.drawImage((soil[soilType] ??= patch(soilType)), -86, -68);
  if (stage === 3) {
    const level = cutting ? 24 : Math.floor(f * 24),
      img = (plants[level] ??= tuft(level));
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 7; k++) {
        const a = k * 21 - 64 + (j % 2) * 3,
          b = j * 26 - 34;
        if (cutting && k < age * 8) continue;
        ellipse(c, a, b, 10, 3, "#233f286e");
        c.save();
        c.translate(a, b);
        upright(c);
        const wave = t / 880 - index * 0.83 - j * 0.21 - k * 0.3;
        const gust = (0.5 + 0.5 * Math.sin(wave)) ** 3;
        const bend =
          0.055 * Math.sin(2.2 * wave) +
          gust * (0.2 + 0.05 * Math.sin(t / 210 + k));
        c.transform(1, 0, -bend, 1 - bend * bend * 0.62, 0, 0);
        if (crop && crop !== "paddy") {
          const plant = asset(crop);
          if (k % 2 === 0 && j % 2 === 1 && plant.naturalWidth) {
            const tall =
              crop === "corn" || crop === "tomato" || crop === "wheat";
            const h = 12 + (cutting ? 1 : f) * (tall ? 57 : 36);
            const w = tall ? h * 0.78 : h * 1.12;
            c.drawImage(plant, -w / 2, -h, w, h);
          }
        } else c.drawImage(img, -24, -66, 48, 72);
        c.restore();
      }
    box(c, -54, 50, 108, 7, 3, "#4c321a");
    box(
      c,
      -53,
      51,
      106 * (cutting ? 0 : f),
      5,
      2,
      f === 1 ? "#ffe15b" : "#b1ed5e",
    );
  }
  if (age < 1)
    for (let i = 0; i < 35; i++) {
      const u = (age + i * 0.071) % 1;
      const rain = fx.action === "water";
      ellipse(
        c,
        ((i * 47) % 147) - 73,
        ((i * 21) % 98) - 44 - (rain ? (1 - u) * 55 : Math.sin(u * 3.14) * 34),
        2,
        4,
        rain
          ? "#b6f6ff"
          : cutting
            ? "#fff28e"
            : fx.action === "hoe"
              ? "#763814"
              : "#ffda76",
        u * 3,
      );
    }
  c.save();
  upright(c);
  const ready = f === 1;
  // Keep a small numbered wooden stake above the tallest leaves.
  c.translate(0, stage === 3 ? -f * 29 : 0);
  box(c, -3, -40, 6, 22, 2, "#905126");
  box(c, -3, -40, 2, 21, 1, "#ecb161");
  box(
    c,
    -12,
    -60,
    25,
    23,
    4,
    ready ? "#ad3824" : selected ? "#fff0aa" : "#4a2b27",
  );
  c.fillStyle = selected && !ready ? "#582c1b" : "#fff5cf";
  c.font = "bold 16px sans-serif";
  c.textAlign = "center";
  c.fillText(index + 1, 0, -43);
  if (ready && !cutting) {
    const h = -70 + Math.sin(t / 320 + index) * 3;
    const fruit = asset("goods/" + (crop || "paddy"));
    box(c, -21, h - 36, 42, 40, 10, "#773b27");
    box(c, -19, h - 34, 38, 36, 9, "#fff3c7");
    if (fruit.naturalWidth) c.drawImage(fruit, -16, h - 32, 32, 32);
    for (let i = 0; i < 3; i++) {
      const x = Math.cos(i * 2.3) * 27,
        y = h - 17 + Math.sin(i * 2.3) * 22;
      const r = 2.8 + Math.sin(t / 210 + i * 3) * 2;
      stroke(c, x - r, y, x + r, y, "#ffffc4", 2);
      stroke(c, x, y - r, x, y + r, "#ffffc4", 2);
    }
  }
  c.restore();
  c.restore();
}
export function project(x, y) {
  return [(x - y) * 0.86, (x + y) * 0.5];
}
export function unproject(a, b) {
  return [b + a / 1.72, b - a / 1.72];
}
function upright(c) {
  c.transform(1 / 1.72, -1 / 1.72, 1, 1, 0, 0);
}
// Clip the motion to the same short interval as the matching soil effect.
export function drawTool(c, fx, t, x, y, location) {
  if (!fx || t - fx.at > 900) return;
  const [a, b] = project(...location);
  if (Math.hypot(x - a, y - b) > 135) return;
  const f = (t - fx.at) / 900;
  const angle = Math.sin(f * Math.PI * 3);
  c.save();
  const side = a > x ? 1 : -1;
  c.translate(x + 13 * side, y - 25);
  c.scale(-side, 1);
  c.lineJoin = "round";
  c.lineCap = "round";
  if (fx.action === "hoe") {
    c.rotate(0.75 * angle - 0.35);
    stroke(c, 5, 0, -42, 8, "#703617", 7);
    stroke(c, 5, -1, -42, 7, "#e4a153", 4);
    box(c, -48, 4, 14, 21, 3, "#3d4249");
    box(c, -46, 5, 10, 17, 2, "#b7c6ce");
  } else if (fx.action === "water") {
    c.rotate(-0.45 + 0.1 * angle);
    stroke(c, -13, 2, -41, -11, "#1f5267", 9);
    stroke(c, -13, 1, -41, -12, "#9ed7e0", 5);
    box(c, -47, -19, 8, 15, 2, "#215465");
    box(c, -27, -10, 27, 23, 4, "#245664");
    box(c, -25, -9, 22, 18, 3, "#55b5cc");
    stroke(c, -22, -3, -7, -3, "#caeef8", 3);
  } else if (fx.action === "harvest") {
    c.rotate(angle * 0.95);
    stroke(c, 0, 0, -18, 10, "#723915", 7);
    c.beginPath();
    c.moveTo(-19, 9);
    c.quadraticCurveTo(-57, 4, -32, -24);
    c.quadraticCurveTo(-41, 0, -16, 1);
    c.closePath();
    c.fillStyle = "#e1eff4";
    c.fill();
    c.strokeStyle = "#394253";
    c.lineWidth = 2;
    c.stroke();
  } else {
    ellipse(c, -10, 1, 12, 14, "#884923");
    ellipse(c, -10, -5, 11, 6, "#ffdb76");
  }
  c.restore();
}
