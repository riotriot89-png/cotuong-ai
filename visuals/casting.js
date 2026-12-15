// Match direction changes in a uniformly sampled stroke, in screen pixels.
function readSeal(points, minimum) {
  if (points.length < 2) return -1;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const [start, end] = [points[0], points.at(-1)];
  const xs = points.map((p) => p.x),
    ys = points.map((p) => p.y);
  const w = Math.max(...xs) - Math.min(...xs),
    h = Math.max(...ys) - Math.min(...ys),
    d = Math.max(w, h);
  if (d < minimum) return -1;
  const clean = [start];
  for (const p of points) if (dist(clean.at(-1), p) > d * 0.055) clean.push(p);
  if (dist(clean.at(-1), end) > 0) clean.push(end);
  const length = clean.slice(1).reduce((s, p, i) => s + dist(clean[i], p), 0);
  if (dist(start, end) > length * 0.88) return 0;
  if (Math.min(w, h) < d * 0.26 || length > d * 5) return -1;
  if (dist(start, end) < d * 0.38 && length > 2.1 * d) {
    let area = 0;
    clean.forEach((p, i) => {
      const q = clean[(i + 1) % clean.length];
      area += p.x * q.y - p.y * q.x;
    });
    const coverage = Math.abs(area) / (2 * w * h);
    return coverage > 0.64 ? 1 : coverage > 0.29 ? 2 : -1;
  }
  let turn = 0,
    dir = 0,
    run = 0;
  for (let i = 1; i < clean.length; i++) {
    const dx = clean[i].x - clean[i - 1].x;
    if (!dir) dir = Math.sign(dx);
    run += dx;
    if (run * dir < -0.32 * w) {
      turn++;
      dir *= -1;
    }
    if (run * dir > 0) run = 0;
  }
  return turn === 2 && Math.abs(start.y - end.y) > h * 0.6 && length > 1.8 * d
    ? 3
    : -1;
}
if (typeof module !== "undefined") module.exports = readSeal;
if (typeof document !== "undefined")
  (() => {
    const names = ["Vạn Kiếm", "Bích Liên", "Trấn Thiên", "Lôi Kiếp"],
      signs = ["╱", "◯", "△", "Z"],
      colors = ["#69dfff", "#58ffcb", "#ffbc50", "#cc84ff"];
    const dlg = document.createElement("dialog");
    dlg.id = "casting";
    dlg.setAttribute("aria-label", "Luyện thi pháp");
    dlg.innerHTML = `<div class="crest"><button id="camBtn">Bật camera</button><strong>Thủ Ấn</strong><button id="leave">Thoát ×</button></div>
<div class="field"><video autoplay playsinline muted></video><canvas></canvas><div class="hint"><span role="status"></span></div></div>
<footer><small>Phòng luyện • Camera chỉ xử lý trên máy • Không ghi hình</small><div id="guide"></div>
<div class="arts">${names.map((n, i) => "<button><b>" + signs[i] + "</b>" + n + "</button>").join("")}</div></footer>`;
    document.body.append(dlg);
    const video = dlg.querySelector("video"),
      board = dlg.querySelector("canvas"),
      c = board.getContext("2d"),
      hint = dlg.querySelector(".hint span"),
      cam = $("camBtn"),
      buttons = [...dlg.querySelectorAll(".arts button")];
    const { sin, cos, PI, min, max } = Math,
      T = PI * 2;
    let epoch = 0,
      stream,
      detector,
      busy = false,
      raf,
      w,
      h,
      unit,
      points = [],
      cursor,
      lastMove = 0,
      seen = 0,
      lastDetect = 0,
      spell = -1,
      since = 0,
      finger = null,
      anchor,
      lastVideo = -1,
      indexLine = null,
      hold = 0,
      lostAt = 0;
    function message(s) {
      if (hint.textContent !== s) hint.textContent = s;
    }
    function guide() {
      $("guide").textContent = stream
        ? "Đưa cả bàn tay vào hình. Khi thấy vòng xanh ở ngón trỏ, vẽ rồi dừng 0,5 giây. Không cần khép các ngón khác."
        : "Bật camera để vẽ trên không, hoặc vẽ trực tiếp. Chạm tên chiêu để xem thử.";
    }
    function reset() {
      points = [];
      cursor = anchor = null;
      finger = null;
      indexLine = null;
      hold = lostAt = 0;
      seen = 0;
    }
    function stop() {
      epoch++;
      stream?.getTracks().forEach((track) => track.stop());
      stream = null;
      video.srcObject = null;
      detector?.close();
      detector = null;
      busy = false;
      cam.textContent = "Bật camera";
      lastVideo = -1;
      reset();
      guide();
    }
    async function start() {
      if (stream || busy) {
        stop();
        message("Đã tắt camera");
        return;
      }
      if (!navigator.mediaDevices?.getUserMedia) {
        message("Camera cần HTTPS và trình duyệt hỗ trợ. Có thể vẽ bằng tay.");
        return;
      }
      const token = ++epoch;
      busy = true;
      cam.textContent = "Hủy";
      message("Cho phép dùng camera để nhận diện bàn tay");
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });
        if (token !== epoch) {
          media.getTracks().forEach((t) => t.stop());
          return;
        }
        stream = media;
        video.srcObject = media;
        await video.play();
        if (token !== epoch) return;
        media.getVideoTracks()[0].onended = () => {
          if (token === epoch) {
            stop();
            message("Camera đã ngắt");
          }
        };
        message("Đang tải nhận diện bàn tay · khoảng 17 MB lần đầu");
        const { HandLandmarker, FilesetResolver } = await import(
          "./hands/vision_bundle.mjs"
        );
        const fs = await FilesetResolver.forVisionTasks(
          new URL("visuals/hands/wasm", document.baseURI).href,
        );
        if (token !== epoch) return;
        const model = await HandLandmarker.createFromOptions(fs, {
          baseOptions: { modelAssetPath: "visuals/hands/hand.task" },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.35,
          minHandPresenceConfidence: 0.35,
          minTrackingConfidence: 0.35,
        });
        if (token !== epoch) {
          model.close();
          return;
        }
        detector = model;
        busy = false;
        cam.textContent = "Tắt camera";
        reset();
        guide();
        message("Đưa bàn tay vào khung hình");
      } catch (e) {
        if (token === epoch) {
          stop();
          message(
            e.name === "NotAllowedError"
              ? "Chưa được cấp quyền camera. Bạn vẫn có thể vẽ trên màn hình."
              : "Không mở được camera hoặc bộ nhận diện. Thử lại hoặc vẽ trực tiếp.",
          );
        }
      }
    }
    function cast(i) {
      reset();

      dlg.classList.add("castingNow");
      spell = i;
      since = performance.now();
      message(names[i]);
      buttons.forEach((b, k) => b.classList.toggle("active", i === k));
    }
    function finishStroke(threshold = unit * 0.15) {
      const i = readSeal(points, threshold);
      if (i >= 0) cast(i);
      else {
        reset();

        message(stream ? "Vẽ lại một nét lớn hơn" : "Thử vẽ một nét lớn hơn");
      }
    }
    function add(p, t) {
      cursor = p;
      if (
        !anchor ||
        Math.hypot(p.x - anchor.x, p.y - anchor.y) > unit * 0.028
      ) {
        anchor = p;
        lastMove = t;
      }
      if (points.length > 420) {
        reset();
        return;
      }
      points.push(p);
    }
    function track(t) {
      if (
        t - lastDetect < 37 ||
        video.readyState < 2 ||
        video.currentTime === lastVideo
      )
        return;
      lastDetect = t;
      lastVideo = video.currentTime;
      const hand = detector.detectForVideo(video, t).landmarks[0];
      if (!hand) {
        if (!lostAt) lostAt = t;
        hold = 0;
        if (t - lostAt > 600) {
          reset();
          message("Đưa cả bàn tay vào hình, lòng bàn tay hướng về camera");
        } else if (cursor) message("Đang tìm lại tay…");
        return;
      }
      const vw = video.videoWidth,
        vh = video.videoHeight,
        k = min(w / vw, h / vh);
      const span = min(vw, vh) * k;
      const screen = (i) => ({
        x: w / 2 + (0.5 - hand[i].x) * vw * k,
        y: h / 2 + (hand[i].y - 0.5) * vh * k,
      });
      const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      const tip = screen(8);
      // Don't join unrelated strokes after an occlusion or a hand switch.
      if (cursor && (distance(cursor, tip) > span * 0.52 || t - seen > 720))
        reset();
      if (lostAt) lastMove = t;
      lostAt = 0;
      seen = t;
      indexLine = [5, 6, 7].map(screen);
      // Low gain at rest, fast response through corners and long sweeps.
      const gain = cursor
        ? min(0.9, 0.24 + distance(cursor, tip) / (span * 0.085))
        : 1;
      cursor = cursor
        ? {
            x: cursor.x + gain * (tip.x - cursor.x),
            y: cursor.y + gain * (tip.y - cursor.y),
          }
        : tip;
      if (!anchor) {
        anchor = cursor;
        lastMove = t;
      }
      if (!points.length) {
        message("Đã thấy ngón trỏ · di chuyển để vẽ");
        if (distance(anchor, cursor) < span * 0.042) return;
        points.push(anchor);
      }
      if (distance(anchor, cursor) > span * 0.036) {
        anchor = cursor;
        lastMove = t;
      }
      if (distance(points.at(-1), cursor) > span * 0.011) points.push(cursor);
      const large = points.some((p) => distance(p, points[0]) >= span * 0.135);
      if ((!large && t - lastMove > 620) || points.length > 420) {
        points = [];
        anchor = cursor;
        lastMove = t;
        hold = 0;
        return;
      }
      hold = large ? min(1, (t - lastMove) / 520) : 0;
      message(large ? "Dừng tay để thi triển" : "Vẽ nét lớn hơn một chút");
      if (hold >= 1) finishStroke(span * 0.115);
    }
    function stroke(path, color, line = 1) {
      c.beginPath();
      path.forEach(([x, y]) => c.lineTo(x, y));
      c.strokeStyle = color;
      c.lineWidth = line;
      c.stroke();
    }
    function beam(path, color, width) {
      for (const [size, paint] of [
        [9, color + "12"],
        [4, color + "35"],
        [1.7, color],
        [0.65, "white"],
      ])
        stroke(path, paint, size * width);
    }
    function magic(t) {
      const hue = colors[spell],
        light = [ice, hues[2], amber, hues[7]][spell],
        u = min(1, t / 0.62),
        impact = max(0, t - 0.62);
      c.save();
      c.translate(w / 2, h * 0.53);
      c.scale(unit / 400, unit / 400);
      c.globalCompositeOperation = "lighter";
      c.globalAlpha = min(1, t * 6, (3.6 - t) * 1.5);
      c.lineJoin = c.lineCap = "round";
      const shock = 1 - Math.exp(-impact * 4);
      flare(c, 0, 0, 80 + 90 * u, light);
      c.save();
      c.scale(1, 0.23);
      c.translate(0, 500);
      drawEmblem(c, spell === 2 ? 1 : spell === 3 ? 7 : 0, t * 0.46, 145 * u);
      c.restore();
      if (impact > 0) {
        c.save();
        c.globalAlpha *= 1 - shock;
        for (let j = 0; j < 4; j++)
          ring(c, shock * (250 + j * 16), hue, 3 - j * 0.6);
        flare(c, 0, 0, 280 * (1 - shock), light);
        c.restore();
      }
      if (spell === 0) {
        for (let i = 0; i < 27; i++) {
          const a = (i * T) / 27 + t * 0.47,
            fly = max(0, min(1, (t - 0.64 - i * 0.047) * 1.74)),
            d = (145 + 23 * sin(i * 7 + t * 3)) * u - 350 * fly ** 2;
          c.save();
          c.rotate(a);
          c.translate(0, -d);
          c.scale(u * (0.7 + 0.3 * cos(i * 8)), u);
          beam(
            [
              [0, -52 - fly * 100],
              [0, 25],
            ],
            hue,
            1.35,
          );
          paint(c, "M0 33L-4 15 -3 -18 3 -18 4 15Z", "#63aaff", "#eaffff", 1);
          paint(c, "M-11 -23L0 -18 11 -23 4 -15 -4 -15Z", "#ffbc42", "#fff4be");
          gem(c, 0, -23, 5, hue);
          c.restore();
        }
        if (impact > 0.7) {
          c.save();
          c.rotate(-0.54);
          c.scale(1, 0.035);
          flare(c, 0, 0, 365, ice);
          c.restore();
        }
      } else if (spell === 1) {
        for (let j = 0; j < 3; j++)
          around(c, 10, j * 0.31 + t * (j === 1 ? -0.4 : 0.25), (i) => {
            const bloom = min(1, max(0.01, (t - 0.18 * j) * 1.26));
            c.scale(
              bloom * (1 - j * 0.16),
              bloom * (1 - j * 0.19) * (0.96 + 0.09 * sin(t * 3 + i)),
            );
            paint(c, "M0 0Q-60 -75 0 -158Q60 -75 0 0", "#086c5c69", hue, 1.6);
            paint(
              c,
              "M0 0Q-34 -90 0 -145Q-8 -80 0 0",
              "#25838368",
              "#fff3bc",
              0.9,
            );
            flare(c, 0, -152, 20, ice);
            gem(c, 0, -158, 4, "#ffe380");
          });
        for (let i = 0; i < 30; i++) {
          c.save();
          c.translate(
            sin(i * 8 + t * 0.8) * 186,
            200 - ((i * 39 + t * 88) % 405),
          );
          c.rotate(t + i);
          motif(c, 4, t, 5 + (i % 5), "#ffaacb");
          c.restore();
        }
      } else if (spell === 2) {
        c.save();
        c.scale(u, u);
        for (let j = 0; j < 2; j++) {
          c.rotate(j ? PI + t * 0.44 : -t * 0.22);
          beam(
            [
              [0, -154],
              [133, 77],
              [-133, 77],
              [0, -154],
            ],
            hue,
            1.55,
          );
          around(c, 3, 0, () => {
            gem(c, 0, -154, 12, "#ff641b");
            flare(c, 0, -154, 34, amber);
          });
        }
        ring(c, 166, hue, 2);
        ring(c, 172, "#ffdf94", 1);
        around(c, 60, t * 0.43, (i) =>
          stroke(
            [
              [0, -166],
              [0, i % 5 ? -159 : -150],
            ],
            hue,
            1.5,
          ),
        );
        c.restore();
        c.save();
        c.rotate(0.785);
        const side = 55 * u;
        c.strokeStyle = "#ffe89a";
        c.lineWidth = 3;
        c.strokeRect(-side, -side, side * 2, side * 2);
        c.restore();
        c.font = "bold 62px serif";
        c.textAlign = "center";
        c.fillStyle = "#ffda81";
        c.fillText("鎮", 0, 22);
      } else {
        drawEmblem(c, 7, t * 0.37, 111 * u);
        for (let i = 0; i < 5; i++) {
          const age = t - 0.51 - i * 0.35;
          if (age < 0 || age > 0.66) continue;
          c.save();
          c.globalAlpha *= 1 - age / 0.66;
          c.rotate((i - 2) * 0.46);
          const bolt = [];
          for (let j = 0; j <= 28; j++) {
            const y = -360 + j * 13,
              x =
                (sin(j * 32 + i * 5 + Math.floor(t * 11)) * 0.5 +
                  sin(j * 0.6)) *
                (28 - j);
            bolt.push([x, y]);
            if (j % 6 === 2)
              beam(
                [
                  [x, y],
                  [x + 32, y + 14],
                  [x + 21, y + 31],
                  [x + 62, y + 72],
                ],
                hue,
                1,
              );
          }
          beam(bolt, hue, 3);
          flare(c, 0, 0, 92, hues[7]);
          c.restore();
        }
      }
      for (let i = 0; i < 100; i++) {
        const a = i * 2.4 + t * 0.22,
          life = (i * 0.618 + impact * 0.52) % 1,
          r = 18 + life * 222;
        c.save();
        c.translate(cos(a) * r, sin(a) * r);
        c.rotate(a);
        c.globalAlpha *= sin(life * PI);
        motif(c, 8, t, 1 + (i % 6), i % 2 ? hue : "#ffe4a6");
        c.restore();
      }
      c.restore();
    }
    function loop(t) {
      if (!dlg.open) return;
      raf = requestAnimationFrame(loop);
      const W = board.clientWidth,
        H = board.clientHeight;
      if (!W || !H) return;
      if (w !== W || h !== H) {
        w = W;
        h = H;
        unit = min(w, h * 0.93);
        const ratio = min(2, Math.sqrt(1500000 / (w * h)));
        board.width = w * ratio;
        board.height = h * ratio;
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
        reset();
      }
      c.clearRect(0, 0, w, h);
      if (spell >= 0) {
        const age = max(0, (t - since) / 1000);
        if (age < 3.6) {
          magic(reduced ? 1.33 : age);
          return;
        }
        dlg.classList.remove("castingNow");
        spell = -1;
        buttons.forEach((b) => b.classList.remove("active"));
        message(
          stream
            ? "Di chuyển ngón trỏ để vẽ tiếp"
            : "Vẽ một nét hoặc chọn chiêu",
        );
      }
      if (detector && finger === null)
        try {
          track(t);
        } catch {
          stop();
          message("Mất nhận diện. Bật lại camera hoặc vẽ trực tiếp.");
        }
      if (!stream && !points.length) {
        c.save();
        c.translate(w / 2, h * 0.54);
        c.globalCompositeOperation = "lighter";
        drawEmblem(c, worn(p), reduced ? 0 : t * 0.00023, unit * 0.32);
        c.restore();
      }
      if (points.length) {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.lineCap = c.lineJoin = "round";
        beam(
          points.map((q) => [q.x, q.y]),
          "#47defb",
          2.6,
        );
        for (let i = 0; i < points.length; i += 4) {
          let q = points[i];
          flare(c, q.x, q.y, 7 + 4 * sin(i + t * 0.006), amber);
        }
        c.restore();
      }
      if (cursor) {
        c.save();
        if (indexLine) {
          c.globalAlpha = lostAt ? 0.4 : 1;
          const trace = [...indexLine, cursor].map((p) => [p.x, p.y]);
          stroke(trace, "#001d35aa", 5);
          stroke(trace, "#71fff0", 2);
          for (const p of indexLine) {
            c.fillStyle = "#cdfff9";
            c.beginPath();
            c.arc(p.x, p.y, 3, 0, T);
            c.fill();
          }
          c.translate(cursor.x, cursor.y);
          ring(c, 14, "#022838", 5);
          ring(c, 14, "#41ffcc", 2.5);
          if (hold > 0) {
            c.beginPath();
            c.arc(0, 0, 20, -PI / 2, T * hold - PI / 2);
            c.lineWidth = 4;
            c.strokeStyle = "#ffd673";
            c.stroke();
          }
          flare(c, 0, 0, 12, ice);
        } else flare(c, cursor.x, cursor.y, 22, ice);
        c.restore();
      }
    }
    board.onpointerdown = (e) => {
      if (finger !== null || spell >= 0) return;
      reset();
      finger = e.pointerId;
      board.setPointerCapture(finger);
      add({ x: e.offsetX, y: e.offsetY }, performance.now());
      message("Thả tay để thi pháp");
    };
    board.onpointermove = (e) => {
      if (finger === e.pointerId)
        add({ x: e.offsetX, y: e.offsetY }, performance.now());
    };
    board.onpointerup = (e) => {
      if (finger === e.pointerId) {
        add({ x: e.offsetX, y: e.offsetY }, performance.now());
        finishStroke();
      }
    };
    board.onpointercancel = reset;
    buttons.forEach((b, k) => (b.onclick = () => cast(k)));
    cam.onclick = start;
    $("magicOpen").onclick = () => {
      dlg.showModal();
      guide();
      message("Vẽ một nét hoặc chọn chiêu để xem thử");
      raf = requestAnimationFrame(loop);
    };
    $("leave").onclick = () => dlg.close();
    dlg.onclose = () => {
      stop();
      cancelAnimationFrame(raf);
      dlg.classList.remove("castingNow");
      spell = -1;
      buttons.forEach((b) => b.classList.remove("active"));
    };
    window.addEventListener("pagehide", stop);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && dlg.open) {
        stop();
        message("Đã tắt camera khi rời màn hình");
      }
    });
  })();
