// A flock glides between bursts of wing beats. The shadow travels below the bird.
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
export function flock(c, t, w, h, overLand = false) {
  if (reduced.matches) return;
  const phase = ((t + 2400) % (overLand ? 21400 : 14600)) / 11300;
  if (phase > 1) return;
  const s = Math.min(1.5, Math.max(0.63, w / 880));
  for (let i = 0; i < 6; i++) {
    const x = phase * (w + 320 * s) - 50 * s - i * 42 * s;
    const y =
      h * (overLand ? 0.38 : 0.19) +
      s * (Math.sin(t / 1800 + i * 0.5) * 17 + (i % 2 ? -1 : 1) * i * 6);
    const glide = Math.max(0, Math.sin(t / 640 + i * 1.5));
    const beat = 0.22 + Math.sin(t / 108 + i * 2.4) * (1 - glide * 0.95);
    c.save();
    c.translate(x, y);
    c.scale(s * (1 - i * 0.065), s * (1 - i * 0.065));
    for (let j = overLand ? 1 : 0; j >= 0; j--) {
      c.save();
      if (j) {
        c.translate(-26, 68);
        c.scale(1, 0.42);
      }
      c.rotate(0.1 * Math.sin(t / 510 + i));
      c.fillStyle = j ? "#21351647" : overLand ? "#fffce7" : "#163f49";
      c.beginPath();
      c.moveTo(-13, -3);
      c.lineTo(-2, -1);
      c.quadraticCurveTo(-4, -8 * beat, -12, -13 * beat);
      c.quadraticCurveTo(-2, -11 * beat, 3, -2);
      c.lineTo(7, -3);
      c.lineTo(13, -0.5);
      c.lineTo(6, 0);
      c.quadraticCurveTo(-2, 11 * beat, -10, 13 * beat);
      c.quadraticCurveTo(-3, 5 * beat, -3, 2);
      c.lineTo(-13, 4);
      c.lineTo(-8, 0);
      c.fill();
      c.restore();
    }
    c.restore();
  }
}
function meadow(c, t, w, h, hero) {
  const height = Math.min(150, h * (hero ? 0.33 : 0.196)),
    n = Math.min(220, Math.ceil(w / 5));
  for (let i = 0; i < n; i++) {
    const u = (i * 0.61803399) % 1;
    if (hero && u > 0.18 && u < 0.82) continue;
    const x = u * w,
      depth = 0.38 + (0.6 * ((i * 79) % 113)) / 113,
      y = h + 8;
    const phase = t / 980 - u * 9;
    const wind =
      0.06 * Math.sin(t / 560 + i * 3) +
      0.24 * Math.sin(phase) +
      0.09 * Math.cos(t / 360 - u * 16);
    const a = height * depth * (hero ? 1 : 0.7 + 0.3 * Math.cos(8 * u)),
      bend = a * (wind + 0.14 * Math.sin(i)),
      tip = -a + 0.58 * bend * wind;
    c.save();
    c.translate(x, y);
    c.lineWidth = Math.max(1, height * 0.013);
    c.strokeStyle = i % 3 ? "#899533" : "#c6be44";
    c.beginPath();
    c.moveTo(0, 0);
    c.quadraticCurveTo(bend * 0.3, -a * 0.71, bend, tip);
    c.stroke();
    c.fillStyle = ["#577b32", "#86a02a", "#c6b432", "#a6921d"][i % 4];
    c.beginPath();
    c.moveTo(-1, 0);
    c.quadraticCurveTo(bend * 0.65, tip * 0.72, bend + a * 0.25, tip * 0.64);
    c.quadraticCurveTo(bend * 0.6, tip * 0.6, 2, 0);
    c.fill();
    c.translate(bend, tip);
    c.rotate(-0.36 + wind);
    for (let k = 0; k < 9; k++) {
      c.fillStyle = ["#e8a731", "#f3cc45", "#ffe078", "#ffef93"][(k + i) % 4];
      c.beginPath();
      c.ellipse(
        k * a * 0.026,
        k * k * a * 0.0038 + (k % 2) * a * 0.035,
        a * 0.03,
        a * 0.016,
        0.22 + k * 0.12,
        0,
        7,
      );
      c.fill();
    }
    c.restore();
  }
}
// Scene coordinates follow the left-aligned cover image behind the login form.
function riverLight(c, t, w, h) {
  const scale = Math.max(w / 1600, h / 900);
  c.save();
  c.translate(0, (h - 900 * scale) * 0.42);
  c.scale(scale, scale);
  for (let i = 0; i < 65; i++) {
    const depth = ((i * 37) % 67) / 67;
    const x =
      993 +
      depth * 260 +
      Math.sin(i * 71) * (50 + depth * 150) +
      8 * Math.sin(i + t / 1700);
    const y = 536 + depth * 164;
    const shine = (0.5 + 0.5 * Math.sin(t / 510 + i * 22)) ** 5;
    c.fillStyle = "rgba(255,252,192," + shine * 0.81 + ")";
    c.beginPath();
    c.ellipse(x, y, 4 + shine * 13, 1.2, 0, 0, 7);
    c.fill();
    if (i % 5 === 0) {
      c.beginPath();
      c.ellipse(x, y, 0.95, shine * 8, 0, 0, 7);
      c.fill();
    }
  }
  // Moving ears of rice behind the ducks.
  for (let i = 0; i < 123; i++) {
    const x = 571 + ((i * 71) % 410),
      base = 596 + (x - 571) * 0.22 + Math.sin(i) * 26;
    const angle = t / 970 - x / 71,
      bend = 9 * Math.sin(angle) + 4 * Math.cos(t / 430 + i);
    const y = base - 32 - 9 * Math.cos(i * 62);
    c.strokeStyle = i % 4 ? "#c7b134c9" : "#858d20d9";
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(x, base);
    c.quadraticCurveTo(x - 3, y, x + bend, y);
    c.stroke();
    c.fillStyle = i % 3 ? "#f3c23c" : "#ffdf76";
    for (let j = 0; j < 6; j++) {
      c.beginPath();
      c.ellipse(
        x + bend + 2 * j,
        y + j * j * 0.22 + (j % 2) * 2,
        2.2,
        1.3,
        0.33,
        0,
        7,
      );
      c.fill();
    }
  }
  c.restore();
}

export function wind(canvas, hero = false) {
  const c = canvas.getContext("2d");
  let last = -100;
  function paint(t) {
    if (!canvas.isConnected || (hero && !canvas.closest("dialog[open]")))
      return;
    if (
      t - last >= 42 &&
      canvas.clientWidth &&
      (!reduced.matches ||
        canvas.clientWidth !== canvas.dataset.lastWidth * 1 ||
        canvas.clientHeight !== canvas.dataset.lastHeight * 1)
    ) {
      if (reduced.matches) {
        canvas.dataset.lastWidth = canvas.clientWidth;
        canvas.dataset.lastHeight = canvas.clientHeight;
      }
      const w = canvas.clientWidth,
        h = canvas.clientHeight,
        r = Math.min(1.5, devicePixelRatio);
      if (
        canvas.width !== Math.round(w * r) ||
        canvas.height !== Math.round(h * r)
      ) {
        canvas.width = Math.round(w * r);
        canvas.height = Math.round(h * r);
      }
      last = t;
      c.setTransform(r, 0, 0, r, 0, 0);
      c.clearRect(0, 0, w, h);
      if (!hero && !reduced.matches) riverLight(c, t, w, h);
      flock(c, t, w, h);
      meadow(c, reduced.matches ? 0 : t, w, h, hero);
    }
    requestAnimationFrame(paint);
  }
  paint(0);
}
let audio,
  next = 0;
export async function chirps(enabled) {
  if (!enabled) return audio?.suspend();
  audio ??= new AudioContext();
  await audio.resume();
}
export function dusk(c, t, clock, left, top, w, h, sprites) {
  const sun = Math.cos((clock * Math.PI) / 360000);
  const night = Math.max(0, Math.min(1, sun * 2 + 0.12));
  const gold = Math.max(0, 1 - Math.abs(sun) * 2.7);
  if (gold > 0) {
    const g = c.createLinearGradient(left, top, left + w, top + h);
    g.addColorStop(0, "rgba(255,174,45," + gold * 0.34 + ")");
    g.addColorStop(1, "rgba(186,69,87," + gold * 0.2 + ")");
    c.fillStyle = g;
    c.fillRect(left, top, w, h);
  }
  if (!night) return;
  c.save();
  c.fillStyle = "rgba(18,31,83," + night * 0.49 + ")";
  c.fillRect(left, top, w, h);
  c.globalAlpha = night;
  c.globalCompositeOperation = "screen";
  for (const [x, y, , , , , o] of sprites) {
    const kind = o?.piece?.kind ?? o?.id;
    if (
      ![
        "house",
        "cottage",
        "market",
        "kitchen",
        "lantern",
        "pavilion",
        "mill",
      ].includes(kind)
    )
      continue;
    const r = kind === "lantern" ? 63 : 147;
    const g = c.createRadialGradient(x, y - r * 0.52, 3, x, y - r * 0.52, r);
    g.addColorStop(0, "#ffbd5fc0");
    g.addColorStop(0.35, "#ff9a345c");
    g.addColorStop(1, "#fc902000");
    c.fillStyle = g;
    c.fillRect(x - r, y - r * 1.52, r * 2, r * 2);
  }
  if (!reduced.matches)
    for (let i = 0; i < 34; i++) {
      const x =
          left + (((i * 1277) % 997) * w) / 997 + 17 * Math.cos(t / 1300 + i),
        y = top + (((i * 553) % 811) * h) / 811 + 18 * Math.sin(t / 1400 + i);
      c.globalAlpha = night * (0.5 + 0.5 * Math.sin(i + t / 490)) ** 2;
      for (const r of [7, 2.3]) {
        c.fillStyle = r > 3 ? "#ddfb523d" : "#ffff89";
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
      }
    }
  c.restore();
  if (audio?.state === "running" && audio.currentTime > next) {
    next = audio.currentTime + 1.9 + Math.random() * 2;
    for (let i = 0; i < 4; i++) {
      const a = audio.currentTime + i * 0.081,
        source = audio.createOscillator(),
        gain = audio.createGain();
      source.frequency.setValueAtTime(3910, a);
      source.frequency.linearRampToValueAtTime(4340, a + 0.04);
      gain.gain.setValueAtTime(0, a);
      gain.gain.linearRampToValueAtTime(0.012 * night, a + 0.012);
      gain.gain.linearRampToValueAtTime(0, a + 0.054);
      source.connect(gain).connect(audio.destination);
      source.start(a);
      source.stop(a + 0.06);
    }
  }
}
