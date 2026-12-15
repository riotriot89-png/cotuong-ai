// Coordinates are in video pixels so aspect ratio and mirroring don't affect joint angles.
function sealPose(hands) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const size = (h) => dist(h[0], h[9]);
  function raised(h, i) {
    const base = h[i - 3],
      joint = h[i - 2],
      tip = h[i];
    const reach = dist(base, tip) / (dist(base, joint) + dist(joint, tip) || 1);
    return reach > 0.87 && dist(tip, h[0]) > dist(joint, h[0]) + size(h) * 0.12;
  }
  const fingers = hands.map((h) => [8, 12, 16, 20].map((i) => raised(h, i)));
  if (hands.length === 2) {
    const [a, b] = hands;
    const scale = (size(a) + size(b)) / 2;
    const gap = Math.min(dist(a[8], b[8]), dist(a[12], b[12]));
    return fingers.every((f) => f[0] && f[1]) &&
      gap < scale * 1.65 &&
      dist(a[0], b[0]) > 0.55 * scale
      ? 2
      : -1;
  }
  if (!hands.length) return -1;
  const [index, middle, ring, little] = fingers[0];
  if (index && middle && ring && little) return 1;
  if (index && !ring && !little) return middle ? 0 : 3;
  return -1;
}
function sealTimer() {
  let current = -1,
    elapsed = 0,
    previous = 0,
    lastMatch = 0,
    locked = -1,
    release = null;
  return (pose, t) => {
    const delta = t - previous;
    previous = t;
    if (locked >= 0) {
      if (pose === locked) release = null;
      else release ??= t;
      if (release === null || t - release < 230)
        return { locked: true, progress: 0 };
      locked = -1;
      release = null;
    }
    if (pose < 0) {
      if (t - lastMatch > 160) {
        current = -1;
        elapsed = 0;
      }
      return { progress: 0 };
    }
    if (current !== pose || delta > 400) {
      current = pose;
      elapsed = 0;
    } else if (t - lastMatch === delta) elapsed += Math.min(125, delta);
    lastMatch = t;
    const progress = Math.min(1, elapsed / 650);
    if (progress === 1) {
      locked = pose;
      current = -1;
      elapsed = 0;
      return { cast: pose, progress };
    }
    return { progress };
  };
}
if (typeof module !== "undefined") module.exports = { sealPose, sealTimer };
if (typeof document !== "undefined")
  (() => {
    const names = ["Vạn Kiếm", "Bích Liên", "Trấn Thiên", "Lôi Kiếp"],
      signs = ["Trỏ + giữa", "Xòe một tay", "Hai tay kề nhau", "Một ngón trỏ"],
      colors = ["#69dfff", "#58ffcb", "#ffbc50", "#cc84ff"];
    const dlg = document.createElement("dialog");
    dlg.id = "casting";
    dlg.setAttribute("aria-label", "Luyện thi pháp");
    dlg.innerHTML = `<div class="crest"><button id="camBtn">Bật camera</button><strong>Kết Ấn</strong><button id="leave">Thoát ×</button></div>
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
      hands = [],
      identified = -1,
      advance = sealTimer(),
      lastDetect = 0,
      spell = -1,
      since = 0,
      lastVideo = -1,
      hold = 0;
    function message(s) {
      if (hint.textContent !== s) hint.textContent = s;
    }
    function guide() {
      $("guide").textContent = stream
        ? "Giữ ấn 0,65 giây. Với Trấn Thiên, đưa hai tay cạnh nhau, duỗi ngón trỏ và giữa. Đổi thế hoặc hạ tay để lặp lại."
        : "Bật camera để kết ấn bằng tay. Chạm tên chiêu để xem thử.";
    }
    function reset() {
      hands = [];
      identified = -1;
      advance = sealTimer();
      hold = 0;
      buttons.forEach((b) => b.classList.remove("charging"));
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
        message(
          "Camera cần HTTPS và trình duyệt hỗ trợ. Chạm tên chiêu để xem thử.",
        );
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
          numHands: 2,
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
              ? "Chưa được cấp quyền camera. Chạm tên chiêu để xem thử."
              : "Không mở được camera hoặc bộ nhận diện. Thử lại hoặc xem thử chiêu.",
          );
        }
      }
    }
    function cast(i, auto = false) {
      if (!auto) reset();
      buttons.forEach((b) => b.classList.remove("charging"));

      dlg.classList.add("castingNow");
      spell = i;
      since = performance.now();
      message(names[i]);
      buttons.forEach((b, k) => b.classList.toggle("active", i === k));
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
      const vw = video.videoWidth,
        vh = video.videoHeight,
        k = min(w / vw, h / vh);
      hands = detector
        .detectForVideo(video, t)
        .landmarks.map((hand) =>
          hand.map((pt) => ({
            x: w / 2 + (0.5 - pt.x) * vw * k,
            y: h / 2 + (pt.y - 0.5) * vh * k,
          })),
        );
      const pose = sealPose(hands);
      const state = advance(pose, t);
      hold = state.progress;
      identified = pose;
      buttons.forEach((b, i) =>
        b.classList.toggle("charging", i === pose && !state.locked),
      );
      if (state.cast !== undefined) {
        cast(state.cast, true);
        return;
      }
      if (state.locked) message("Hạ tay hoặc đổi ấn để thi triển tiếp");
      else if (pose >= 0)
        message(names[pose] + " · Giữ ấn " + Math.floor(100 * hold) + "%");
      else if (hands.length === 2)
        message("Đưa hai đầu ngón trỏ gần nhau, duỗi cả ngón giữa");
      else if (hands.length)
        message("Đã thấy tay · giữ một trong bốn thế bên dưới");
      else message("Đưa cả bàn tay vào khung hình");
    }
    function showHands(t) {
      if (!hands.length) return;
      const hue = identified < 0 ? "#88f7ee" : colors[identified];
      c.save();
      c.lineJoin = c.lineCap = "round";
      for (const hand of hands) {
        for (const chain of [
          [0, 1, 2, 3, 4],
          [0, 5, 6, 7, 8],
          [5, 9, 10, 11, 12],
          [9, 13, 14, 15, 16],
          [13, 17, 18, 19, 20],
          [17, 0],
        ]) {
          const path = chain.map((i) => [hand[i].x, hand[i].y]);
          stroke(path, "#072431a8", 4);
          stroke(path, hue, 1.6);
        }
        for (const i of [4, 8, 12, 16, 20]) {
          const pt = hand[i];
          flare(c, pt.x, pt.y, 11, ice);
        }
      }
      if (identified >= 0) {
        const radius = unit * 0.17;
        c.translate(
          hands.reduce((a, v) => a + (v[0].x + v[9].x) / 2, 0) / hands.length,
          hands.reduce((a, v) => a + (v[0].y + v[9].y) / 2, 0) / hands.length,
        );
        ring(c, radius, "#031522aa", 7);
        c.beginPath();
        c.arc(0, 0, radius, -PI / 2, T * hold - PI / 2);
        c.strokeStyle = hue;
        c.lineWidth = 4;
        c.stroke();
        around(c, 12, reduced ? 0 : t * 0.001, () =>
          gem(c, 0, -radius - 8, 3 + hold * 3, hue),
        );
      }
      c.restore();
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
            ? "Đổi thế hoặc hạ tay để kết ấn tiếp"
            : "Chọn chiêu để xem thử",
        );
      }
      if (detector)
        try {
          track(t);
        } catch {
          stop();
          message("Mất nhận diện. Bật lại camera hoặc xem thử chiêu.");
        }
      if (!stream) {
        c.save();
        c.translate(w / 2, h * 0.54);
        c.globalCompositeOperation = "lighter";
        drawEmblem(c, worn(p), reduced ? 0 : t * 0.00023, unit * 0.32);
        c.restore();
      }
      if (detector && spell < 0) showHands(t);
    }
    buttons.forEach((b, k) => (b.onclick = () => cast(k)));
    cam.onclick = start;
    $("magicOpen").onclick = () => {
      dlg.showModal();
      guide();
      message("Giữ đúng thế tay để tụ lực");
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
