import frontUrl from "./art/faces.webp";
import rearUrl from "./art/nape.webp";
import { gold, ink, cream } from "./brush";
// Eye anchors in each 240 px tile, measured independently for lens alignment.
const eyes = [
  [128, 136, 186, 135],
  [120, 133, 179, 135],
  [123, 143, 181, 140],
  [116, 138, 175, 140],
  [120, 143, 178, 141],
  [134, 141, 192, 137],
  [122, 139, 182, 135],
  [118, 134, 176, 134],
  [119, 140, 178, 136],
  [122, 135, 182, 139],
];
const images = [new Image(), new Image()];
images[0].src = frontUrl;
images[1].src = rearUrl;
export const front = images[0];
export function head(c, b, p, back, only) {
  const { path, oval, line, shade, flower } = b;
  const hat = p.hat || 0,
    g = p.glasses || 0,
    id = p.hair ? p.hair + 1 : Number(p.model === "m");
  const [x, y, x2, y2] = eyes[id];
  const center = x + 6;
  const art = images[Number(back)].naturalWidth ? images[Number(back)] : front;
  const brim = [1, 4, 8].includes(hat);
  const straw = shade(
    -22,
    -28,
    19,
    -6,
    "#a65723",
    "#f4b961",
    "#fff2ae",
    "#f3bb60",
    "#c8772b",
  );
  const blue = shade(
    -19,
    -23,
    18,
    -6,
    "#112749",
    "#2664a0",
    "#5bb9da",
    "#12477b",
  );
  // Shade inside the brim behind the hair.
  if (brim && (!only || only === "hat"))
    oval(
      0,
      -6.7,
      hat === 8 ? 24 : 30,
      6.5,
      shade(0, -10, 0, 0, "#512219", "#b36225", "#fbbe56"),
      ink,
      1,
    );
  if ((!only || only === "hair") && art.naturalWidth) {
    c.save();
    if (hat && ![5, 6].includes(hat)) {
      c.beginPath();
      c.rect(-36, -11, 72, 45);
      c.clip();
    }
    const sx = (id % 5) * 240,
      sy = id >= 5 ? 240 : 0;
    c.drawImage(
      art,
      sx,
      sy,
      240,
      240,
      -(back ? 120 : center) * 0.2,
      -(back ? 136 : y) * 0.2,
      48,
      48,
    );
    if (hat && ![5, 6].includes(hat)) {
      path("M-16 -11H17V-5Q0 -9 -16 -4Z", "#62301739", null);
    }
    c.restore();
  }
  if (g && !back && (!only || only === "glasses")) {
    const metal =
      g === 8
        ? "#ffbd3c"
        : g === 1
          ? "#a95820"
          : g === 3
            ? "#a63653"
            : "#2d1d2d";
    const tint = [
      "",
      "#ffd47522",
      "#202039",
      "#d95774a0",
      "#93d6ff44",
      "#45233d",
      "#844121cc",
      "#208dbdaa",
      "#fff2b628",
    ][g];
    c.save();
    c.translate(-1.2, 0);
    c.rotate(Math.atan2(y2 - y, x2 - x));
    line("M-14 -2L-5 -1M4 -1Q6 -2.4 8 -1M16 -2L18 -3", metal, 1.1);
    for (const s of [-1, 1]) {
      c.save();
      c.translate(s < 0 ? 0 : (x2 - x) * 0.2, 0);
      c.scale(s * (s < 0 ? 1 : 0.87), 1);
      const lens = shade(
        -1,
        -5,
        2,
        4,
        g === 2 ? "#644968" : g === 7 ? "#93eeff99" : "#fff9ed66",
        tint,
        tint,
      );
      if (g === 4 || g === 5)
        path(
          g === 5
            ? "M-5 -2Q0 -4 7 -5L5 1C4 6 -5 6 -5 -2Z"
            : "M-5 -3Q-1 -4 5 -3L5 2Q4 5 -3 4Q-5 4 -5 -3Z",
          lens,
          metal,
          1,
        );
      else oval(0, 0, 5.2, g === 2 ? 3.9 : 5, lens, metal, 1);
      line("M-4 -2Q-2 -4 1 -4", "#ffffffb0", 0.6);
      oval(5, -1, 0.68, 0.68, gold, ink, 0.26);
      c.restore();
    }
    c.restore();
  }
  if (!hat || (only && only !== "hat")) return;
  if (hat === 1) {
    path(
      "M-30 -7Q-18 -18 -1 -30Q0 -31 1 -30Q17 -19 30 -7Q2 -14 -30 -7Z",
      straw,
      ink,
      1,
    );
    for (let i = -4; i <= 4; i++)
      line(
        "M0 -30L" + i * 6 + " " + (-10 + Math.abs(i) * 0.45),
        "#98542365",
        0.42,
      );
    for (let i = 1; i <= 6; i++) {
      c.save();
      c.translate(0, -30);
      c.scale(i / 7, i / 7);
      line("M-28 22Q0 16 28 22", "#a6622e88", 0.6);
      c.restore();
    }
    line("M-30 -7Q0 -14 30 -7", "#884027", 1.9);
    line("M-30 -7Q0 -14 30 -7", "#ffda82", 0.95);
    oval(0, -30, 1.4, 0.75, "#c4462a");
  } else if (hat === 4 || hat === 8 || hat === 2) {
    const cloth =
      hat === 2
        ? blue
        : hat === 4
          ? straw
          : shade(-15, -22, 18, -7, "#e47910", "#fff266", "#ffac13");
    path(
      hat === 2
        ? "M-20 -7C-22 -33 17 -33 20 -9Q0 -13 -20 -7Z"
        : "M-20 -7L-17 -22Q-15 -27 -2 -24Q15 -27 17 -22L20 -7Z",
      cloth,
      ink,
      1,
    );
    if (hat === 2) {
      line("M1 -26Q11 -22 10 -10", "#16365b", 0.7);
      oval(1, -25, 2, 1, blue);
      if (!back) flower(7, -17, 3);
    } else {
      path(
        "M-19 -14Q0 -18 19 -14L20 -9Q0 -13 -20 -9Z",
        hat === 4 ? "#bd3c26" : "#f68e17",
      );
      line("M-19 -14Q0 -18 19 -14", gold);
      if (hat === 4) flower(-14, -13, 4);
    }
    if (!back || hat !== 2)
      path(
        hat === 2
          ? "M-2 -10Q14 -13 27 -8Q31 -4 16 -5Z"
          : "M-29 -7Q0 -15 29 -7Q28 -4 19 -5Q0 -10 -20 -5Q-26 -4 -29 -7Z",
        cloth,
      );
  } else if (hat === 3) {
    path(
      "M-19 -7C-33 -14 -20 -26 -6 -26L-6 -29L-3 -29L-3 -26Q20 -27 21 -12L18 -8Q-2 -13 -19 -7Z",
      shade(-22, -13, 15, -22, "#791833", "#e84348", "#ff7f64", "#a11a35"),
    );
    line("M-19 -7Q0 -13 18 -8", "#71182e", 2);
    flower(-13, -12, 3.6);
  } else if (hat === 5) {
    path(
      "M-13 -17L-17 -28L-7 -23L0 -32L7 -23L17 -28L13 -17Q0 -20 -13 -17Z",
      straw,
    );
    line("M-13 -17Q0 -20 13 -17", gold, 2);
    path("M0 -27L3 -23L0 -19L-3 -23Z", "#d1334d");
  } else if (hat === 6) {
    for (const s of [-1, 1]) {
      c.save();
      c.scale(s, 1);
      path("M5 -20C6 -43 23 -42 16 -26L12 -19Z", cream);
      path("M8 -22Q14 -42 15 -31L11 -22Z", "#fc8d88", null);
      flower(11, -20, 3);
      c.restore();
    }
  } else {
    path(
      "M-19 -8L-20 -17C-32 -23 -18 -37 -10 -31Q0 -42 10 -31C21 -36 29 -23 20 -17L19 -8Q0 -13 -19 -8Z",
      shade(-20, -16, 20, -25, "#c59e88", "#fffef7", "#fff5d6", "#c39c89"),
    );
    line("M-19 -16Q0 -20 19 -16M-9 -19L-11 -24M8 -18L10 -23", "#b78f73", 1);
  }
}
