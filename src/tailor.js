import { pen, ink, cream, gold, skin, blush, red } from "./pixels.js";
import { head } from "./head.js";

// Each material has a shadow, midtone and highlight. Preserve shop IDs.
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
];
const rust = "#8c2423";
function shoe(b, id, x, y, back) {
  const { box, oval, line } = b;
  const base = shoes[id];
  const boot = [2, 5, 8].includes(id);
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
  if (id === 7) box(x, y - 4, 2, 2, cream);
}
function legs(b, p, show, back, step, lift, bend, seat) {
  const { line, poly, box } = b;
  const kind = p.pants || 0,
    skirt = [3, 6, 8].includes(kind);
  const [dark, main, light] = pants[kind];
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
        const short = kind === 2 || kind === 5;
        const endX = short ? kx : x,
          endY = short ? ky + (kind === 5 ? -1 : 1) : y - 5;
        const path = [start, -19 - lift + bend, kx, ky, endX, endY];
        line(ink, kind === 4 ? 5 : 4, ...path);
        line(dark, kind === 4 ? 4 : 3, ...path);
        line(main, 2, ...path);
        line(light, 0, start + 1, -17 - lift, kx + 2, ky);
        box(endX - 3, endY, 7, 2, dark);
        box(endX - 2, endY, 5, 1, kind === 1 ? "#73adce" : light);
        if (!short) line(dark, 0, kx - 2, ky - 1, kx, ky, kx - 2, ky + 1);
      }
    }
    if (show("shoes")) shoe(b, p.shoes || 0, x, y, back);
  }
  if (!seat) leg(back ? -1 : 1);
  leg(back ? 1 : -1);
  if (show("pants") && skirt) {
    const right = seat ? Math.max(14, seat.foot.x + 6) : 12;
    poly(ink, -7, -20, 7, -20, right, -10, right, -8, 0, -6, -12, -8);
    poly(main, -6, -19, 6, -19, right - 2, -10, right - 2, -9, 0, -7, -10, -9);
    for (let i = -2; i <= 2; i++) line(dark, 0, i * 2, -17, i * 4, -10);
    line(cream, 0, -10, -10, 0, -9, right - 2, -10);
    if (kind === 8) line(gold, 0, -8, -13, 0, -12, right - 4, -13);
    if (kind === 6) b.flower(-5, -12);
  }
}
function blouse(b, p, only, back, step, seat, bend) {
  const { line, box, poly, oval, flower } = b;
  const top = p.outfit || 0,
    male = p.model === "m";
  const [dark, base, lit] =
    shirts[top || (p.coat ? 8 + p.coat : male ? 12 : 0)];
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
    const rolled = [0, 2, 6].includes(top);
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
    line(base, 2, ...path);
    line(lit, 1, sx - 1, sy, ex - 1, ey - 1);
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
