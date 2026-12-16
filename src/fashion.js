// Append-only styles. Palette order: shadow, fabric, highlight, contrasting trim.
import { ink, cream, gold, red } from "./pixels.js";
const swatch = (s) => s.split(" ").map((v) => "#" + v);
const shirt = (design, palette, sleeve = "plain", long = false) => ({
  design,
  colors: swatch(palette),
  sleeve,
  long,
});
export const fabrics = [
  shirt("tie", "78869c e3edf5 ffffff 8c1736", "short"),
  shirt("vest", "152139 29436c 527aa3 fff5cb", "contrast"),
  shirt("trench", "663329 c17d47 f3be77 492733", "plain", true),
  shirt("lapel", "847c93 eee8df ffffff 242541"),
  shirt("biker", "101021 27263b 524e63 bfcada", "stripe"),
  shirt("bowtie", "121220 262338 544963 fff6ea", "plain", true),

  shirt("tweed", "922953 e36990 ffaab3 fff0ce"),
  shirt("bow", "8a779e fff1e7 ffffff b83164", "puff"),
  shirt("sailor", "17314f 224980 658dc5 fbf2d6", "short"),
  shirt("rose", "620e36 b3204d fb5066 301726", "puff"),
  shirt("berry", "ab4964 ff93aa ffdaea fff5e0"),
  shirt("lace", "744878 b46ba1 f2b1d6 ffedd9", "contrast"),

  shirt("race", "752222 e33e28 ff9f51 fff2da", "stripe"),
  shirt("panda", "141620 373743 646374 fffef0", "contrast"),
  shirt("heart", "191530 453780 7869ba 72fffc", "short"),
  shirt("varsity", "253020 387350 91ba76 f7e2af", "contrast"),
  shirt("paint", "45225a 7e39a3 e687fa caff53", "short"),
  shirt("puffer", "335184 639ccf a6edff f5fbff", "puff"),

  shirt("argyle", "315235 73a556 b7d87a fff0b3"),
  shirt("check", "921d31 e94b52 ff9285 ffe4cb", "short"),
  shirt("polo", "502722 935a36 d6975f fcf1c8", "short"),
  shirt("rain", "ab5318 f2a517 ffe458 fffaef", "plain", true),
  shirt("bib", "2b4161 456d98 88bada fff3b0", "puff"),
  shirt("cat", "914237 e08247 ffb572 fff5ca"),

  shirt("prince", "20276a 384eab 7891f0 ffce61", "stripe", true),
  shirt("snow", "4b70a9 8eceec d9ffff fffbf0", "puff"),
  shirt("count", "300f32 6f1740 b93e52 fff0ce", "plain", true),
  shirt("royal", "670f30 c52453 ff658c ffc243", "puff"),
  shirt("sun", "874921 e08b38 ffe191 fffae5", "contrast", true),
  shirt("leaf", "104735 158466 71c669 fefe95", "puff"),

  shirt("space", "393553 8887ac dddaef 65ffff", "puff"),
  shirt("wave", "121631 262a56 525598 4effbc", "stripe"),
  shirt("stars", "211747 492474 8f5dbf ffd862", "plain", true),
  shirt("stage", "581340 c62e87 ff84bd e0f9ff", "stripe"),
  shirt("lion", "771328 da2925 ff7e40 ffe046", "puff"),
  shirt("moon", "180e3d 351c65 7044a5 f4e398", "plain", true),
];

const motifs = {
  panda: [
    ".dd...dd.",
    "ddddwdddd",
    ".wwwwwww.",
    "wwddwddww",
    "wwdwwwdww",
    ".wwwdwww.",
    "..wwwww..",
  ],
  heart: [
    ".aa...aa.",
    "awaa.aaaa",
    "awaaaaaaa",
    "aaaaaaaaa",
    ".aaaaaaa.",
    "..aaaaa..",
    "...aaa...",
    "....a....",
  ],
  cat: [
    "a.......a",
    "aa.....aa",
    "aaaaaaaaa",
    "aadaaadaa",
    "aaaaaaaaa",
    " aaaraaa ",
    "  aaaaa  ",
  ],
  berry: [
    "...g.g...",
    "..ggggg..",
    ".rrrrrrr.",
    "rrwrrrwrr",
    "rrrrrrrrr",
    ".rrrwrrr.",
    "..rrrrr..",
    "...rrr...",
  ],
  snow: [
    "....a....",
    "..a.a.a..",
    "a..aaa..a",
    ".a..a..a.",
    "aaaaaaaaa",
    ".a..a..a.",
    "a..aaa..a",
    "..a.a.a..",
    "....a....",
  ],
  sun: [
    "....w....",
    ".w..w..w.",
    "..wwwww..",
    "..waaaw..",
    "wwwaaawww",
    "..wwwww..",
    ".w..w..w.",
    "....w....",
  ],
  moon: [
    "...aaaa..",
    "..aaa....",
    ".aaa.....",
    ".aa....w.",
    ".aa...www",
    ".aaa...w.",
    "..aaa..a.",
    "...aaaa..",
  ],
  lion: [
    "a..www..a",
    "waaaaaaaw",
    "wddwawddw",
    "wdwwawwdw",
    ".aaadaaa.",
    "..dwwwd..",
    ".wwdddww.",
  ],
  race: ["aaaaaaa", "aa.....", "aaaaaa.", ".....aa", ".....aa", "aaaaaa."],
  varsity: [
    "aa...aa",
    "aa...aa",
    "aa...aa",
    ".aa.aa.",
    ".aa.aa.",
    "..aaa..",
    "...a...",
  ],
};
function bow(b, x, y, c, k) {
  b.poly(
    k,
    x - 5,
    y - 3,
    x,
    y - 1,
    x + 5,
    y - 3,
    x + 5,
    y + 3,
    x,
    y + 1,
    x - 5,
    y + 3,
  );
  b.box(x - 4, y - 1, 3, 2, c);
  b.box(x + 2, y - 1, 3, 2, c);
  b.box(x - 1, y - 1, 3, 3, gold);
}
function jewel(b, x, y, c) {
  b.line(c, 0, x - 2, y, x + 2, y);
  b.line(c, 0, x, y - 2, x, y + 2);
  b.box(x, y, 1, 1, cream);
}
export function jacket(b, { colors, design, long }, back, step, seat) {
  const { box, line, poly, oval, stamp, flower } = b;
  const [d, m, h, a] = colors;
  box(-6, -14, 13, 15, m);
  box(-6, -13, 1, 13, d);
  box(5, -12, 1, 12, h);
  const belt = (c) => {
    box(-7, -2, 15, 3, c);
    if (!back) box(-1, -2, 3, 2, gold);
  };
  if (long && !seat) {
    const drift = Math.round(step.x * 0.6),
      hem = design === "trench" ? 10 : 8;
    for (const s of [-1, 1]) {
      const x = s * 11 + drift;
      poly(ink, 0, -5, s * 7, -5, x, hem, s * 3 + drift, hem - 2);
      poly(d, 0, -5, s * 6, -5, x - s, hem - 1, s * 4 + drift, hem - 3);
      line(a, 0, s * 6, -3, x - 2 * s, hem - 2);
    }
    if (back) poly(m, -6, -6, 6, -6, 8 + drift, hem - 3, -8 + drift, hem - 3);
  }
  if (motifs[design]) {
    const mark = motifs[design];
    stamp(
      -Math.floor(mark[0].length / 2),
      -11,
      { w: cream, d: ink, g: "#37833f", r: red, a },
      mark,
    );
    box(-7, 0, 15, 1, a);
    if (design === "panda") line(a, 1, -6, -14, 0, -12, 6, -14);
    if (design === "lion") box(-6, -2, 13, 1, a);
    return;
  }
  if (
    back &&
    [
      "tie",
      "vest",
      "trench",
      "lapel",
      "bowtie",
      "bow",
      "rose",
      "prince",
      "count",
      "royal",
      "stage",
      "biker",
    ].includes(design)
  ) {
    line(h, 0, -5, -11, 0, -9, 5, -11);
    if (design === "bow" || design === "royal") bow(b, 0, -5, a, d);
    else if (long) belt(d);
    else box(0, -9, 1, 9, d);
    return;
  }
  switch (design) {
    case "tie":
      poly(h, -6, -14, 5, -14, 0, -7);
      line(a, 1, -1, -12, 0, -10, 0, -4);
      box(-6, 0, 13, 2, ink);
      break;
    case "vest":
      poly(a, -5, -15, 6, -15, 0, -7);
      line(red, 0, 0, -13, 0, -9);
      line(h, 0, -5, -13, 0, -6, 5, -13);
      box(-6, -1, 13, 1, a);
      break;
    case "trench":
    case "lapel":
    case "bowtie":
    case "count":
      poly(a, -5, -14, 6, -14, 0, -4);
      for (const s of [-1, 1]) {
        line(d, 0, s * 6, -13, s * 3, -10, s * 5, -9, 0, -3);
        box(s * 3, -4, 1, 1, gold);
      }
      if (design === "bowtie") bow(b, 0, -10, d, ink);
      if (design === "lapel") {
        line(cream, 0, 0, -13, 0, -7);
        box(3, -6, 3, 1, red);
      }
      if (design === "trench") belt(a);
      if (design === "count") {
        for (let i = 0; i < 3; i++) box(i - 3, i * 2 - 11, 7 - i * 2, 1, gold);
        belt(ink);
      }
      break;
    case "biker":
      line(a, 0, -5, -14, 3, -9, -3, 0);
      line(h, 1, 6, -13, 2, -9);
      box(-6, -7, 4, 1, a);
      belt(ink);
      break;
    case "tweed":
    case "check":
      for (let j = -5; j < 7; j += 4) {
        box(j, -13, 1, 13, h);
        box(-6, j - 7, 13, 1, a);
      }
      if (!back) {
        box(-1, -13, 2, 14, d);
        for (let i = -10; i < 1; i += 4) box(-1, i, 2, 2, gold);
      }
      box(-7, 0, 15, 2, design === "check" ? d : a);
      break;
    case "bow":
      line(a, 1, 0, -8, -3, -2);
      line(a, 1, 0, -8, 3, -3);
      bow(b, 0, -9, a, d);
      break;
    case "sailor":
      line(a, 1, -6, -13, 0, -7, 6, -13);
      box(-6, -1, 13, 1, a);
      if (!back) bow(b, 0, -6, red, d);
      break;
    case "rose":
      line(a, 1, -6, -12, 0, -8, 6, -12);
      belt(a);
      flower(-2, -7);
      break;
    case "lace":
      box(-3, -13, 7, 14, h);
      for (let i = -10; i < 1; i += 4) {
        line(a, 0, -3, i, 3, i + 3);
        line(a, 0, 3, i, -3, i + 3);
      }
      bow(b, 0, -1, a, d);
      break;
    case "paint":
      for (let i = -5; i < 6; i += 3) box(i, -10, 1, 9, h);
      line(a, 1, -5, -4, 0, -11, -1, -4, 5, -10);
      break;
    case "puffer":
      for (let i = -12; i < 1; i += 4) {
        box(-8, i, 17, 4, d);
        box(-7, i, 15, 3, m);
        box(-6, i, 13, 1, h);
      }
      if (!back) box(-1, -13, 2, 14, a);
      break;
    case "argyle":
      for (let i = -1; i <= 1; i++) {
        const x = i * 4;
        poly(i ? a : d, x, -12, x + 3, -7, x, -2, x - 3, -7);
      }
      box(-7, -1, 15, 1, h);
      break;
    case "polo":
      for (let i = -11; i < 0; i += 5) box(-6, i, 13, 2, a);
      if (!back) {
        box(-2, -13, 4, 7, d);
        box(0, -10, 1, 2, gold);
      }
      break;
    case "rain":
      line(a, 1, -6, -14, 0, -10, 6, -14);
      if (!back) {
        box(0, -10, 1, 11, d);
        for (const x of [-6, 2]) {
          box(x, -5, 5, 4, d);
          box(x, -5, 5, 1, a);
        }
      }
      break;
    case "bib":
      box(-6, -14, 13, 6, a);
      for (const x of [-5, 3]) {
        box(x, -14, 3, 8, m);
        box(x, -9, 2, 2, gold);
      }
      if (!back) flower(0, -4);
      break;
    case "prince":
      for (let i = -11; i < 0; i += 4) {
        line(a, 0, -4, i, 0, i + 1, 4, i);
        for (const x of [-5, 4]) box(x, i, 2, 2, a);
      }
      belt(d);
      break;
    case "royal":
      line(a, 1, -6, -13, 0, -7, 6, -13);
      jewel(b, 0, -7, cream);
      belt(d);
      break;
    case "leaf":
      for (const s of [-1, 1]) poly(h, 0, -3, s * 6, -13, s * 5, -6, 0, 0);
      line(a, 0, -5, -12, 0, -5, 5, -12);
      flower(0, -3);
      break;
    case "space":
      box(-6, -10, 13, 7, d);
      box(-4, -9, 8, 5, ink);
      box(-3, -8, 4, 2, a);
      box(2, -6, 1, 1, red);
      belt(h);
      break;
    case "wave":
      [3, 6, 2, 10, 5, 8, 3].forEach((v, i) =>
        box(i * 2 - 6, -7 - Math.floor(v / 2), 1, v, i % 2 ? a : "#ff48a7"),
      );
      break;
    case "stars":
      line(a, 0, -5, -10, 0, -4, 5, -9);
      jewel(b, -4, -10, h);
      jewel(b, 0, -5, a);
      jewel(b, 5, -10, cream);
      break;
    case "stage":
      poly(ink, -4, -13, 5, -13, 2, 0, -3, 0);
      for (let i = -10; i < 0; i += 3) line(a, 0, -4, i, 4, i - 2);
      belt(d);
      break;
  }
}

const bottom = (style, palette, wide = false) => ({
  style,
  colors: swatch(palette),
  wide,
});
const skirt = (style, palette, width, length) => ({
  ...bottom(style, palette),
  skirt: true,
  width,
  length,
});
export const lower = [
  bottom("pleat", "161521 292a40 68657b c8c2ba"),
  bottom("fold", "744930 c58a5b f3d48b fff3c0", true),
  bottom("zip", "18111e 292038 524465 d1d3ef"),
  bottom("stripe", "122344 244275 415894 fbc15c"),
  skirt("check", "873156 db6386 ffb6cb fff2cd", 11, 10),
  skirt("tiers", "996a98 efaeda fff3fa ffffff", 16, 12),
  skirt("pleats", "172548 354a80 6484ba fffada", 13, 11),
  skirt("rose", "57142f 9e173f e0385d ffbd7f", 14, 13),
  bottom("race", "6c2127 d93823 ff843a ffffff"),
  bottom("wash", "223960 4779b5 80bfdb dbffff", true),
  bottom("short", "121738 262b63 474bb8 ff963c", true),
  bottom("cargo", "403a58 787f9e cdd8eb f0fff9", true),
  bottom("linen", "75632b c4bf69 efebad ffffdf", true),
  skirt("check", "962427 ea4a46 ff9e80 fff5ce", 14, 12),
  bottom("short", "5f372b 99613c d49768 fbde9f"),
  skirt("flower", "4e7a70 b4d09b fff5d5 fff8ae", 13, 12),
  bottom("prince", "141a4e 283680 5866ca ffd560"),
  skirt("tiers", "2b589b 63b8ed ddfaff ffffff", 17, 14),
  skirt("royal", "671133 b32152 f95b70 ffd37d", 17, 14),
  skirt("leaf", "154439 238469 8ad661 fffaae", 14, 12),
  bottom("strap", "161623 302748 736f96 5effee", true),
  skirt("stars", "2a1856 5041a3 9360dc ffe475", 14, 11),
  bottom("stage", "44133d 842976 e057ab d6f7ff"),
  skirt("moon", "1d103c 43236f 823dbc ffe09f", 16, 13),
];
export function trouser(b, cut, x, y, foot, hem, s, start, hip) {
  const { line, box } = b,
    [d, m, h, a] = cut.colors;
  switch (cut.style) {
    case "pleat":
      line(h, 0, start, hip, x, y, foot, hem);
      break;
    case "linen":
      line(h, 1, start, hip, x, y, foot, hem);
      box(foot - 3, hem, 7, 2, a);
      break;
    case "fold":
      box(foot - 3, hem - 1, 7, 3, h);
      box(foot - 3, hem, 7, 1, a);
      break;
    case "zip":
      line(a, 0, x - 2, y + 1, x + 2, y - 1);
      box(x - 2, y + 1, 1, 2, gold);
      break;
    case "prince":
    case "stripe":
    case "race":
      line(a, 0, start + 2 * s, hip, x + 2 * s, y, foot + 2 * s, hem);
      if (cut.style === "race") box(x - 3, y, 7, 2, a);
      if (cut.style === "prince") box(foot - 3, hem - 1, 7, 1, gold);
      break;
    case "wash":
      box(x - 2, y - 2, 5, 2, h);
      box(x - 3, y + 1, 4, 1, a);
      box(x, y + 3, 3, 1, h);
      break;
    case "short":
      box(foot - 3, hem - 1, 7, 1, a);
      line(a, 0, start + 3 * s, hip, x + 3 * s, y);
      break;
    case "cargo":
      box(x - 4, y - 3, 9, 6, d);
      box(x - 3, y - 2, 7, 4, m);
      box(x - 3, y - 2, 7, 1, a);
      box(x, y - 1, 1, 1, ink);
      break;
    case "strap":
      box(x - 4, y, 9, 2, ink);
      box(x + 2 * s, y, 2, 2, a);
      line(h, 0, x - 3, y - 4, x + 3, y - 2);
      break;
    case "stage":
      line(a, 0, x - 3, y - 3, x + 2, y, x - 2, y + 2);
      box(foot - 2, hem, 5, 1, h);
      break;
  }
}
// The seated hem follows the leg over the saddle. Moving hems swing with the stride.
export function dress(b, cut, seat, step, lift, bend) {
  const { line, poly, box } = b,
    [d, m, h, a] = cut.colors;
  const y = -20 - lift + bend;
  const bottom = seat ? -10 : Math.min(-6, y + cut.length);
  const swing = Math.round(step.x * 0.45);
  const right = seat ? Math.max(14, seat.foot.x + 5) : cut.width + swing;
  const left = seat ? -8 : -cut.width + swing;
  const mid = Math.round((left + right) / 2);
  function layer(color, pad) {
    poly(
      color,
      -7 + pad,
      y,
      7 - pad,
      y,
      right - pad,
      bottom - 3,
      right - pad,
      bottom - pad,
      mid,
      bottom + 2 - pad,
      left + pad,
      bottom - pad,
      left + pad,
      bottom - 3,
    );
  }
  layer(ink, 0);
  layer(m, 1);
  for (let i = -2; i <= 2; i++) {
    const x = mid + Math.round((i * (right - left)) / 6);
    poly(i % 2 ? d : h, i * 2, y + 1, x - 1, bottom - 1, x + 2, bottom - 1);
  }
  const trim = (color, offset) =>
    line(
      color,
      0,
      left + 2,
      bottom - offset,
      mid,
      bottom + 1 - offset,
      right - 2,
      bottom - offset,
    );
  trim(a, 1);
  switch (cut.style) {
    case "check":
      for (let x = left + 4; x < right - 2; x += 4) box(x, bottom - 5, 1, 4, a);
      trim(h, 3);
      break;
    case "tiers":
      for (let i = 0; i < 2; i++) {
        const at = bottom - 2 - i * 4;
        for (let x = left + 3 + i * 3; x <= right - 3 - i * 3; x += 4) {
          b.oval(x, at, 2, 2, i ? h : a);
          box(x - 1, at - 1, 3, 1, cream);
        }
      }
      break;
    case "pleats":
      trim(a, 3);
      break;
    case "rose":
    case "flower":
      b.flower(left + 6, bottom - 4);
      if (cut.style === "flower") b.flower(right - 5, bottom - 3);
      break;
    case "leaf":
      for (let i = -2; i <= 2; i++) {
        const x = mid + 5 * i;
        poly(
          i % 2 ? m : h,
          2 * i,
          y + 1,
          x + 3,
          bottom - 4,
          x,
          bottom,
          x - 3,
          bottom - 4,
        );
        line(a, 0, x, bottom - 4, x, bottom - 2);
      }
      break;
    case "royal":
    case "moon":
      for (const x of [left + 4, right - 4]) {
        line(a, 0, 0, y + 1, x, bottom - 3);
        jewel(b, x, bottom - 3, a);
      }
      if (cut.style === "royal") bow(b, mid, bottom - 5, h, d);
      break;
    case "stars":
      for (let i = -1; i <= 1; i++)
        jewel(b, mid + i * 7, bottom - 4 + (i % 2), a);
      break;
  }
}
const shoe = (style, palette) => [...swatch(palette), style];
export const footwear = [
  shoe("oxford", "532420 9a5635 e89c58"),
  shoe("boot", "15162a 302d41 bcbce0"),
  shoe("strap", "993354 e95b83 ffe6bc"),
  shoe("ribbon", "ac6d8c f3bcd4 fff7ed"),
  shoe("runner", "78221d e7342d ffe671"),
  shoe("platform", "494080 c2c4df ffffff"),
  shoe("oxford", "3a3223 789054 eed38c"),
  shoe("daisy", "804023 eebb64 fff6c6"),
  shoe("boot", "121843 2d3779 ffc947"),
  shoe("crystal", "4965a3 7edaff fffaff"),
  shoe("boot", "1c0f38 402376 27ffc4"),
  shoe("boot", "3b145a a23785 ffe46d"),
];
export function kicks(b, [d, m, a, style], x, y, back) {
  const { box, line } = b;
  box(x - 2, y, 7, 1, d);
  if (style === "boot") {
    box(x - 3, y - 8, 7, 2, a);
    box(x - 2, y - 6, 5, 2, d);
    box(x - 1, y - 6, 2, 2, m);
    box(x + 2, y - 2, 2, 2, a);
  } else if (style === "strap" || style === "ribbon") {
    box(x - 1, y - 4, 4, 2, cream);
    box(x - 2, y - 3, 5, 1, d);
    if (style === "ribbon")
      for (const s of [-1, 1]) line(m, 0, x - 2 * s, y - 6, x + 2 * s, y - 3);
    box(x + 2, y - 3, 2, 1, a);
  } else if (style === "runner" || style === "platform") {
    box(x - 2, y - 1, 7, 2, a);
    line(d, 0, x - 2, y - 3, x, y - 2, x + 3, y - 4);
    if (style === "platform") box(x - 3, y, 9, 1, cream);
  } else if (style === "daisy" || style === "crystal") {
    jewel(b, x + 1, y - 3, a);
    box(x + 1, y - 3, 1, 1, style === "daisy" ? gold : cream);
  } else if (!back) {
    box(x - 2, y - 3, 4, 1, d);
    box(x + 2, y - 2, 2, 2, d);
    box(x, y - 4, 1, 2, a);
  }
}
export function headpiece(b, id, back) {
  const { line, box, oval, poly, flower } = b;
  if (id === 13) {
    poly(ink, 1, 10, 5, -4, 13, -2, 24, -4, 29, 10);
    poly("#995633", 3, 10, 6, -2, 13, 0, 23, -2, 27, 10);
    oval(15, 10, 20, 2, ink);
    oval(15, 10, 19, 1, "#b8723b");
    box(3, 6, 25, 3, ink);
    box(7, 6, 4, 3, gold);
  } else if (id === 14) {
    const x = back ? 16 : 8;
    for (const s of [-1, 1]) {
      poly(ink, x, 2, x + 9 * s, -5, x + 10 * s, 6, x, 4);
      poly("#b5204a", x, 2, x + 8 * s, -3, x + 9 * s, 5, x, 3);
      line("#ff5171", 1, x, 2, x + 6 * s, 0);
      line("#a11442", 1, x, 3, x + 6 * s, 9);
    }
    oval(x, 3, 3, 3, ink);
    oval(x, 3, 2, 2, gold);
  } else if (id === 15) {
    line(ink, 2, -1, 9, 4, 0, 13, -3, 23, -1, 30, 8);
    line("#69f9ed", 0, -1, 8, 4, -1, 13, -4, 23, -2, 30, 8);
    for (const x of [1, 30]) {
      oval(x, 10, 4, 6, ink);
      oval(x, 10, 3, 4, "#7850cc");
      jewel(b, x, 9, "#5ef9ff");
    }
  } else if (id === 16 || id === 17) {
    const base = id === 16 ? "#373046" : "#ec3150";
    oval(15, 9, 16, 12, ink);
    oval(15, 9, 15, 11, base);
    if (id === 16) {
      for (const x of [5, 25]) {
        poly(ink, x - 6, 5, x, -8, x + 6, 5);
        poly("#974c75", x - 4, 3, x, -5, x + 4, 3);
      }
      box(0, 8, 31, 4, ink);
      if (!back) bow(b, 20, 8, "#ff95ae", "#b12b57");
    } else {
      for (let x = 5; x <= 25; x += 5) box(x, 2 + (x % 2) * 4, 2, 2, cream);
      line("#288341", 1, 7, -3, 15, 0, 16, -5, 16, 0, 23, -3);
      box(0, 9, 31, 3, "#a81c49");
      flower(7, 8);
    }
  } else if (id === 18) {
    for (let i = -2; i <= 2; i++) {
      const x = 15 + 6 * i,
        y = -7 + Math.abs(i) * 3;
      poly("#254880", x - 5, 9, x, y, x + 5, 9);
      poly("#80e3ff", x - 4, 8, x, y + 2, x + 4, 8);
      line(cream, 0, x, y + 2, x, 7);
    }
    line("#39639a", 2, 1, 7, 15, 9, 29, 7);
    line(cream, 0, 2, 7, 15, 9, 28, 7);
    jewel(b, 15, 7, gold);
  } else if (id === 19) {
    oval(15, -5, 16, 3, "#ac672d");
    oval(15, -6, 16, 2, gold);
    oval(15, -6, 13, 1, "#fffce0");
    jewel(b, 3, -7, cream);
    jewel(b, 26, -4, cream);
  } else {
    poly(ink, 0, 9, 11, -9, 23, -11, 17, -7, 30, 9);
    poly("#572d85", 3, 9, 12, -8, 19, -10, 15, -7, 27, 9);
    box(5, 5, 21, 3, "#bb3d86");
    oval(15, 10, 21, 3, ink);
    oval(15, 10, 20, 2, "#342054");
    jewel(b, 8, 6, gold);
  }
}
