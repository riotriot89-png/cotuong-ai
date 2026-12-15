import { watchHands, lightHint, traceHand } from "./vision.js";
export function setupHands({ state, cast, hold, announce, names }) {
  const $ = (id) => document.getElementById(id),
    camera = $("cam"),
    label = camera.querySelector("span"),
    video = document.querySelector("video"),
    screen = $("monitor"),
    preview = $("handView"),
    style = $("background"),
    lightInfo = $("light"),
    bones = $("bones"),
    c = bones.getContext("2d"),
    feedback = $("feedback");
  let epoch = 0,
    stream,
    tracker,
    loading = false,
    swap = false,
    steeringFrames = 0,
    rightLast = 0,
    leftLast = 0,
    timer = sealTimer(),
    timeout,
    remoteClosed;
  function stop() {
    epoch++;
    const release = remoteClosed;
    remoteClosed = null;
    clearTimeout(timeout);
    tracker?.abort();
    tracker = null;
    preview.width = preview.width;
    bones.width = bones.width;
    lightInfo.textContent = "";
    stream?.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
    stream = null;

    screen.hidden = true;
    loading = false;
    label.textContent = "Bật camera";

    state.pilot = false;
    state.tracking = false;
    state.turn = state.lift = 0;
    timer = sealTimer();
    steeringFrames = rightLast = leftLast = 0;

    release?.();
  }
  const clamp = (v) => Math.min(1, Math.max(-1, v));
  const zone = (x) =>
    (Math.sign(x) * Math.max(0, Math.abs(clamp(x)) - 0.18)) / 0.82;
  function update(frame, w, h, light, background) {
    preview.style.visibility = background === "lines" ? "hidden" : "visible";
    const t = performance.now();
    lightInfo.textContent = lightHint(light, frame.landmarks.length);
    if (bones.width !== w || bones.height !== h) {
      bones.width = w;
      bones.height = h;
    }

    c.clearRect(0, 0, w, h);
    const hands = frame.landmarks.map((hand) =>
      hand.map((q) => ({ x: (1 - q.x) * w, y: q.y * h })),
    );
    const [left, right] = handRoles(hands, frame.handedness, w, swap);
    const center = swap ? 0.73 : 0.27;
    c.lineWidth = w * 0.005;
    c.strokeStyle = "#97fff1a1";
    c.beginPath();
    c.ellipse(w * center, h * 0.49, w * 0.039, h * 0.049, 0, 0, 7);
    c.stroke();
    for (const hand of hands)
      traceHand(
        c,
        hand,
        hand === left ? "#70ffeb" : "#ffce6a",
        w * (background === "lines" ? 0.007 : 0.004),
      );
    const paired = hands.length === 2 ? sealPose(hands) : -1;
    const both =
      paired === 9 ||
      (paired === 2 && Math.abs(left[8].x - right[8].x) < w * 0.28);
    if (both) {
      state.turn = state.lift = 0;
      state.pilot = false;
    }
    // Require consecutive single-hand detections before handing off the throttle.
    steeringFrames = left ? steeringFrames + 1 : 0;
    if (
      left &&
      (hands.length === 2 || steeringFrames >= 3 || state.pilot) &&
      !both
    ) {
      leftLast = t;
      state.pilot = true;
      const palm = left[9],
        d = (i) => Math.hypot(left[i].x - left[0].x, left[i].y - left[0].y);
      state.turn = zone((palm.x / w - center) / 0.216);
      state.lift = zone((0.49 - palm.y / h) / 0.27);
      const reach =
        [8, 12, 16, 20].reduce((sum, i) => sum + d(i), 0) / (4 * d(9) || 1);
      state.throttle = Math.max(0, clamp((reach - 1.12) / 0.72));
      if (state.throttle < 0.12) state.throttle = 0;
    } else if (state.pilot && t - leftLast > 380) {
      state.turn = state.lift = 0;
      state.pilot = false;
      state.throttle = 0;
    }
    const pose = both ? paired : right ? sealPose([right]) : -1;
    const soloPoint = !left && pose === 3;
    if (pose === 9) {
      rightLast = t;
      state.tracking = true;
      const [one, two] = swap ? [right, left] : [left, right];
      state.dual = [one, two].map((hand) => ({
        x: clamp((hand[8].x / w - 0.5) * 2.45),
        y: clamp((0.4 - hand[8].y / h) * 2.7),
      }));
      c.strokeStyle = "#b4fff6";
      c.lineWidth = w * 0.006;
      c.beginPath();
      c.moveTo(one[8].x, one[8].y);
      c.lineTo(two[8].x, two[8].y);
      c.stroke();
    } else if (right && pose === 3) {
      rightLast = t;
      state.tracking = true;
      const tip = right[8];
      const nx = clamp(
        (tip.x / w - (soloPoint ? 0.5 : 1 - center)) * (soloPoint ? 2.65 : 4.6),
      );
      const ny = clamp((0.4 - tip.y / h) * 2.86);
      if (Math.hypot(nx - state.targetX, ny - state.targetY) > 0.015) {
        state.targetX = nx;
        state.targetY = ny;
      }
      c.beginPath();
      c.arc(tip.x, tip.y, w * 0.022, 0, 2 * Math.PI);
      c.lineWidth = 4;
      c.strokeStyle = "#74fff9";
      c.stroke();
      c.fillStyle = "white";
      c.beginPath();
      c.arc(tip.x, tip.y, w * 0.007, 0, 2 * Math.PI);
      c.fill();
    } else if (t - rightLast > 350) state.tracking = false;
    if ($("guide").open) return;
    if (pose >= 0) hold(pose);
    const charge = timer(pose, t);
    if (charge.cast !== undefined) cast(charge.cast, "camera");
    feedback.textContent =
      (both
        ? "Hai tay"
        : soloPoint
          ? "Dẫn kiếm"
          : left
            ? state.lift < -0.05
              ? "↓ Nghiêng"
              : state.lift > 0.05
                ? "↑ Nghiêng"
                : "Chỉnh trận ✓"
            : "Chờ chỉnh trận") +
      "  ·  " +
      (pose < 0
        ? right
          ? "Chờ ấn"
          : "Thiếu tay ấn"
        : names[pose] +
          (charge.locked
            ? " ✓"
            : " " + Math.round(charge.progress * 100) + "%"));
  }
  try {
    swap = localStorage.getItem("vanDuSwapHands") === "1";
  } catch {}
  const roles = () =>
    swap
      ? "Tay phải chỉnh trận · Tay trái kết ấn"
      : "Tay trái chỉnh trận · Tay phải kết ấn";
  function updateRoles() {
    $("swap").setAttribute("aria-pressed", String(swap));
    $("swap").textContent = swap ? "Đặt lại tay" : "Đảo tay";
    $("pilotHand").textContent = swap ? "Tay phải" : "Tay trái";
    $("spellHand").textContent = swap ? "Tay trái" : "Tay phải";
  }
  updateRoles();
  $("swap").onclick = () => {
    swap = !swap;
    try {
      localStorage.setItem("vanDuSwapHands", swap ? "1" : "0");
    } catch {}
    updateRoles();
    timer = sealTimer();
    steeringFrames = rightLast = leftLast = 0;
    state.turn = state.lift = 0;
    state.tracking = false;
    if (state.pilot) state.throttle = 0;
    state.pilot = false;
    announce(roles());
  };
  async function start(remote, closed) {
    if (loading || stream) {
      stop();
      announce("Đã tắt camera");
      return;
    }
    if (!remote && !navigator.mediaDevices?.getUserMedia) {
      announce("Camera cần HTTPS. Bạn có thể kéo để dẫn kiếm.");
      return;
    }
    remoteClosed = closed;
    const id = ++epoch;
    loading = true;
    label.textContent = "Hủy";
    try {
      const media =
        remote ||
        (await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        }));
      if (id !== epoch) {
        media.getTracks().forEach((x) => x.stop());
        return;
      }
      stream = media;
      style.hidden = !!remote;
      $("fromPhone").hidden = !remote;
      screen.hidden = false;
      feedback.textContent = "Đang tải nhận diện…";
      media.getVideoTracks()[0].onended = () => {
        if (id === epoch) stop();
      };
      video.srcObject = media;
      await video.play();
      if (id !== epoch) return;
      if (!remote) {
        tracker = new AbortController();
        await watchHands({
          video,
          canvas: preview,
          style,
          signal: tracker.signal,
          update,
          fail() {
            stop();
            announce("Camera bị gián đoạn. Hãy bật lại.");
          },
        });
      }
      if (id !== epoch) return;
      loading = false;
      label.textContent = "Tắt camera";
      announce(roles());
    } catch (e) {
      if (id === epoch) {
        stop();
        announce(
          e.name === "NotAllowedError"
            ? "Chưa cấp quyền camera · Kéo để dẫn kiếm"
            : "Không mở được camera · Kéo để dẫn kiếm",
        );
      }
    }
  }
  camera.onclick = () => start();
  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && (stream || loading)) stop();
  });
  function receive({ landmarks, handedness, w, h, light, background }) {
    if (
      !remoteClosed ||
      !stream ||
      !Array.isArray(landmarks) ||
      landmarks.length > 2 ||
      !Number.isInteger(w) ||
      !Number.isInteger(h) ||
      w < 1 ||
      h < 1 ||
      w > 640 ||
      h > 640 ||
      !Array.isArray(handedness) ||
      !landmarks.every(
        (hand) =>
          Array.isArray(hand) &&
          hand.length === 21 &&
          hand.every((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y)),
      )
    )
      return;
    if (preview.width !== w || preview.height !== h) {
      preview.width = w;
      preview.height = h;
    }
    const ctx = preview.getContext("2d", { alpha: false });
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    if (
      video.readyState >= 2 &&
      (landmarks.length || background === "blur") &&
      background !== "lines"
    )
      ctx.drawImage(video, 0, 0, w, h);
    update({ landmarks, handedness }, w, h, light, background);
    clearTimeout(timeout);
    timeout = setTimeout(() => {
      preview.width = preview.width;
      bones.width = bones.width;
      state.pilot = state.tracking = false;
      state.turn = state.lift = 0;
      timer = sealTimer();
      feedback.textContent = "Đang chờ điện thoại…";
    }, 900);
  }
  return { start, stop, receive };
}
