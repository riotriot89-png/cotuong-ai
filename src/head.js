import { headpiece } from "./fashion.js";
import { ink, cream, skin, blush, red, gold } from "./pixels.js";
const hairTones = [
  ["#331d1b", "#503129", "#784437", "#ab6442"],
  ["#281b24", "#43303a", "#684651", "#94545a"],
  ["#4d221e", "#803d2c", "#b35533", "#ea8c49"],
  ["#1d1925", "#2f2938", "#474055", "#6b6076"],
  ["#351c25", "#592d2a", "#883d31", "#bd6543"],
  ["#462346", "#754174", "#b469ae", "#efa3dc"],
  ["#595070", "#8d869d", "#cdc4c8", "#fff6dd"],
  ["#4b1929", "#832339", "#bb3841", "#eb6e52"],
  ["#142038", "#24395b", "#345782", "#5896a7"],
  ["#6e412f", "#a26747", "#dca979", "#ffe4b8"],
  ["#791e4d", "#c54574", "#ff88ae", "#ffdadc"],
  ["#104049", "#23756a", "#4ecea7", "#b5ffe8"],
  ["#341a58", "#68409b", "#b282ef", "#e8dbff"],
];
const brick = "#a62328";
// All styles use the same eye anchors, regardless of fringe or headgear.
function face({ oval, box, line, stamp }, male, blink) {
  oval(18, 16, 12, 10, ink);
  oval(18, 16, 11, 9, blush);
  oval(19, 16, 10, 8, skin);
  box(17, 22, 8, 3, skin);
  oval(10, 21, 3, 3, ink);
  oval(10, 21, 2, 2, blush);
  box(9, 20, 2, 2, skin);
  for (const x of [17, 26]) {
    box(x - 2, 20, 4, 1, "#ff9166");
    box(x - 1, 21, 2, 1, "#ffac77");
    if (blink) {
      line(ink, 0, x - 2, 17, x - 1, 16, x + 1, 16, x + 2, 17);
      continue;
    }
    stamp(
      x - 2,
      13,
      { X: "#211017", W: "#fffbee", B: "#53261e", G: "#a95e2e" },
      male
        ? ["XXXXX", "..XX.", "WWXX.", "WXXX.", "WBBX.", ".GG.."]
        : [".....", ".XXX.", "XWXXX", "WWXWX", "WWXBX", "WWBBX", ".WGG."],
    );
    if (!male) box(x - 2, 15, 1, 1, ink);
    else line("#51291f", 0, x - 2, 11, x + 1, 12);
  }
  stamp(
    20,
    21,
    { X: "#933423", Y: "#ee5b41" },
    male ? ["X..X", ".XX."] : ["XXXX", "XYYX", ".YY."],
  );
}
function braid(b, x, y, d, tone) {
  const { oval, box } = b;
  for (let i = 0; i < 3; i++) {
    const dx = x + d * i,
      dy = y + 4 * i;
    oval(dx, dy, 3, 3, ink);
    oval(dx, dy, 2, 2, tone[0]);
    box(dx - 1, dy - 1, 2, 2, tone[1]);
    box(dx + 1, dy - 1, 1, 1, tone[2]);
  }
  box(x + 2 * d - 2, y + 10, 5, 2, brick);
  box(x + 2 * d - 1, y + 10, 3, 1, red);
  oval(x + 3 * d, y + 13, 2, 2, ink);
  box(x + 3 * d - 1, y + 12, 3, 2, tone[1]);
}
function hair(b, id, male, back, blink, sway, hat) {
  const { oval, box, poly, line, flower } = b;
  const [a, m, h, l] = hairTones[id];
  if (id >= 9) id = [3, 4, 6, 2][id - 9];
  const short = (!id && male) || id === 6 || id === 8;
  if (id === 4) {
    const x = back ? 13 : 6;
    line(ink, 5, x, 5, x - 5, 12, x - 8 + sway, 22, x - 5 + sway, 29);
    line(a, 4, x, 5, x - 5, 12, x - 8 + sway, 22, x - 5 + sway, 29);
    line(m, 2, x, 4, x - 6, 12, x - 9 + sway, 22, x - 6 + sway, 27);
    line(h, 0, x - 8, 10, x - 10 + sway, 19);
    oval(x, 6, 5, 4, ink);
    oval(x, 6, 4, 3, brick);
  }
  if (id === 2 || (!id && !male))
    braid(b, back ? 16 : 8, 24, (back ? 0 : -1) + sway, [a, m, h, l]);
  if (id === 2) braid(b, back ? 8 : 26, 24, 1, [a, m, h, l]);
  if (id === 3) {
    oval(15, 19, 15, 9, ink);
    oval(15, 19, 14, 8, a);
    line(m, 1, 3, 17, 4, 24, 8, 26);
  }
  if (id === 5 || id === 7)
    for (const x of [3, 9, 22, 27]) {
      oval(x, 20, 6, 7, ink);
      oval(x, 20, 5, 6, a);
      oval(x - 1, 21, 3, 4, m);
      line(h, 0, x - 4, 21, x - 3, 23, x - 1, 24);
    }
  if (id === 1 && !hat) {
    oval(9, 0, 8, 7, ink);
    oval(9, 0, 7, 6, m);
    line(h, 1, 4, -1, 7, -4, 11, -4);
    line(brick, 2, 4, 4, 8, 0, 15, -1);
    line(red, 0, 3, 3, 8, -1, 14, -2);
  }
  oval(15, 13, 15, 13, ink);
  oval(15, 13, 14, 12, a);
  oval(15, 10, 13, 9, m);
  if (short) {
    poly(
      ink,
      0,
      13,
      -1,
      8,
      4,
      9,
      2,
      4,
      7,
      4,
      11,
      -2,
      12,
      1,
      16,
      0,
      24,
      -2,
      23,
      2,
      29,
      1,
      28,
      5,
      33,
      7,
      30,
      10,
      33,
      11,
      28,
      16,
      2,
      21,
      -1,
      18,
      1,
      16,
      -2,
      14,
    );
    poly(
      m,
      1,
      13,
      7,
      10,
      4,
      6,
      8,
      6,
      10,
      2,
      14,
      3,
      21,
      0,
      20,
      3,
      27,
      3,
      25,
      6,
      30,
      8,
      26,
      11,
      3,
      18,
    );
  }
  if (back) {
    oval(15, 14, 13, 10, a);
    oval(15, 10, 13, 9, m);
    for (let i = 4; i <= 25; i += 5) line(a, 1, i, 14, i + 2, 20, i + 5, 22);
    if (!short && !id) flower(24, 19);
  } else {
    face(b, male, blink);
    if (short) {
      poly(
        ink,
        2,
        10,
        9,
        5,
        24,
        5,
        31,
        11,
        29,
        16,
        26,
        9,
        22,
        14,
        19,
        14,
        17,
        9,
        13,
        12,
        12,
        19,
        10,
        17,
        7,
        20,
        5,
        15,
      );
      poly(
        m,
        3,
        11,
        11,
        4,
        23,
        5,
        30,
        10,
        29,
        12,
        26,
        7,
        22,
        12,
        20,
        12,
        17,
        7,
        13,
        9,
        10,
        16,
        8,
        14,
        5,
        16,
      );
      line(a, 1, 6, 12, 11, 8, 15, 7);
      line(a, 0, 18, 7, 21, 12);
    } else if (id === 3) {
      poly(
        ink,
        3,
        10,
        12,
        4,
        26,
        6,
        29,
        14,
        25,
        12,
        24,
        10,
        23,
        13,
        14,
        13,
        12,
        22,
        10,
        18,
        8,
        19,
      );
      poly(m, 5, 8, 23, 5, 27, 11, 13, 11, 11, 17, 9, 14);
      for (const x of [14, 18, 22]) box(x, 8, 1, 4, a);
    } else {
      poly(
        ink,
        4,
        10,
        10,
        4,
        25,
        4,
        30,
        10,
        30,
        14,
        27,
        10,
        24,
        8,
        23,
        12,
        20,
        14,
        20,
        11,
        15,
        15,
        13,
        19,
        12,
        22,
        10,
        18,
        8,
        20,
        5,
        16,
      );
      poly(
        m,
        4,
        10,
        12,
        4,
        23,
        4,
        28,
        8,
        29,
        12,
        25,
        7,
        23,
        7,
        21,
        12,
        21,
        9,
        16,
        12,
        11,
        19,
        9,
        15,
        6,
        16,
      );
      line(a, 1, 9, 16, 16, 10, 18, 7);
      line(a, 0, 20, 12, 22, 9, 22, 6);
      line(blush, 0, 14, 16, 18, 13, 19, 12);
    }
  }
  line(a, 1, 4, 10, 8, 6, 14, 2);
  line(a, 0, 14, 8, 18, 5, 23, 4);
  line(h, 1, 7, 7, 11, 4, 14, 4);
  line(l, 0, 9, 5, 11, 5);
  line(h, 1, 15, 9, 18, 7);
  box(16, 8, 2, 1, l);
  box(25, 6, 2, 2, h);
  if (!back && !male && !id) flower(7, 12);
  if (id === 2) {
    flower(6, 22);
    flower(26, 22);
  }
  if (id === 4 && !hat) {
    oval(6, 5, 3, 2, brick);
    line(red, 1, 4, 6, 0, 11, -2 + sway, 15);
    box(5, 4, 3, 2, red);
  }
}
function glasses(b, id) {
  const { oval, box, line } = b;
  const rim = [
    null,
    "#874420",
    ink,
    "#b52556",
    "#272333",
    "#4d1e37",
    "#5a2821",
    "#296386",
    "#b36b13",
    ink,
    "#007a7c",
    "#912e4c",
    "#777594",
  ][id];
  const lens = [
    null,
    null,
    "#32253f",
    "#ed738b",
    null,
    "#4a2842",
    "#984c33",
    "#379abc",
    null,
    "#6c43ff",
    null,
    "#ff9c78",
    null,
  ][id];
  line(rim, 0, 9, 17, 13, 16, 14, 16);
  box(20, 16, 4, 1, rim);
  for (const x of [17, 26]) {
    const r = id === 9 ? 2 : id === 2 ? 3 : 4;
    if (lens) {
      oval(x, 17, 4, r, rim);
      oval(x, 17, 3, r - 1, lens);
    }
    if ([4, 10].includes(id)) {
      box(x - 4, 14, 9, 1, rim);
      box(x - 4, 20, 9, 1, rim);
      box(x - 4, 15, 1, 5, rim);
      box(x + 4, 15, 1, 5, rim);
    } else
      for (let i = -r; i <= r; i++) {
        const w = Math.round(Math.sqrt(1 - (i * i) / (r * r)) * 4);
        for (const s of [-1, 1]) box(x + s * w, 17 + i, 1, 1, rim);
        if (Math.abs(i) === r) box(x - 2, 17 + i, 5, 1, rim);
      }
    if (id === 5) line(rim, 1, x, 14, x + (x === 17 ? -4 : 4), 13);
    if (lens) line(cream, 0, x - 2, 16, x, 15);
    if (id === 8 || id === 1) box(x - 2, 13, 4, 1, gold);
  }
}
function hat(b, id, back) {
  if (id >= 13) return headpiece(b, id, back);
  const { box, oval, line, poly, flower } = b;
  const sand = "#f8c35b",
    brown = "#a45222",
    light = "#ffe698",
    navy = "#25417c",
    blue = "#3981ba";
  if (id === 9 || id === 12) {
    const wool = id === 9 ? red : cream,
      rib = id === 9 ? brick : "#be9067";
    oval(15, 8, 16, 12, ink);
    oval(15, 8, 15, 11, wool);
    box(-1, 6, 33, 7, ink);
    box(0, 7, 31, 5, rib);
    for (let x = 2; x < 31; x += 3) box(x, 8, 1, 4, wool);
    if (!back) box(21, 8, 6, 4, id === 9 ? cream : navy);
  } else if (id === 1) {
    poly(ink, -6, 11, 14, -6, 17, -6, 38, 11, 38, 13, 15, 10, -6, 13);
    poly(sand, -4, 11, 15, -5, 36, 11, 15, 8);
    poly(light, -3, 10, 15, -4, 13, 7);
    for (let i = -2; i < 3; i++)
      line("#dc9243", 0, 15, -3, 15 + i * 7, 8 + Math.abs(i));
    line(brown, 1, -4, 11, 7, 9, 22, 9, 35, 11);
    line(light, 0, -4, 10, 7, 8, 22, 8, 35, 10);
    box(14, -5, 3, 2, red);
    flower(4, 9);
  } else if (id === 5) {
    poly(ink, 4, 0, 10, 3, 15, -6, 20, 3, 27, -1, 25, 8, 5, 8);
    poly(gold, 6, 2, 11, 5, 15, -4, 20, 5, 25, 2, 24, 7, 7, 7);
    line(cream, 0, 7, 5, 23, 5);
    oval(15, 3, 2, 2, brown);
    oval(15, 3, 1, 1, red);
  } else if (id === 6) {
    for (const x of [7, 22]) {
      oval(x, 0, 4, 9, ink);
      oval(x, 0, 3, 8, cream);
      oval(x, 0, 1, 6, "#ff8888");
    }
    flower(6, 6);
  } else if (id === 7) {
    for (const x of [6, 15, 24]) oval(x, 2, 7, 7, ink);
    for (const x of [6, 15, 24]) oval(x, 2, 6, 6, cream);
    box(3, 6, 25, 5, ink);
    box(4, 6, 23, 4, "#e6bf95");
    box(5, 7, 21, 3, cream);
    flower(20, 7);
  } else if (id === 3) {
    oval(13, 5, 17, 8, ink);
    oval(13, 5, 16, 7, brick);
    oval(11, 4, 13, 6, red);
    box(10, -4, 3, 2, ink);
    line(ink, 1, 4, 11, 18, 9, 28, 10);
    flower(6, 8);
  } else {
    const cap = id === 2 || id === 11;
    const base =
        id === 10
          ? blue
          : id === 11
            ? "#39374a"
            : cap
              ? blue
              : id === 4
                ? sand
                : "#ffc122",
      deep = id >= 10 ? ink : cap ? navy : id === 4 ? brick : "#d87518";
    oval(15, 9, 16, 11, ink);
    oval(15, 9, 15, 10, base);
    box(0, 9, 30, 3, deep);
    if (cap) {
      box(13, -2, 5, 2, navy);
      line(navy, 0, 16, 0, 22, 4, 23, 9);
      if (!back) {
        oval(26, 10, 10, 2, ink);
        oval(26, 10, 9, 1, navy);
        if (id === 11) line("#baff39", 1, 13, 4, 16, 7, 20, 3);
        else flower(16, 6);
      }
    } else {
      oval(15, 10, 20, 3, ink);
      oval(15, 10, 19, 2, base);
      box(1, 7, 29, 2, deep);
      box(5, 10, 17, 1, light);
      if (id === 4) flower(7, 7);
    }
  }
}
export function head(c, b, p, back, only, blink, sway) {
  const h = p.hat || 0;
  if (!only || only === "hair") {
    c.save();
    if (h && ![5, 6, 14, 15, 18, 19].includes(h)) {
      c.beginPath();
      c.rect(-20, 6, 74, 55);
      c.clip();
    }
    hair(b, p.hair || 0, p.model === "m", back, blink, sway, h);
    c.restore();
  }
  if (h && (!only || only === "hat")) {
    // Headgear sits over the crown but never over the eyes.
    c.save();
    c.beginPath();
    c.rect(-10, -12, 60, 25);
    c.clip();
    hat(b, h, back);
    c.restore();
  }
  if (p.glasses && !back && (!only || only === "glasses"))
    glasses(b, p.glasses);
}
