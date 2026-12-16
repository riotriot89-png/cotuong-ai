import { pen, ink, cream, gold, skin, blush, red } from "./pixels.js";
import {
  fabrics,
  lower,
  footwear,
  jacket,
  trouser,
  dress,
  kicks,
} from "./fashion.js";
import { head } from "./head.js";

// Each material has a shadow, midtone and highlight. Preserve shop IDs.
const modern = [
  ["#671932", "#b82843", "#ff6870"],
  ["#12656a", "#38bdac", "#a0ffe1"],
  ["#21365d", "#3873ae", "#90d9ff"],
  ["#151832", "#39347a", "#8769ff"],
  ["#722f49", "#b16c59", "#f3b989"],
  ["#151729", "#303149", "#636685"],
  ["#226184", "#5dc8e4", "#ccfaff"],
  ["#3d206b", "#7447be", "#c6aaff"],
  ["#966b55", "#e2bf98", "#fff6dc"],
  ["#a73858", "#ed7897", "#ffbdb6"],
  ["#132d38", "#204658", "#498299"],
  ["#442479", "#9955c5", "#f1a3ff"],
];
const shirts = [
  ["#123637", "#21665c", "#389886"],
  ["#781626", "#c0242a", "#ef4334"],
  ["#163563", "#306eb9", "#63bce2"],
  ["#211944", "#423d83", "#7678c6"],
  ["#ad4a10", "#e98e16", "#ffe577"],
  ["#13342f", "#217455", "#62b652"],
  ["#83311d", "#b84c34", "#e97740"],
  ["#491732", "#822651", "#c54266"],
  ["#ad5115", "#f6ab19", "#ffe480"],
  ["#782020", "#bd3724", "#ef6352"],
  ["#411f46", "#843d91", "#bd79d4"],
  ["#254223", "#548837", "#a1cf5a"],
  ["#a66846", "#eac193", "#fff1d3"],
];
const pants = [
  ["#291c29", "#433347", "#605068"],
  ["#152644", "#265a8c", "#5189b5"],
  ["#744023", "#b2713b", "#e5a558"],
  ["#7a1928", "#b32a41", "#ed5b5e"],
  ["#381638", "#632968", "#964c9b"],
  ["#0d4246", "#136e77", "#3eb9a8"],
  ["#9f254e", "#e35a82", "#ffb9ad"],
  ["#181925", "#333443", "#545872"],
  ["#17332d", "#396548", "#6ba35b"],
  ["#293824", "#637346", "#a3b679"],
  ["#22436c", "#568bc7", "#a7dfff"],
  ["#191623", "#343143", "#817b94"],
  ["#84738e", "#e1dbea", "#fffaf7"],
  ["#006674", "#10b5b5", "#87ffdd"],
  ["#49233b", "#9c2354", "#ff689b"],
  ["#926851", "#eac6a2", "#fff1db"],
  ["#202952", "#3451ad", "#86baff"],
];
const shoes = [
  "#b85a29",
  "#ffefce",
  "#d13228",
  "#f0a646",
  "#662a24",
  "#ffa61f",
  "#2868ae",
  "#fa767a",
  "#65331c",
  "#e63445",
  "#bafa32",
  "#fff6e2",
  "#292936",
  "#ff8dc0",
  "#658044",
  "#27b6ef",
  "#9256ff",
];
const rust = "#8c2423";
function shoe(b, id, x, y, back) {
  const { box, oval, line } = b;
  const style = footwear[id - 17];
  const base = style?.[1] ?? shoes[id];
  const boot = style?.[3] === "boot" || [2, 5, 8, 9, 11, 14, 16].includes(id);
  if (boot) {
    box(x - 3, y - 9, 7, 7, ink);
    box(x - 2, y - 8, 5, 5, base);
    box(x - 3, y - 8, 7, 1, gold);
    box(x - 2, y - 6, 1, 2, cream);
  }
  const k = back ? 0 : 1;
  box(x - 3, y - 4, 7, 4, ink);
  box(x - 2, y - 5, 5, 2, ink);
  box(x - 1, y - 3, 6 + k, 4, ink);
  box(x - 2, y - 1, 7, 3, ink);
  const open = [0, 3, 7].includes(id);
  box(x - 2, y - 3, 5, 3, open ? skin : base);
  box(x + 2, y - 2, 2 + k, 2, open ? skin : base);
  box(x - 1, y - 4, 4, 1, open ? blush : base);
  if (open) {
    box(x - 2, y - 3, 1, 3, base);
    line(base, 0, x - 1, y - 4, x + 2, y - 2, x + 2, y - 1);
    if (back) box(x - 2, y - 3, 5, 1, base);
  } else box(x + 1, y - 3, 2, 1, "#fff0c4");
  if (id === 6 || id === 1) {
    box(x - 2, y, 7, 1, cream);
    line(id === 1 ? red : cream, 0, x - 1, y - 4, x, y - 3);
  } else box(x - 2, y, 7, 1, id === 0 ? "#6f3823" : "#492126");
  if (style) kicks(b, style, x, y, back);
  else if (id >= 9) {
    const trim = [
      cream,
      ink,
      "#bb8252",
      cream,
      "#973166",
      gold,
      "#12377a",
      cream,
    ][id - 9];
    box(x - 2, y, 7, 1, trim);
    if (id % 2) box(x - 2, y - 1, 7, 1, cream);
    line(trim, 0, x - 2, y - 3, x, y - 2, x + 2, y - 4);
    if (boot) box(x - 3, y - 8, 7, id === 11 ? 3 : 1, trim);
    else box(x + 3, y - 2, 2, 2, trim);
  }
  if (id === 7) box(x, y - 4, 2, 2, cream);
}
function legs(b, p, show, back, step, lift, bend, seat) {
  const { line, poly, box } = b;
  const kind = p.pants || 0,
    cut = lower[kind - 17],
    skirt = cut?.skirt || [3, 6, 8, 12, 14].includes(kind);
  const [dark, main, light] = cut?.colors ?? pants[kind];
  function leg(s) {
    const seated = !!seat;
    const swing = s * (back ? -1 : 1) * step.x;
    const rise = s === 1 ? step.up : step.down;
    const x = seated
      ? seat.foot.x
      : (step.walk ? 2 : 5) * s + Math.round(1.24 * swing);
    const y = seated ? seat.foot.y : -2 - rise;
    const kx = seated ? Math.max(9, x + 2) : Math.round((x + 4 * s) / 2) + rise;
    const ky = seated
      ? -15 + Math.round((y + 14) * 0.22)
      : -11 - Math.floor(rise * 0.5) + bend;
    const start = seated ? 0 : s * 3;
    if (show("pants")) {
      if (show("shoes")) {
        line(ink, 3, start, -19 - lift, kx, ky, x, y - 3);
        line(blush, 2, start, -19 - lift, kx, ky, x, y - 3);
        line(skin, 1, kx + 1, ky, x + 1, y - 3);
      }
      if (!skirt) {
        const short =
          cut?.style === "short" || kind === 13 || kind === 2 || kind === 5;
        const endX = short ? kx : x,
          endY = short ? ky + (kind === 5 ? -1 : 1) : y - 5;
        const path = [start, -19 - lift + bend, kx, ky, endX, endY];
        line(ink, cut?.wide || [4, 9, 15].includes(kind) ? 5 : 4, ...path);
        line(dark, cut?.wide || [4, 9, 15].includes(kind) ? 4 : 3, ...path);
        line(main, 2, ...path);
        line(light, 0, start + 1, -17 - lift, kx + 2, ky);
        box(endX - 3, endY, 7, 2, dark);
        box(endX - 2, endY, 5, 1, kind === 1 ? "#73adce" : light);
        if (kind === 9) {
          box(kx - 3, ky - 3, 7, 5, dark);
          box(kx - 2, ky - 2, 5, 3, main);
          box(kx - 2, ky - 2, 5, 1, light);
        }
        if (kind === 10 || kind === 15) box(kx - 2, ky + 1, 5, 1, cream);
        if ([11, 13, 16].includes(kind))
          line(
            kind === 11 ? "#bbff45" : cream,
            0,
            start + s * 2,
            -17 - lift,
            kx + s * 2,
            ky,
            endX + s * 2,
            endY,
          );
        if (cut)
          trouser(b, cut, kx, ky, endX, endY, s, start, -17 - lift + bend);
        else if (!short) line(dark, 0, kx - 2, ky - 1, kx, ky, kx - 2, ky + 1);
      }
    }
    if (show("shoes")) shoe(b, p.shoes || 0, x, y, back);
  }
  if (!seat) leg(back ? -1 : 1);
  leg(back ? 1 : -1);
  if (show("pants") && skirt) {
    if (cut) return dress(b, cut, seat, step, lift, bend);
    const right = seat ? Math.max(14, seat.foot.x + 6) : 12;
    poly(ink, -7, -20, 7, -20, right, -10, right, -8, 0, -6, -12, -8);
    poly(main, -6, -19, 6, -19, right - 2, -10, right - 2, -9, 0, -7, -10, -9);
    for (let i = -2; i <= 2; i++) line(dark, 0, i * 2, -17, i * 4, -10);
    line(cream, 0, -10, -10, 0, -9, right - 2, -10);
    if (kind === 12 || kind === 14)
      line(kind === 12 ? "#3553ab" : ink, 0, -9, -12, 0, -11, right - 3, -12);
    if (kind === 14) for (let j = -7; j < 9; j += 4) box(j, -16, 1, 7, light);
    if (kind === 8) line(gold, 0, -8, -13, 0, -12, right - 4, -13);
    if (kind === 6) b.flower(-5, -12);
  }
}
function blouse(b, p, only, back, step, seat, bend) {
  const { line, box, poly, oval, flower } = b;
  const top = p.outfit || 0,
    male = p.model === "m";
  const fabric = fabrics[top - 21];
  const [dark, base, lit] = fabric
    ? fabric.colors
    : top >= 9
      ? modern[top - 9]
      : shirts[top || (p.coat ? 8 + p.coat : male ? 12 : 0)];
  const long = [1, 4, 5, 7].includes(top);
  const shift = seat ? seat.shift : bend;
  const sleeve = (s) => {
    const reach = seat?.grip;
    const x = reach
      ? reach.x + (s === 1 ? 2 : 0) - shift
      : only
        ? s * 16
        : s * (step.walk ? 7 : 11) -
          Math.round(1.38 * step.x * s) +
          (s < 0 ? 2 : 1) * bend;
    const y = reach
      ? reach.y + 18
      : only
        ? -12
        : -2 - Math.floor(Math.abs(step.x) * 0.43) + Math.floor(bend * 0.4);
    const sx = s * 5,
      sy = -13;
    const ex = Math.round((sx + x) / 2),
      ey = Math.round((sy + y) / 2) + (reach ? 2 : 0);
    const rolled =
      fabric?.sleeve === "short" || [0, 2, 6, 12, 15, 19].includes(top);
    const cuffX = reach ? x - 4 : Math.round(x + (ex - x) * 0.45),
      handY = reach ? y : y - 4;
    if (!only) {
      line(ink, 3, ex, ey, x, y);
      line(blush, 2, ex, ey, x, y);
      oval(x, y, 2, 2, skin);
      box(x - 2, y + 1, 3, 1, blush);
    }
    const path = rolled ? [sx, sy, ex, ey] : [sx, sy, ex, ey, cuffX, handY];
    line(ink, 4, ...path);
    line(dark, 3, ...path);
    line(top === 9 || top === 13 ? cream : base, 2, ...path);
    line(lit, 1, sx - 1, sy, ex - 1, ey - 1);
    if (fabric) {
      const accent = fabric.colors[3];
      if (fabric.sleeve === "puff") {
        oval(ex, ey, 5, 5, ink);
        oval(ex, ey, 4, 4, base);
        line(lit, 1, ex - 2, ey - 1, ex, ey - 3);
      }
      if (fabric.sleeve === "stripe") {
        line(accent, 0, sx, sy - 2, ex, ey - 2, cuffX, handY - 1);
        box(ex - 2, ey, 5, 2, lit);
      }
      if (fabric.sleeve === "contrast") line(accent, 2, ...path);
      if (!reach)
        box((rolled ? ex : cuffX) - 2, (rolled ? ey : handY) + 2, 5, 1, accent);
      return;
    }
    if (rolled) {
      if (reach) line(male ? cream : lit, 0, ex, ey - 2, ex, ey + 2);
      else box(ex - 2, ey + 1, 5, 1, male ? cream : lit);
    } else if (!reach)
      box(cuffX - 2, handY + 2, 5, 1, top === 8 ? cream : gold);
  };
  if (!top && male && !only && !seat?.cabin) {
    const tip = -12 + Math.round(step.x / 3);
    poly(ink, -4, -17, -11, -16, -16, tip, -12, tip + 2, -10, tip + 4, -4, -11);
    poly(rust, -5, -16, -11, -15, -14, tip, -10, tip + 2, -4, -12);
    line(red, 0, -12, tip, -8, -15, -6, -15);
  }
  if (!seat?.cabin) sleeve(1);
  const end = long && !seat ? 10 : 2;
  const flare = long && !seat ? Math.round(step.x * 0.5) : 0;
  poly(
    ink,
    -5,
    -17,
    5,
    -17,
    8,
    -13,
    7,
    -6,
    9,
    end,
    2,
    end + 2,
    -10 + flare,
    end + 1,
    -7,
    -6,
    -8,
    -13,
  );
  poly(
    dark,
    -5,
    -16,
    5,
    -16,
    7,
    -13,
    6,
    -6,
    8,
    end - 1,
    2,
    end + 1,
    -8 + flare,
    end,
    -6,
    -6,
    -7,
    -12,
  );
  poly(
    base,
    -4,
    -15,
    4,
    -15,
    6,
    -11,
    5,
    -7,
    7,
    end - 2,
    2,
    end,
    -6 + flare,
    end - 1,
    -4,
    -7,
  );
  poly(lit, -2, -13, 4, -14, 6, -7, 3, -6, 4, -3, 0, -5);
  line(dark, 0, -3, -6, -1, -4, -2, -2);
  line(lit, 0, 5, -6, 6, -2, 6, end - 2);
  if (!back) {
    line(dark, 0, 3, -12, 3, -4, 4, 0);
    for (let y = -11; y < 0; y += 4) box(3, y, 1, 1, top === 0 ? lit : gold);
  }
  if (long) {
    if (top !== 1) {
      box(-7, -6, 14, 3, dark);
      box(-6, -5, 12, 1, top === 5 ? "#ff6b99" : gold);
      if (top === 7) for (let j = -5; j < 7; j += 3) box(j, -4, 2, 1, cream);
    }
    if (!seat) {
      poly(ink, -6, 0, -3, 1, -6, end + 1, -9 + flare, end + 1);
      poly(cream, -5, 2, -5, end, -8 + flare, end);
      line(gold, 0, -6, 1, -9 + flare, end - 1);
      const y = end - 4;
      poly(
        gold,
        -2,
        y - 1,
        2,
        y + 1,
        3,
        y - 3,
        5,
        y + 1,
        7,
        y - 1,
        5,
        y + 3,
        1,
        y + 3,
      );
      line("#fff09a", 0, 3, y - 2, 3, y + 1);
      box(3, y + 2, 1, 3, "#fa8125");
    } else box(4, -4, 2, 2, gold);
  }
  if (fabric) jacket(b, fabric, back, step, seat);
  else if (top >= 9) {
    const lime = "#baff39";
    box(-6, -13, 13, 14, base);
    box(-7, 0, 15, 2, dark);
    if ([9, 11, 14, 17, 18, 20].includes(top) && !back) {
      box(0, -13, 1, 14, cream);
      for (let y = -10; y < 0; y += 4) box(1, y, 1, 1, gold);
    }
    switch (top) {
      case 9:
        box(-7, 1, 15, 1, cream);
        line(cream, 0, 2, -10, 4, -6, 6, -10);
        break;
      case 10:
        line(dark, 2, -6, -14, 0, -10, 6, -14);
        if (!back) {
          for (const x of [-2, 2]) box(x, -10, 1, 5, cream);
          poly(dark, -5, -1, -3, -5, 3, -5, 5, -1);
        }
        break;
      case 11:
        for (const x of [-6, 2]) {
          box(x, -9, 5, 5, dark);
          box(x, -9, 5, 2, lit);
          box(x + 2, -7, 1, 1, gold);
        }
        break;
      case 12:
        box(-5, -10, 4, 7, cream);
        box(-4, -9, 2, 5, base);
        line(cream, 0, 1, -10, 5, -10, 2, -4);
        box(-7, -1, 15, 1, lit);
        break;
      case 13:
        for (const x of [-4, 0, 4])
          poly(x ? cream : dark, x, -12, x + 2, -7, x, -3, x - 2, -7);
        break;
      case 14:
        line("#ff7d29", 1, -6, -10, 0, -4, 6, -10);
        box(-7, 0, 15, 1, gold);
        break;
      case 15:
        for (let y = -11; y < 0; y += 4) box(-6, y, 13, 2, cream);
        line(dark, 1, -5, -14, 0, -10, 5, -14);
        break;
      case 16:
        poly(dark, -7, -11, 6, -5, 7, 0, -7, 0);
        line(lime, 0, -6, -12, 6, -6);
        box(0, -13, 1, 14, cream);
        break;
      case 17:
        if (!back) {
          poly(cream, -5, -14, 5, -14, 0, -3);
          line(ink, 1, 0, -12, 0, -7);
          for (const s of [-1, 1])
            line(dark, 0, 6 * s, -13, 3 * s, -10, 5 * s, -9, 0, -2);
        }
        break;
      case 18:
        for (const x of [-5, 3]) box(x, -5, 4, 4, lit);
        flower(-3, -9);
        break;
      case 19:
        poly(lime, 1, -13, -5, -6, 0, -6, -2, -1, 5, -9, 1, -9);
        break;
      case 20:
        for (let y = -12; y < 0; y += 4) {
          box(-7, y, 15, 1, lit);
          box(-7, y + 3, 15, 1, dark);
        }
        break;
    }
  }
  if (top === 2) {
    line(cream, 1, -5, -15, 2, -11, 5, -14);
    line(red, 1, 2, -10, 4, -7);
  }
  if (top === 3) {
    flower(-3, -4);
    box(3, -2, 2, 1, gold);
  }
  if (top === 6) {
    poly("#b65d1b", -6, -15, 5, -15, 8, 3, 0, 5, -9, 3);
    poly("#ffbb29", -5, -14, 4, -14, 7, 2, 0, 4, -7, 2);
    box(-3, -5, 7, 5, "#e28518");
    box(-2, -4, 5, 3, "#ffd955");
  }
  if (top === 8) {
    box(-1, -15, 2, 17, cream);
    box(3, -5, 4, 3, dark);
    box(3, -5, 4, 1, lit);
  }
  if (!top) {
    if (!male) {
      line(ink, 1, 6, -14, -6, -1);
      line("#9b5426", 0, 6, -14, -6, -1);
      if (!seat) {
        box(-10, -4, 9, 8, ink);
        box(-9, -3, 7, 6, "#763b21");
        box(-9, -3, 7, 3, "#b56830");
        box(-6, -1, 2, 2, gold);
      }
    } else {
      box(-7, 0, 15, 2, ink);
      box(0, 0, 3, 2, gold);
    }
    if (male) {
      line(rust, 2, -5, -16, -1, -13, 5, -15);
      line(red, 1, -5, -17, 0, -14, 5, -16);
      line(rust, 1, -1, -13, -2, -7);
      line(red, 0, -2, -13, -3, -8);
    } else {
      line(rust, 1, -5, -16, 2, -13, 6, -15);
      line(red, 0, -4, -16, 2, -14, 6, -16);
      box(1, -14, 3, 3, red);
      box(2, -14, 1, 1, "#ff9461");
      line(red, 0, 2, -12, 0, -9, 3, -11, 5, -10);
    }
  }
  if (!seat?.cabin) sleeve(-1);
}
// Origin at ground contact. Hands and feet on a vehicle are supplied by
// driver.js in world units relative to the hip, never relative to the head.
const unit = 1.6,
  origin = 40,
  ground = 76;
const frames = new Map(),
  faces = new Map();
const strides = [
  [0, 4, 0],
  [4, 2, 0],
  [6, 0, 0],
  [4, 0, 1],
  [0, 0, 4],
  [-4, 0, 2],
  [-6, 0, 0],
  [-4, 1, 0],
];
function point(pos) {
  return (
    pos && { x: Math.round(pos.x / unit), y: Math.round(pos.y / unit) - 18 }
  );
}
function key(p) {
  return [
    p.model,
    p.coat,
    p.outfit,
    p.hair,
    p.hat,
    p.glasses,
    p.pants,
    p.shoes,
  ].join("/");
}
function sprite(p, t, f, back, only, seat) {
  const walk = f && f !== 9;
  const phase = walk ? (f - 1) % 8 : 0;
  const bend = f === 9 ? [0, 1, 3, 5, 6, 5, 2, 1][Math.floor(t / 82) % 8] : 0;
  const blink = !only && t % 3800 > 3660;
  const lift = walk
    ? Number(phase % 4 === 0)
    : !seat && !only && t % 2900 > 1620
      ? 1
      : 0;
  const sway = walk ? Math.sign(strides[phase][0]) : 0;
  const id = [
    key(p),
    back,
    only,
    phase,
    !!walk,
    bend,
    blink,
    lift,
    seat?.foot?.x,
    seat?.foot?.y,
    seat?.grip?.x,
    seat?.grip?.y,
    seat?.shift,
    seat?.cabin,
  ].join(":");
  if (frames.has(id)) return frames.get(id);
  const cv = document.createElement("canvas");
  cv.width = 88;
  cv.height = 96;
  const c = cv.getContext("2d");
  c.translate(origin, ground);
  const b = pen(c);
  const [x, up, down] = walk ? strides[phase] : [0, 0, 0];
  const step = { walk, x: back ? -x : x, up, down };
  const show = (k) => !only || only === k;
  if (!seat?.cabin && (show("pants") || show("shoes")))
    legs(b, p, show, back, step, lift, Math.floor(bend * 0.6), seat);
  const shift = seat ? seat.shift : bend;
  if (show("outfit")) {
    c.save();
    c.translate(shift, -18 - lift + Math.floor(bend * 0.6));
    blouse(b, p, only, back, step, seat, bend);
    c.restore();
  }
  if (!only || show("hair") || show("hat") || show("glasses")) {
    c.translate(-15 + shift * 2, -60 - lift + bend);
    head(c, b, p, back, only, blink, sway);
  }
  if (frames.size >= 96) frames.delete(frames.keys().next().value);
  frames.set(id, cv);
  return cv;
}
function draw(c, frame, seatOffset) {
  c.save();
  // At map scale a filtered downsample preserves single-pixel details.
  c.imageSmoothingEnabled = Math.abs(c.getTransform().a) * unit < 1;
  c.drawImage(
    frame,
    -origin * unit,
    (seatOffset - ground) * unit,
    frame.width * unit,
    frame.height * unit,
  );
  c.restore();
}
export function tailor(c, p, t = 0, f = 0, back = false, only = "") {
  draw(c, sprite(p, t, f, back, only, null), 0);
}
export function seated(
  c,
  p,
  t,
  { foot = { x: 14, y: 24 }, grip, lean = 0, cabin = false } = {},
) {
  draw(
    c,
    sprite(p, t, 0, false, "", {
      foot: point(foot),
      grip: point(grip),
      shift: Math.round(lean * 10),
      cabin,
    }),
    18,
  );
}
export function drawFace(cv, p) {
  const c = cv.getContext("2d");
  const size = p.hat ? 44 : 36;
  c.clearRect(0, 0, cv.width, cv.height);
  c.imageSmoothingEnabled = false;
  c.drawImage(
    sprite(p, 0, 0, false, "", null),
    origin - size / 2,
    ground - 60 - (p.hat ? 10 : p.hair === 1 ? 7 : 4),
    size,
    size,
    0,
    0,
    cv.width,
    cv.height,
  );
}
export function tailoredFace(p) {
  const id = key(p);
  if (!faces.has(id)) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 96;
    drawFace(cv, p);
    if (faces.size >= 128) faces.delete(faces.keys().next().value);
    faces.set(id, cv.toDataURL());
  }
  return faces.get(id);
}
