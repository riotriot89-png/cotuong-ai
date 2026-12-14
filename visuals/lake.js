// Classic script after game.js. Reuse its clock, canvas and equipment renderers.
(() => {
  const original = meditate,
    battle = duel,
    emblem = drawEmblem;
  const { sin, cos, PI, min } = Math,
    turn = PI * 2;
  let reward = -Infinity;
  const wallet = $("wallet");
  let previous = wallet.textContent;
  new MutationObserver(() => {
    if (previous !== wallet.textContent) reward = performance.now();
    previous = wallet.textContent;
  }).observe(wallet, { childList: true });

  function ellipse(c, x, y, r, h, color, opacity, start = 0, end = turn) {
    c.globalAlpha = opacity;
    c.strokeStyle = color;
    c.lineWidth = 1;
    c.beginPath();
    c.ellipse(x, y, r, h, 0, start, end);
    c.stroke();
  }
  // The starter aura is shared with the preview. Keep all purchased motifs.
  drawEmblem = function (c, id, z, r) {
    if (id) return emblem(c, id, z, r);
    c.save();
    const gold = "#ffe3a0",
      jade = "#9dfdee";
    ellipse(c, 0, 0, r, r, gold, 0.85);
    ellipse(c, 0, 0, r * 0.96, r * 0.96, jade, 0.45);
    c.rotate(z * 0.38);
    for (let i = 0; i < 24; i++) {
      c.rotate(turn / 24);
      c.strokeStyle = i % 3 ? jade : gold;
      c.globalAlpha = i % 3 ? 0.38 : 0.95;
      c.beginPath();
      c.moveTo(0, -r * 0.91);
      const tip = -(i % 3 ? 1.02 : 1.105) * r;
      c.quadraticCurveTo(r * 0.095, -r * 0.99, 0, tip);
      c.quadraticCurveTo(-r * 0.095, -r * 0.99, 0, -r * 0.91);
      c.stroke();
    }
    c.restore();
  };

  function scatter(x, y, r, u, color) {
    if (u < 0 || u >= 1 || reduced) return;
    ctx.save();
    for (let i = 0; i < 28; i++) {
      const a = i * 2.4,
        d = r * (0.25 + (i % 5) * 0.2);
      ctx.strokeStyle = color;
      ctx.globalAlpha = (1 - u) ** 2;
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (const v of [u, u + 0.13])
        ctx.lineTo(x + d * cos(a) * v, y + d * (sin(a) * v + 0.36 * v * v));
      ctx.stroke();
    }
    ellipse(ctx, x, y, r * u, r * u, color, 1 - u);
    ctx.restore();
  }
  duel = function (m, w, h) {
    battle(m, w, h);
    const turns = m.r.turns,
      k = (m.t / m.duration) * turns.length;
    const hit = turns[Math.floor(k)];
    if (hit)
      scatter(
        w * (hit.i ? 0.26 : 0.74),
        h * 0.61,
        min(w * 0.35, h * 0.4),
        ((k % 1) - 0.48) * 2,
        hit.spell ? "#efd3ff" : "#ffe097",
      );
  };

  const atlas = new Image(),
    preview = beastPreview;
  atlas.src = "visuals/spirits.webp";

  // One fixed pose per companion. Bake the rim light once for both views.
  const boxes = [
    null,
    [845, 0, 408, 410, "#ffc45e"],
    [0, 416, 418, 380, "#40caff"],
    [839, 827, 415, 423, "#37ffb2"],
  ];
  const portraits = [];
  function spirit(c, id, x, y, d) {
    if (!portraits[id]) {
      const [sx, sy, sw, sh, color] = boxes[id];
      const plate = document.createElement("canvas");
      plate.width = plate.height = 680;
      const g = plate.getContext("2d");
      g.translate(340, 340);
      const aura = g.createRadialGradient(0, 0, 70, 0, 0, 334);
      aura.addColorStop(0, color + "36");
      aura.addColorStop(0.42, color + "99");
      aura.addColorStop(0.72, color + "33");
      aura.addColorStop(1, color + "00");
      g.fillStyle = aura;
      g.fillRect(-340, -340, 680, 680);
      g.shadowColor = color;
      g.shadowBlur = 14;
      for (const r of [207, 216]) {
        g.strokeStyle = color + "99";
        g.lineWidth = r === 207 ? 2 : 1;
        g.beginPath();
        g.arc(0, 0, r, 0, turn);
        g.stroke();
      }
      for (let j = 0; j < 12; j++) {
        g.rotate(turn / 12);
        g.fillStyle = "#fff4cb";
        g.beginPath();
        g.moveTo(0, 199);
        g.lineTo(4, 211);
        g.lineTo(0, 225);
        g.lineTo(-4, 211);
        g.fill();
      }
      const height = (400 * sh) / sw;
      for (const blur of [32, 9]) {
        g.shadowBlur = blur;
        g.drawImage(atlas, sx, sy, sw, sh, -200, -height / 2, 400, height);
      }
      portraits[id] = plate;
    }
    c.drawImage(portraits[id], x - d * 0.85, y - d * 0.85, d * 1.7, d * 1.7);
  }
  beastPreview = function (target, kind, id, animated) {
    if (kind !== "mount" || !boxes[id])
      return preview(target, kind, id, animated);
    function show() {
      const c = target.getContext("2d");
      c.clearRect(0, 0, 320, 200);
      spirit(c, id, 160, 100, 178);
    }
    if (atlas.naturalWidth) show();
    else if (atlas.complete) preview(target, kind, id, false);
    else atlas.addEventListener("load", show, { once: true });
  };
  meditate = function (t, w, h) {
    if (movie) return original(t, w, h);
    const wide = h <= 545 && w > h,
      desktop = w > 900 && h > 590;
    const center = w * (wide ? 0.26 : 0.5),
      y = wide
        ? h * 0.48
        : desktop
          ? (h - 148) * 0.52 + 10
          : min(h * 0.395, (h - (h <= 710 ? 225 : 285)) / 2 + 36);
    const unit = desktop
      ? min((h - 160) * 0.25, w * 0.18)
      : min(
          h * (wide ? 0.28 : 0.195),
          w * (wide ? 0.17 : 0.34),
          wide ? 999 : Math.max(45, (h - (h <= 710 ? 305 : 350)) * 0.43),
        );
    const s = reduced ? 0 : t * 0.001,
      id = worn(p),
      [jade, gold] = palettes[id];
    const paired = boxes[p.mount] && atlas.naturalWidth;
    const span = wide ? w * 0.51 : desktop ? w * 0.96 - 430 : w;
    const gap = min(unit * 0.88, span * 0.169);
    const compact = span < unit * 3.9;
    const x = center - (paired ? gap : 0);
    const r = unit * (paired ? (compact ? 0.79 : 0.92) : 1);
    const cy =
      y + r * 0.033 * sin(s * 1.65) - (paired && compact ? unit * 0.33 : 0);
    const base = cy + r * 0.83;
    ctx.save();
    glow(darkInk, x, y, r * 1.85, 0.94);
    glow(hues[id], x, cy, r * 1.45, 0.43);
    ctx.save();
    ctx.translate(x, cy - r * 0.08);
    drawEmblem(ctx, id, s * 0.23, r * 1.04);
    ctx.restore();
    for (let i = 0; i < 4; i++) {
      const u = (i / 4 + s * 0.18) % 1;
      ellipse(
        ctx,
        x,
        base,
        r * (0.45 + u),
        r * (0.065 + u * 0.17),
        jade,
        0.85 * (1 - u),
      );
    }
    glow(hues[id], x, base, r * 1.45, 0.85, r * 0.15);
    // Two rows of translucent lotus petals, with the cultivator between them.
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(x, base);
      for (let i = -5; i <= 5; i++) {
        const a = i * 0.255,
          dx = sin(a) * r,
          dy = side * r * (0.11 + 0.21 * (1 - cos(a)) + 0.025 * sin(s * 2 + i));
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(dx * 0.65, dy * 0.15, dx, dy);
        ctx.quadraticCurveTo(dx * 0.62, dy * 1.35, 0, 0);
        ctx.fillStyle = jade;
        ctx.globalAlpha = 0.12;
        ctx.fill();
        ctx.strokeStyle = gold;
        ctx.globalAlpha = 0.56;
        ctx.stroke();
      }
      ctx.restore();
      if (side === -1) {
        const phase = (1 - cos(s * 1.1)) * 4;
        sprite(monk, Math.round(phase), 3, x, cy, r * 1.85);
        if (p.pet)
          creature(
            ctx,
            "pet",
            p.pet,
            paired ? x - r * 0.48 : x - r * (1.04 + 0.055 * sin(s)),
            paired
              ? cy + r * (0.89 + 0.06 * cos(s * 2))
              : y + r * 0.12 * cos(s * 2),
            r * 0.006,
            s,
          );
      }
    }
    for (let i = 0; i < 3; i++) {
      const a = s * (0.64 + i * 0.13) + i * 2.09,
        rx = r * (1.09 + i * 0.06),
        ry = r * (0.21 + i * 0.065);
      ctx.save();
      ctx.translate(x, y + r * 0.48);
      ctx.rotate((i - 1) * 0.19);
      for (let j = 0; j < 17; j++) {
        const b = a - j * 0.065;
        if (sin(b) > 0 || Math.abs(cos(b)) > 0.82)
          ellipse(
            ctx,
            0,
            0,
            rx,
            ry,
            i === 1 ? gold : jade,
            0.85 * (1 - j / 17),
            b - 0.065,
            b,
          );
      }
      if (sin(a) > 0 || Math.abs(cos(a)) > 0.82)
        glow(amber, rx * cos(a), ry * sin(a), r * 0.09);
      ctx.restore();
    }
    for (let i = 0; i < (quality < 0.9 ? 22 : 46); i++) {
      const u = (i * 0.618 + s * (0.043 + 0.009 * (i % 6))) % 1;
      const px = ((i * 0.382) % 1) * w + sin(s * 0.7 + i) * 22,
        py = h * (1 - u);
      if (Math.abs(px - x) < r * 0.34 && Math.abs(py - cy) < r * 0.75) continue;
      glow(
        i % 3 ? amber : hues[id],
        px,
        py,
        3 + (i % 7),
        sin(u * PI) * (0.65 + 0.3 * sin(i + s * 2)),
      );
    }
    if (paired) {
      const d = min(unit * 2.56, span * 0.64);
      spirit(
        ctx,
        p.mount,
        center + min(span * 0.155, unit * 1.14),
        y + unit * (compact ? 0.45 : 0.13),
        d,
      );
    }
    scatter(x, cy, r * 1.4, (t - reward) / 850, gold);
    ctx.restore();
  };
})();
