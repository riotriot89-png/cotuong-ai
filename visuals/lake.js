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
  const boxes = [
    null,
    [
      [12, 0, 398, 410],
      [416, 0, 420, 410],
      [845, 0, 408, 410],
    ],
    [
      [0, 416, 418, 380],
      [424, 420, 412, 386],
      [843, 426, 411, 382],
    ],
    [
      [0, 800, 420, 454],
      [421, 818, 416, 436],
      [839, 827, 415, 423],
    ],
  ];
  function spirit(c, id, x, y, d, s) {
    if (!atlas.naturalWidth || !boxes[id]) return;
    const crane = id === 1,
      ray = id === 2;
    const u = s % (crane ? 7 : ray ? 2.6 : 12);
    const beat = ray ? (u * turn) / 2.6 : (u * turn) / 1.45;
    const pose = crane
      ? u < 2.9
        ? Math.round(1 + cos(beat))
        : 2
      : ray
        ? Math.round(1 - cos(beat))
        : u < 3
          ? 0
          : u < 4 || u > 11
            ? 1
            : 2;
    const color = crane ? "#ffe0a0" : ray ? "#74eaff" : "#76ffbf";
    c.save();
    c.translate(x, y);
    c.scale(d, d);
    const haze = c.createRadialGradient(0, 0.1, 0, 0, 0.1, 0.65);
    haze.addColorStop(0, "#00142be6");
    haze.addColorStop(1, "#00142b00");
    c.fillStyle = haze;
    c.fillRect(-0.7, -0.6, 1.4, 1.4);
    for (let j = 0; j < 3; j++) {
      const v = (s * 0.45 + j / 3) % 1;
      c.beginPath();
      c.ellipse(0, 0.43, 0.28 + 0.22 * v, 0.035 + 0.06 * v, 0, 0, turn);
      c.strokeStyle = color;
      c.globalAlpha = 0.6 * (1 - v);
      c.lineWidth = 0.005;
      c.stroke();
    }
    c.globalAlpha = 1;
    c.save();
    if (ray) {
      c.translate(0.042 * cos(beat), -0.075 * sin(beat));
      c.rotate(-0.115 * cos(beat));
    } else if (crane && u < 2.9) {
      c.translate(-0.025 * sin(beat), -0.09 * (1 - cos(beat)) * 0.5);
    } else if (!crane && pose === 2) {
      c.translate(0, 0.012 * sin(s * 2));
    }
    const [sx, sy, sw, sh] = boxes[id][pose],
      h = sh / sw;
    c.drawImage(atlas, sx, sy, sw, sh, -0.5, ray ? -h / 2 : 0.47 - h, 1, h);
    c.restore();
    for (let j = 0; j < 15; j++) {
      const v = (s * (ray ? 0.36 : 0.22) + j * 0.618) % 1;
      const a = turn * (v + j * 0.382);
      c.save();
      c.globalAlpha = 0.85 * sin(v * PI);
      c.fillStyle = c.strokeStyle = color;
      c.lineWidth = 0.004;
      if (crane) {
        c.translate(0.44 * sin(a * 0.5 + j), v - 0.56);
        c.rotate(a);
        c.beginPath();
        c.moveTo(0, -0.029);
        c.quadraticCurveTo(0.018, 0, 0, 0.029);
        c.quadraticCurveTo(-0.01, 0, 0, -0.029);
        c.fill();
      } else if (ray) {
        c.translate(0.43 * cos(j * 4) + 0.038 * sin(a), 0.49 - v);
        c.beginPath();
        c.arc(0, 0, 0.009 + 0.012 * (j % 3), 0, turn);
        c.stroke();
        c.fillRect(-0.007, -0.007, 0.007, 0.007);
      } else {
        c.translate(0.49 * cos(a), 0.26 * sin(a) - 0.16 * v);
        c.rotate(a);
        c.fillRect(-0.023, -0.003, 0.046, 0.006);
        c.fillRect(-0.003, -0.023, 0.006, 0.046);
      }
      c.restore();
    }
    if (id === 3) {
      const pearl = c.createRadialGradient(-0.36, -0.13, 0, -0.36, -0.13, 0.12);
      pearl.addColorStop(0, "#ffffda");
      pearl.addColorStop(0.2, "#57ffcc");
      pearl.addColorStop(1, "#00c49800");
      c.globalAlpha = pose === 2 ? 0.18 : 0.85;
      c.fillStyle = pearl;
      c.fillRect(-0.49, -0.26, 0.26, 0.26);
    }
    c.restore();
  }
  beastPreview = function (target, kind, id, animated) {
    if (kind !== "mount" || !boxes[id])
      return preview(target, kind, id, animated);
    const c = target.getContext("2d");
    function show(t) {
      if (!target.isConnected) return;
      c.clearRect(0, 0, 320, 200);
      spirit(c, id, 160, 105, id === 2 ? 185 : 167, reduced ? 0 : t * 0.001);
      if (animated && !reduced && $("panel").open) requestAnimationFrame(show);
    }
    if (atlas.naturalWidth) show(0);
    else if (atlas.complete) preview(target, kind, id, animated);
    else atlas.addEventListener("load", () => show(0), { once: true });
  };
  const flight = new Image();
  flight.src = "visuals/flight.webp";
  // Each cell has its own pivot at the shoulder, fin root or spine.
  const cells = [
    null,
    [
      [2, 0, 489, 351, 260],
      [493, 105, 517, 230, 260],
      [1014, 175, 521, 260, 247],
    ],
    [
      [0, 358, 489, 298, 558],
      [494, 453, 519, 224, 550],
      [1019, 451, 517, 261, 547],
    ],
    [
      [0, 679, 490, 267, 803],
      [493, 714, 519, 197, 820],
      [1013, 730, 523, 229, 851],
    ],
  ];
  const tones = [
    null,
    ["#ffcd72", "#ff532d"],
    ["#86faff", "#226fff"],
    ["#6affc5", "#ffc66a"],
  ];
  let active = 0,
    started = 0;
  function soaring(id, w, h, time) {
    const crane = id === 1,
      ray = id === 2;
    const cycle = crane ? 12 : ray ? 13 : 11;
    const phase = (time % cycle) / cycle;
    // Change direction beyond the viewport. A distant return goes behind the hero.
    const far = phase >= 0.62,
      dir = far ? 1 : -1;
    const u = far ? (phase - 0.62) / 0.38 : phase / 0.62;
    const [tint, trim] = tones[id];
    const full = min(w * (ray ? 1.07 : 0.99), h * (crane ? 1.02 : 1.23));
    function path(v) {
      const rise = sin(PI * v),
        depth = rise ** 4;
      const d = full * (far ? 0.34 + 0.18 * rise : 0.48 + 0.52 * depth);
      const x =
        w * 0.5 +
        dir * (w * 0.5 + full * 0.38) * (2 * v - 1) * (1 - 0.39 * rise);
      const wave = crane
        ? 0.105 * cos(turn * v)
        : ray
          ? 0.125 * sin(turn * v * 1.6)
          : 0.11 * sin(turn * v - 0.35) - 0.05;
      const y =
        h *
        (far
          ? 0.33 + 0.12 * sin(turn * v)
          : 0.405 + wave + 0.032 * sin(time * 3 + v * 5));
      return { x, y, d };
    }
    const { x, y, d } = path(u);
    const before = path(u - 0.008),
      after = path(u + 0.008);
    const bank =
      Math.atan2(after.y - before.y, Math.abs(after.x - before.x)) * 0.5;
    const beat = time * (crane ? 5.9 : ray ? 3.95 : 5.2);
    const pose = Math.round(1 - cos(beat));
    const [sx, sy, sw, sh, pivot] = cells[id][pose];
    const depth = sin(PI * u) ** 6;
    const power = far ? 0.25 : depth;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    glow(
      crane ? amber : ray ? ice : hues[2],
      x,
      y,
      d * 0.66,
      0.28 + power * 0.22,
      d * 0.3,
    );
    // Streamers sample the earlier positions of the spine along the curved path.
    const lines = quality < 0.9 ? 4 : 7;
    for (let j = 0; j < lines; j++) {
      ctx.beginPath();
      for (let k = 0; k <= 22; k++) {
        const v = k / 22,
          q = path(u - v * 0.29);
        const yy =
          q.y +
          q.d *
            ((j - lines * 0.5) * 0.023 +
              (0.026 + v * 0.065) * sin(beat + j * 1.3 - v * 8));
        const xx = q.x - dir * q.d * 0.17;
        if (!k) ctx.moveTo(xx, yy);
        else ctx.lineTo(xx, yy);
      }
      const grad = ctx.createLinearGradient(
        x,
        y,
        x - dir * (w * 0.42 + d * 0.15),
        y,
      );
      grad.addColorStop(0, j % 3 ? tint : trim);
      grad.addColorStop(1, "transparent");
      ctx.strokeStyle = grad;
      ctx.lineWidth = j === 1 ? d * 0.027 : 1 + (j % 3);
      ctx.globalAlpha = j === 1 ? 0.14 : 0.54;
      ctx.stroke();
    }
    const count = quality < 0.9 ? 24 : 48;
    for (let j = 0; j < count; j++) {
      const v = (j * 0.618 + time * (0.52 + 0.1 * (j % 4))) % 1;
      const q = path(u - v * 0.28),
        px = q.x - dir * q.d * 0.24,
        py = q.y + d * (0.07 + v * 0.35) * sin(j * 31 + v * 2);
      ctx.globalAlpha = sin(PI * v) * 0.86;
      ctx.fillStyle = ctx.strokeStyle = j % 3 ? tint : trim;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(v * 5 + j);
      ctx.beginPath();
      const a = d * (0.006 + (j % 4) * 0.003);
      if (ray) {
        ctx.lineWidth = 1.4;
        ctx.arc(0, 0, a, 0, turn);
        ctx.stroke();
        ctx.fillRect(-a * 0.6, -a * 0.6, 2, 2);
      } else if (crane) {
        ctx.moveTo(-a * 2, 0);
        ctx.quadraticCurveTo(0, -a, a * 2, 0);
        ctx.quadraticCurveTo(0, a, -a * 2, 0);
        ctx.fill();
      } else {
        ctx.fillRect(-a, -1, 2 * a, 2);
        ctx.fillRect(-1, -a, 2, 2);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.translate(x, y);
    ctx.rotate(bank);
    ctx.scale(-dir, 1);
    ctx.drawImage(
      flight,
      sx,
      sy,
      sw,
      sh,
      -d * 0.5,
      ((sy - pivot) * d) / sw,
      d,
      (d * sh) / sw,
    );
    ctx.globalCompositeOperation = "lighter";
    // Signature bursts follow the moving animal, independently of the HUD.
    if (id === 3) {
      const breath = (0.5 + 0.5 * sin(beat * 0.65)) ** 2;
      for (let j = 0; j < 18; j++) {
        const v = (j / 18 + time * 1.7) % 1;
        glow(
          j % 4 ? hues[2] : amber,
          -d * (0.41 + v * 0.39),
          d * (0.04 + v * 0.09 * sin(j * 19)),
          d * (0.034 + 0.09 * v),
          breath * (1 - v) * 0.85,
        );
      }
      glow(amber, -d * 0.388, -d * 0.036, d * 0.052, 0.94);
      // Rolling arcs track the roar and dissipate along the wake.
      for (let j = 0; j < 3; j++) {
        ctx.beginPath();
        for (let k = 0; k <= 26; k++) {
          const v = k / 26;
          const dy =
            sin(v * PI) *
            (0.16 + 0.055 * j + 0.042 * sin(beat * 4 + k * 21 + j)) *
            (j === 1 ? -1 : 1);
          ctx.lineTo(d * (v - 0.4), d * dy);
        }
        ctx.globalAlpha = breath * 0.65;
        ctx.strokeStyle = j === 1 ? "#ffdc79" : "#5dffcc";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.globalAlpha = breath * 0.12;
        ctx.lineWidth = 9;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    for (let j = 0; j < 3; j++) {
      const v = (time * 0.78 + j / 3) % 1;
      ctx.save();
      ctx.rotate((crane ? -0.3 : 0.25) * sin(beat * 0.5 + j));
      ellipse(
        ctx,
        d * (v - 0.45),
        0,
        d * (0.045 + 0.12 * v),
        d * (0.11 + 0.29 * v),
        j ? tint : trim,
        power * sin(v * PI) * 0.72,
        -1.3,
        1.3,
      );
      ctx.restore();
    }
    ctx.restore();
  }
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
    if (active !== p.mount) {
      active = p.mount;
      started = s;
    }
    const period = [0, 12, 13, 11][active] || 12;
    const elapsed = (s - started + period * 0.21) % (period + 4);
    const flying =
      paired &&
      cells[active] &&
      flight.naturalWidth &&
      !reduced &&
      elapsed < period;
    const rear = flying && elapsed >= period * 0.62;
    const span = wide ? w * 0.51 : desktop ? w * 0.96 - 430 : w;
    const gap = min(unit * 0.88, span * 0.169);
    const compact = span < unit * 3.9;
    const x = center - (paired ? gap : 0);
    const r = unit * (paired ? (compact ? 0.79 : 0.92) : 1);
    const cy =
      y + r * 0.033 * sin(s * 1.65) - (paired && compact ? unit * 0.33 : 0);
    const base = cy + r * 0.83;
    ctx.save();
    if (rear) soaring(active, w, h, elapsed);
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
    if (flying) {
      if (!rear) soaring(active, w, h, elapsed);
    } else if (paired) {
      const entry =
        reduced || !flight.naturalWidth
          ? 1
          : min(1, (elapsed - period) * 2.5, (period + 4 - elapsed) * 2.5);
      const d = min(unit * 2.52, span * 0.64) * (1 - (1 - entry) ** 3);
      if (d > 1)
        spirit(
          ctx,
          p.mount,
          center + min(span * (p.mount === 2 ? 0.15 : 0.175), unit * 0.99),
          y + unit * (compact ? (p.mount === 2 ? 0.47 : 0.57) : 0.24),
          d,
          reduced ? 0 : elapsed - period + (active === 3 ? 5 : 0),
        );
    }
    scatter(x, cy, r * 1.4, (t - reward) / 850, gold);
    ctx.restore();
  };
})();
