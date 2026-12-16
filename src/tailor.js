import { brush, ink, gold, cream } from "./brush";
import { head, front } from "./head";
const fabrics = [
  ["#0b4642", "#197765", "#53b793"],
  ["#7e1228", "#c21e3b", "#ff6558"],
  ["#102b57", "#205ba4", "#67cbe5"],
  ["#1c1741", "#353677", "#636eb8"],
  ["#aa4b0c", "#f89c0a", "#fff073"],
  ["#14382b", "#23865e", "#9ad775"],
  ["#74301c", "#c56035", "#ffa75f"],
  ["#3e1732", "#90284e", "#e66c78"],
  ["#a85212", "#f8a817", "#ffed68"],
  ["#7b1f19", "#c53c30", "#fa7953"],
  ["#45244b", "#894da1", "#bd80ca"],
  ["#29411c", "#589632", "#a1ca64"],
];
const lower = [
  "#563637",
  "#2c6698",
  "#bc7a43",
  "#bd3346",
  "#622f68",
  "#119395",
  "#ee6684",
  "#30304a",
  "#37684d",
];
const footwear = [
  "#844436",
  "#fff6dc",
  "#d63332",
  "#f5b45a",
  "#572c32",
  "#ffbf19",
  "#2974ab",
  "#f78986",
  "#56291e",
];
const skin = "#ffb47a",
  shadow = "#35132155",
  shine = "#fff8cd68";
export function tailor(
  c,
  p,
  t = 0,
  f = 0,
  back = false,
  only = "",
  seat = null,
) {
  if (!only && !front.naturalWidth) return;
  const top = p.outfit || 0,
    leg = p.pants || 0,
    shoe = p.shoes || 0;
  const [dark, cloth, light] = fabrics[top || (p.coat ? 8 + p.coat : 0)];
  const tr = lower[leg],
    leather = footwear[shoe];
  const skirt = [3, 6, 8].includes(leg),
    long = [1, 4, 5, 7].includes(top);
  const show = (k) => !only || only === k;
  const moving = f && f !== 9,
    phase = t / 139,
    step = moving ? Math.sin(phase) : 0;
  const bend = f === 9 ? 0.58 - 0.32 * Math.cos(t / 145) : 0;
  const breathe = only ? 0 : Math.sin(t / 560);
  const lift = moving ? 1.45 * (1 - step * step) : 0;
  c.save();
  const b = brush(c),
    { path, line, oval, shade, flower } = b;
  // Feet retain their ground contact while the opposite knee lifts.
  function foot() {
    const boot = [2, 5, 8].includes(shoe),
      sandal = [0, 3, 7].includes(shoe);
    if (boot) {
      path(
        "M-5 -10Q0 -8 5 -10L4 0L-4 1Z",
        shade(-5, 0, 5, 0, ink, leather, leather, ink),
      );
      line("M-5 -9Q0 -7 5 -9", gold, 1.2);
      line("M2 -7V-4", shine, 1);
    }
    path(
      "M-5 0Q2 2 9 0Q11 4 5 4H-4Q-6 4 -5 0Z",
      shoe === 1 || shoe === 6 ? "#fff3d2" : "#53312a",
    );
    path(
      "M-5 1L-5 -3Q-4 -5 -2 -4L3 -5Q4 -3 8 -2Q11 0 9 2Q0 3 -5 1Z",
      sandal ? skin : leather,
    );
    if (sandal)
      path("M-5 -4L0 -1L4 -4L7 -2L3 2L-1 2L-5 -1Z", leather, ink, 0.55);
    if (shoe === 1 || shoe === 6)
      line("M0 -3L2 0M3 -3L5 0", shoe === 1 ? "#e45840" : cream, 1);
    if (shoe === 7) flower(3, -2, 2);
    line("M-4 1Q1 3 9 1", shoe === 6 ? cream : gold, 0.7);
    line("M6 -1L8 0", shine, 1.1);
  }
  function legPart(s) {
    c.save();
    const swing = step * s * (back ? -1 : 1);
    const up = moving ? Math.max(0, Math.cos(phase) * s) * 4.2 : 0;
    const angle = -0.07 * s - 0.35 * swing;
    c.translate(5.1 * s, -30 - lift);
    c.rotate(angle);
    c.scale(1, (26 + lift - up) / (26 * Math.cos(angle)));
    if (show("pants")) {
      if (!only)
        path(
          "M-5 0H5L3 27H-3Z",
          shade(-4, 0, 4, 0, "#c77051", skin, "#ffcf96"),
        );
      const end = [22, 21, 14, 6, 22, 10, 6, 23, 6][leg];
      if (!skirt) {
        c.save();
        c.scale(leg === 4 ? 1.16 : 1, end / 22);
        path(
          "M-6 -3L5 -3Q8 6 5 12L6 14L5 16L6 21Q0 24 -6 21L-5 18L-7 17L-6 12Q-8 5 -6 -3Z",
          shade(-7, 0, 6, 0, "#301e2a", tr, tr, "#352030"),
        );
        path("M-6 3L3 3L-4 6L-6 14L-3 13L-5 16L-6 16Z", shadow, null);
        line("M2 4L4 11L1 14L4 13M-5 16L0 18", shine, 0.7);
        path(
          "M-6 19Q0 21 6 19L6 22Q0 24 -6 22Z",
          leg === 1 ? "#70a0be" : tr,
          ink,
          0.48,
        );
        line("M-5 20Q0 22 5 20", shine, 0.65);
        c.restore();
      }
    }
    if (show("shoes")) {
      c.translate(0, 26);
      c.rotate(-angle);
      c.scale(1, (26 * Math.cos(angle)) / (26 + lift - up));
      c.rotate(up * 0.051);
      if (s < 0 && !moving) c.scale(0.71, 1);
      foot();
    }
    c.restore();
  }
  if (!seat) {
    legPart(back ? -1 : 1);
    legPart(back ? 1 : -1);
  }
  c.translate(0, -30 - lift + 3 * bend);
  if (seat && !seat.cabin) {
    seatedLeg();
  }
  if (!seat && skirt && show("pants")) {
    path(
      "M-11 -5L11 -5Q14 4 19 12Q4 18 -19 12Q-14 2 -11 -5Z",
      shade(-18, 1, 19, 3, ink, tr, tr, ink),
    );
    for (let i = -2; i <= 2; i++) {
      c.save();
      c.translate(i * 4, 0);
      c.rotate(-i * 0.15);
      path("M0 0L3 14L-1 14Z", shadow, null);
      line("M-1 2L-2 13", leg === 8 ? gold : shine, 0.7);
      c.restore();
    }
    line("M-16 10Q0 15 16 10", cream, 0.9);
    if (leg === 8) line("M-14 6Q0 10 14 6", gold, 0.6);
    if (leg === 6) flower(-10, 8, 3);
  }
  c.rotate(0.43 * bend + 0.034 * step + (seat?.lean || 0));
  c.translate(0, breathe * 0.52);
  // The hip is the origin for the bike saddle. The knee bends toward
  // the front wheel and follows the pedal independently from the torso.
  function seatedLeg() {
    const { x, y } = seat.foot;
    const knee = Math.max(10, x + 2),
      rise = Math.min(10, y * 0.28);
    const shin = "M" + knee + " " + rise + "L" + x + " " + y;
    line(shin, ink, 10);
    line(shin, skin, 8.6);
    if (skirt) {
      path(
        "M-10 -6Q0 -7 " +
          (knee + 4) +
          " " +
          (rise - 5) +
          "L" +
          (knee + 6) +
          " " +
          (rise + 5) +
          "Q0 12 -10 5Z",
        tr,
      );
      line("M-6 5Q4 8 " + (knee + 5) + " " + (rise + 3), cream, 1);
    } else {
      const shorts = leg === 2 || leg === 5;
      const trouser =
        "M-5 -2Q1 -2 " +
        knee +
        " " +
        rise +
        "L" +
        (shorts ? knee : x) +
        " " +
        (shorts ? rise + 2 : y - 3);
      line(trouser, ink, 12);
      line(trouser, shade(0, -4, 3, y, ink, tr, tr, ink), 10.4);
      line("M-4 1Q3 1 " + (knee - 1) + " " + (rise + 2), shine, 0.7);
      line("M" + (knee - 4) + " " + rise + "l5 1 -4 2", shadow, 1.1);
    }
    c.save();
    c.translate(x, y);
    foot();
    c.restore();
  }
  function reach() {
    const { x, y } = seat.grip,
      angle = seat.lean;
    c.save();
    c.rotate(-angle);
    c.translate(0, -breathe * 0.52);
    const sx = -8 + angle * 20,
      sy = -19 - angle * 8;
    const ex = (sx + x) / 2 - 1,
      ey = (sy + y) / 2 + 4;
    const full = "M" + sx + " " + sy + "L" + ex + " " + ey + "L" + x + " " + y;
    const sleeve = [0, 2, 6].includes(top)
      ? "M" + sx + " " + sy + "L" + ex + " " + ey
      : full;
    line(full, ink, 7.2);
    line(full, skin, 5.8);
    line(sleeve, ink, 9.2);
    line(sleeve, shade(sx, sy - 3, sx - 4, sy + 5, light, cloth, dark), 7.8);
    c.save();
    c.translate(ex, ey);
    c.rotate(Math.atan2(ey - sy, ex - sx));
    line("M-1 -4V4", dark, 2.6);
    line("M-1 -4V4", top === 0 ? cream : gold, 1.5);
    c.restore();
    oval(x, y, 3.7, 3.4, skin);
    line("M" + (x - 1) + " " + (y - 2) + "l3 2", "#aa5336", 0.72);
    c.restore();
  }
  function arm(s) {
    c.save();
    c.translate(s * 10, -20);
    c.rotate(
      only
        ? -0.79 * s
        : -s * (0.21 + 0.04 * breathe) +
            0.56 * step * s * (back ? -1 : 1) -
            bend * 1.35,
    );
    if (!only) {
      path(
        "M-3 7H3L2.6 16C6 20 2 24 -1 22Q-5 21 -3 16Z",
        shade(-3, 14, 3, 17, "#c76143", skin, "#ffdaa0"),
      );
      line("M3 17Q0 16 1 19M-2 20L-1 22", "#b76148", 0.58);
    }
    const rolled = [0, 2, 6].includes(top);
    c.scale(1, rolled ? 0.73 : 1);
    path(
      "M-4 2Q-4 -4 1 -3Q5 -2 5 6L4 10L5 12L4 16L-4 16L-5 11L-4 9Z",
      shade(-5, 0, 5, 1, dark, cloth, light, cloth, dark),
    );
    path("M-4 7L2 10L-2 10L3 13L-5 12Z", shadow, null);
    path("M-5 13Q0 15 5 13L5 16Q1 18 -5 16Z", rolled ? cream : dark, ink, 0.6);
    line("M-4 14Q1 16 4 14", rolled ? "#d2a271" : gold, 0.85);
    c.restore();
  }
  if (show("outfit")) {
    if (!seat) arm(1);
    else if (seat.grip) {
      const { x, y } = seat.grip;
      const far = "M8 -17L" + (x + 3) + " " + (y - 1);
      line(far, ink, 6);
      line(far, dark, 4.5);
      oval(x + 3, y - 1, 2.8, 2.8, skin);
    }
    if (!only)
      path(
        "M-4 -29H4L5 -21L1 -16L-5 -21Z",
        shade(0, -27, 0, -20, "#833e28", "#da7b4a", skin),
      );
    c.save();
    if (p.model === "m") c.scale(1.09, 1);
    const weave = shade(-13, -5, 13, -10, dark, cloth, light, cloth, dark);
    path(
      "M-5 -24Q-16 -22 -11 -13L-10 -6L-14 3Q-8 6 2 4Q10 5 14 2L11 -8Q15 -22 5 -24L1 -20Z",
      weave,
    );
    path("M-11 -17L-7 -10L1 -7L-9 -8L-6 -5L-10 2L-13 3L-10 -6Z", shadow, null);
    line("M7 -13L2 -8L8 -10M-6 -4L-3 -3", shine, 0.83);
    if (long && seat) {
      path("M-11 -6Q0 -4 10 -6L16 1Q5 6 -12 3Z", weave);
      line("M-10 -5Q0 -3 10 -5", top === 5 ? "#db2963" : gold, 2);
      flower(5, 0, 2);
    }
    if (long && !seat) {
      path(
        "M-11 -7L11 -7Q12 2 17 12Q7 11 4 8L3 14Q-9 15 -17 10Q-12 4 -11 -7Z",
        weave,
      );
      line("M-16 9Q-7 13 2 12L4 6L15 10", gold, 0.82);
      path(
        "M-11 -8Q0 -6 11 -8L11 -4Q-1 -2 -11 -4Z",
        top === 5 ? "#db2963" : gold,
      );
      if (top === 7)
        for (let i = -2; i <= 2; i++)
          path("M" + i * 4 + " -8l2 2 -2 2 -2 -2Z", dark, null);
      line("M-11 9Q0 3 -5 -5", dark);
      flower(-6, 4, 2.7, top === 4 ? "#ffe143" : cream);
      flower(-10, 8, 1.65);
    }
    if (!back) {
      path("M-6 -24L2 -18L6 -24L9 -22L2 -15L-9 -22Z", top === 2 ? cream : dark);
      line("M-6 -24L2 -18L6 -24M2 -17V-6", top === 2 ? cream : gold, 0.8);
      for (let i = 0; i < 3; i++)
        oval(2, -14 + 3.6 * i, 0.79, 0.79, gold, ink, 0.3);
      if (top === 2) path("M2 -17L7 -11L3 -12L1 -9L0 -15Z", "#dd3332");
      if (top === 3) {
        flower(-6, -6, 3);
        flower(-3, -3, 1.8);
      }
      if (top === 8) path("M5 -7H10V-3H5Z", dark);
    }
    if (top === 6) {
      path(
        "M-10 -22L-7 -22L-5 -14H6L7 -22L10 -21L8 -10L14 6Q0 10 -14 6L-8 -10Z",
        cream,
      );
      path("M-5 -3H6V2Q0 8 -5 2Z", light);
      flower(0, 0, 2);
    }
    if (!top) {
      const strap = "M10 -22L-10 0";
      line(strap, ink, 4.2);
      line(strap, "#8d4322", 3.1);
      line(strap, "#e69b4f", 0.62);
      if (!seat || !seat.grip) {
        path("M-15 -4L-5 -3L-6 6Q-12 8 -17 4Z", "#99502b");
        path("M-15 -4L-5 -3L-6 0L-12 2L-16 -1Z", "#d3843a");
        oval(-11, 1, 1, 1, gold);
      }
    }
    c.restore();
    if (seat?.grip) reach();
    else if (!seat?.cabin) arm(-1);
  }
  if (!only || ["hair", "glasses", "hat"].includes(only)) {
    c.translate(1, -36.6 + breathe * 0.36);
    c.rotate(
      -(seat?.lean || 0) * 0.64 + 0.024 * breathe - 0.05 * step + 0.13 * bend,
    );
    head(c, b, p, back, only);
  }
  c.restore();
}
// Local origin on the seat surface. Grip is optional for a relaxed pose.
export function seated(
  c,
  p,
  t,
  { foot = { x: 14, y: 24 }, grip, lean = 0, cabin = false } = {},
) {
  c.save();
  c.translate(0, 30);
  tailor(c, p, t, 0, false, "", { foot, grip, lean, cabin });
  c.restore();
}
const faces = new Map();
export function drawFace(cv, p) {
  if (!front.naturalWidth) {
    cv.pending = p;
    front.addEventListener(
      "load",
      () => {
        if (cv.pending === p) drawFace(cv, p);
      },
      { once: true },
    );
    return;
  }
  const c = cv.getContext("2d");
  c.save();
  c.clearRect(0, 0, 96, 96);
  const scale = p.hat ? 1.62 : 1.94;
  c.translate(48, (p.hat ? 58 : 52) + 68 * scale);
  c.scale(scale, scale);
  tailor(c, p);
  c.restore();
}
export function tailoredFace(p) {
  if (!front.naturalWidth)
    return p.model === "m" ? "/life/hair0m.webp" : "/life/hair0.webp";
  const key = [p.hair, p.hat, p.glasses, p.model, p.outfit, p.coat].join("/");
  if (!faces.has(key)) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 96;
    drawFace(cv, p);
    if (faces.size >= 128) faces.delete(faces.keys().next().value);
    faces.set(key, cv.toDataURL());
  }
  return faces.get(key);
}
