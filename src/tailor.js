// All layers share the same 100-unit rig. Shop swatches use the very same paths.
const ink = "#432535",
  skin = "#ffc28e",
  sun = "#ffdd77";
const colors = [
  "#18867a",
  "#c52c44",
  "#307ac7",
  "#263768",
  "#efa71b",
  "#208966",
  "#bd632b",
  "#843985",
  "#ffd141",
];
const hairColors = [
  "#452426",
  "#362331",
  "#974934",
  "#262235",
  "#663529",
  "#74418b",
  "#aaa6ba",
  "#aa2948",
  "#235d6c",
];
const lower = [
  "#60383a",
  "#3975ac",
  "#bf8040",
  "#c5405a",
  "#764a9d",
  "#1e938b",
  "#fb8594",
  "#343750",
  "#448553",
];
export function tailor(c, p, t = 0, f = 0, back = false, only = "") {
  const top = p.outfit || 0,
    leg = p.pants || 0,
    hair = p.hair || 0,
    shoe = p.shoes || 0,
    hat = p.hat || 0,
    g = p.glasses || 0;
  const cloth = top
      ? colors[top]
      : [colors[0], "#c53c30", "#894da1", "#589632"][p.coat || 0],
    h = hairColors[hair],
    tr = lower[leg];
  const stride = f && f !== 9 ? Math.sin(t / 145) : 0,
    work = f === 9 ? Math.sin(t / 148) : 0;
  const show = (k) => !only || only === k;
  c.save();
  c.lineJoin = "round";
  c.lineCap = "round";
  function paint(a, fill, stroke = ink, w = 1.35) {
    if (fill) {
      c.fillStyle = fill;
      c.fill(a);
    }
    if (stroke) {
      c.lineWidth = w;
      c.strokeStyle = stroke;
      c.stroke(a);
    }
  }
  const path = (d, ...args) => paint(new Path2D(d), ...args);
  function oval(x, y, a, b, ...args) {
    let z = new Path2D();
    z.ellipse(x, y, a, b, 0, 0, 7);
    paint(z, ...args);
  }
  function silk(y, color) {
    const grad = c.createLinearGradient(-15, y, 15, y + 8);
    grad.addColorStop(0, ink);
    grad.addColorStop(0.35, color);
    grad.addColorStop(0.8, color);
    grad.addColorStop(1, ink);
    return grad;
  }
  function flower(x, y) {
    for (let j = 0; j < 5; j++)
      oval(
        x + 2 * Math.sin(j * 1.257),
        y + 2 * Math.cos(j * 1.257),
        1.7,
        1.7,
        "#fff0d0",
        null,
      );
    oval(x, y, 1.5, 1.5, "#ffb821", "#be521f", 0.6);
  }
  for (const side of [1, -1]) {
    c.save();
    c.translate(side * 6, -25);
    c.rotate(stride * side * 0.54);
    if (show("pants")) {
      path("M-6 0L6 0L5 22H-5Z", skin);
      const end = [19, 19, 12, 7, 20, 8, 7, 20, 8][leg];
      path("M-7 -5H6L" + (leg === 4 ? 9 : 6) + " " + end + "H-7Z", silk(0, tr));
      path("M-6 " + (end - 3) + "h11", null, "#ffffff61", 1.5);
    }
    if (show("shoes")) {
      c.translate(0, 22);
      const leather = [
        "#844436",
        "#fff6dc",
        "#d63332",
        "#f5b45a",
        "#572c32",
        "#ffbf19",
        "#2974ab",
        "#f78986",
        "#56291e",
      ][shoe];
      if ([2, 5, 8].includes(shoe)) path("M-6 -11H6L5 0H-6Z", leather);
      path("M-6 -4Q-2 -2 4 -5Q13 -4 11 2Q5 4 -6 2Z", leather);
      path("M-5 1Q2 3 10 1", null, shoe === 1 ? ink : sun, 1.4);
      if (shoe === 1 || shoe === 6)
        path("M2 -4l-1 3M5 -4L4 -1", null, "#df5957", 1.4);
    }
    c.restore();
  }
  c.translate(0, only ? 0 : -Math.abs(stride) * 2 + Math.sin(t / 460) * 0.7);
  if (show("pants") && [3, 6, 8].includes(leg)) {
    path("M-12 -31H12L19 -15Q0 -9 -19 -15Z", silk(-23, tr));
    for (let i = -2; i <= 2; i++)
      path("M" + i * 5 + " -28l" + i * 2 + " 13", null, "#fff6df72", 1.5);
    path("M-16 -18Q0 -14 16 -18", null, "#fff5c7", 1.4);
  }
  c.rotate(work * 0.15);
  if (show("outfit")) {
    for (const side of [1, -1]) {
      c.save();
      c.translate(side * 11, -44);
      c.rotate(-side * (only ? 0.88 : 0.38) + stride * side * 0.75 - work);
      if (!only) oval(0, 16, 4, 5, skin);
      path("M-4 -1Q0 -6 4 -1L5 13H-5Z", cloth);
      path("M-4 10H4", null, top === 2 ? "white" : sun, 1.5);
      c.restore();
    }
    path(
      "M-6 -48Q-16 -47 -12 -35L-14 -24Q0 -21 14 -24L12 -35Q15 -48 6 -48Z",
      silk(-41, cloth),
    );
    path("M-8 -48L1 -39L8 -48", skin);
    if ([1, 4, 5, 7].includes(top)) {
      path("M-12 -33L-17 -15L-5 -18L0 -26L14 -19L12 -34Z", cloth);
      path("M-11 -33Q0 -30 12 -33", null, top === 5 ? "#fe5972" : sun, 4);
      flower(-7, -37);
      flower(7, -26);
    }
    if (top === 6)
      path(
        "M-8 -47L-6 -38H6L8 -47L10 -45L9 -34L13 -21H-12L-9 -35L-10 -45Z",
        "#fff0d1",
      );
    if (!back) {
      path("M-10 -46L2 -38L10 -46", null, top === 2 ? "#fff" : sun, 2.5);
      for (let j = 0; j < 3; j++) oval(2, -36 + 4 * j, 1, 1, sun, null);
    }
  }
  c.translate(0, -65);
  c.rotate(stride * 0.04);
  if (show("hair")) {
    oval(0, -2, 23, 23, silk(-15, h));
    if ((!hair && p.model === "f") || hair === 1 || hair === 4)
      oval(-16, hair === 1 ? -20 : 6, 10, hair === 1 ? 10 : 19, h);
    if (hair === 2 || hair === 5 || hair === 7)
      for (const s of [-1, 1])
        for (let i = 0; i < 4; i++)
          oval(s * (19 - i + stride), 8 + i * 5, 6 - i * 0.6, 5, h);
  }
  if (!only && !back) {
    oval(-18, 6, 5, 5, skin);
    oval(1, 2, 20, 18, skin);
    oval(1, 5, 18, 14, "#ffd5a7", null);
    for (const x of [-7, 11]) {
      oval(x, 5, 3.7, 5.3, "#fff8eb", null);
      oval(x + 0.6, 5, 2.9, 4.5, "#432131", null);
      oval(x + 1, 3, 1.2, 1.3, "white", null);
      oval(x, 11, 4, 1.9, "#fb837989", null);
      path("M" + (x - 4) + " 1q4 -3 8 0", null, ink, 1.4);
    }
    path("M0 12q3 3 6 0", null, "#9a3b3c", 1.3);
  }
  if (show("hair") && !back) {
    path(
      hair === 3 || hair === 6
        ? "M-21 14Q-30 -22 0 -24Q26 -24 22 13L17 -4H-15L-16 14Z"
        : "M-20 12Q-30 -21 -3 -24Q19 -28 23 0Q10 -4 6 -13Q1 -5 -10 -3L-5 -10Q-15 -4 -20 12Z",
      silk(-19, h),
    );
    path("M-16 -11Q-8 -20 0 -19M4 -20L10 -17", null, "#ffffff4a", 2.7);
    if (hair === 2 || hair === 5) flower(-18, 8);
  }
  if (show("glasses") && g && !back) {
    path("M-19 3H22", null, ink, 2);
    for (const x of [-7, 11]) {
      const tint = [
        "",
        "#ffecb944",
        "#312b4b",
        "#e35885ab",
        "#bce4ff50",
        "#53314b",
        "#86432faa",
        "#018ccaab",
        "#fff2be55",
      ][g];
      if (g === 4 || g === 5)
        path(
          "M" + (x - 8) + " -1l16 " + (g === 5 ? -3 : 0) + "v11q-7 6 -16 1Z",
          tint,
        );
      else
        oval(
          x,
          5,
          7.7,
          g === 2 ? 5.8 : 7.4,
          tint,
          [1, 8].includes(g) ? "#af681f" : ink,
          1.8,
        );
      path("M" + (x - 4) + " 4l3 -3", null, "#ffffffbd", 1.6);
    }
  }
  if (show("hat") && hat) {
    if (hat === 1 || hat === 4) {
      oval(0, -11, 31, 6, "#bf6b32");
      path(
        hat === 1
          ? "M-32 -11L0 -37L32 -11Q0 -17 -32 -11Z"
          : "M-22 -13L-19 -31Q0 -35 19 -31L22 -13Z",
        "#f9cf71",
      );
      path("M-24 -15Q0 -20 24 -15", null, "#ae652c", 1.4);
      flower(-19, -13);
    } else if (hat === 5)
      path("M-16 -14L-20 -31L-9 -23L0 -35L10 -23L20 -31L16 -14Z", sun);
    else if (hat === 6) {
      for (const x of [-12, 12]) {
        oval(x, -26, 6, 14, "white");
        oval(x, -26, 3, 10, "#ff9fbb", null);
      }
    } else if (hat === 7) {
      for (const x of [-13, 0, 13]) oval(x, -25, 11, 10, "white");
      path("M-18 -23H18V-12H-18Z", "white");
    } else {
      path(
        "M-24 -10Q-25 -34 3 -31Q20 -31 24 -12Z",
        hat === 3 ? "#d83850" : colors[hat],
      );
      if (hat !== 3)
        oval(hat === 2 ? 14 : 0, -12, hat === 2 ? 17 : 28, 3, colors[hat]);
      flower(-11, -19);
    }
  }
  c.restore();
}
export function drawFace(cv, p) {
  const c = cv.getContext("2d");
  c.save();
  c.clearRect(0, 0, 96, 96);
  c.translate(48, p.hat ? 154 : 171);
  c.scale(p.hat ? 1.48 : 1.77, p.hat ? 1.48 : 1.77);
  tailor(c, p);
  c.restore();
}
const faces = new Map();
export function tailoredFace(p) {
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
