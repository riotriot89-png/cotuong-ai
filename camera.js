export function setupHands({ state, cast, announce, names }) {
  const $ = (id) => document.getElementById(id),
    camera = $("cam"),
    label = camera.querySelector("span"),
    video = document.querySelector("video"),
    screen = $("monitor"),
    bones = $("bones"),
    c = bones.getContext("2d"),
    feedback = $("feedback");
  let epoch = 0,
    stream,
    model,
    loading = false,
    swap = false,
    rightLast = 0,
    leftLast = 0,
    lastTime = -1,
    timer = sealTimer(),
    scheduled;
  function stop() {
    epoch++;
    clearTimeout(scheduled);
    stream?.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
    stream = null;
    model?.close();
    model = null;
    screen.hidden = true;
    loading = false;
    label.textContent = "Bật camera";
    state.manualStop = false;
    state.pilot = false;
    state.tracking = false;
    state.turn = state.lift = 0;
    timer = sealTimer();
    lastTime = -1;
  }
  const clamp = (v) => Math.min(1, Math.max(-1, v));
  const zone = (x) =>
    (Math.sign(x) * Math.max(0, Math.abs(clamp(x)) - 0.18)) / 0.82;
  function track(token) {
    if (token !== epoch) return;
    const t = performance.now();
    scheduled = setTimeout(() => track(token), 60);
    if (video.readyState < 2 || video.currentTime === lastTime) return;
    lastTime = video.currentTime;
    let frame;
    try {
      frame = model.detectForVideo(video, t);
    } catch {
      stop();
      announce("Camera bị gián đoạn. Hãy bật lại.");
      return;
    }
    const w = video.videoWidth,
      h = video.videoHeight;
    if (bones.width !== w || bones.height !== h) {
      bones.width = w;
      bones.height = h;
    }
    bones.style.height = video.clientHeight + "px";
    c.clearRect(0, 0, w, h);
    const hands = frame.landmarks.map((hand) =>
      hand.map((q) => ({ x: (1 - q.x) * w, y: q.y * h })),
    );
    let left, right;
    if (hands.length === 2)
      [left, right] = hands.slice().sort((a, b) => a[9].x - b[9].x);
    else if (hands.length) {
      // MediaPipe assumes mirrored input. The raw camera frame isn't mirrored.
      if (frame.handedness[0][0].categoryName === "Right") left = hands[0];
      else right = hands[0];
    }
    if (swap) [left, right] = [right, left];
    const center = swap ? 0.73 : 0.27;
    c.lineWidth = w * 0.005;
    c.strokeStyle = "#97fff1a1";
    c.beginPath();
    c.ellipse(w * center, h * 0.54, w * 0.055, h * 0.08, 0, 0, 7);
    c.stroke();
    for (const hand of hands) {
      c.strokeStyle = hand === left ? "#70ffeb" : "#ffce6a";
      for (const ids of [
        [0, 1, 2, 3, 4],
        [0, 5, 6, 7, 8],
        [5, 9, 10, 11, 12],
        [9, 13, 14, 15, 16],
        [13, 17, 18, 19, 20],
        [17, 0],
      ]) {
        c.beginPath();
        for (const i of ids) c.lineTo(hand[i].x, hand[i].y);
        c.stroke();
      }
    }
    const both =
      hands.length === 2 &&
      sealPose(hands) === 2 &&
      Math.abs(left[8].x - right[8].x) < w * 0.28;
    if (left && !both && !state.manualStop) {
      leftLast = t;
      state.pilot = true;
      const palm = left[9],
        d = (i) => Math.hypot(left[i].x - left[0].x, left[i].y - left[0].y);
      state.turn = zone((palm.x / w - center) / 0.216);
      state.lift = zone((0.54 - palm.y / h) / 0.32);
      const reach =
        [8, 12, 16, 20].reduce((sum, i) => sum + d(i), 0) / (4 * d(9) || 1);
      state.throttle = Math.max(0, clamp((reach - 1.12) / 0.72));
      if (state.throttle < 0.12) state.throttle = 0;
    } else if (state.pilot && t - leftLast > 380) {
      state.turn = state.lift = 0;
      state.pilot = false;
      state.throttle = 0;
    }
    if (right) {
      rightLast = t;
      state.tracking = true;
      state.targetX = clamp((right[8].x / w - (1 - center)) * 4.4);
      state.targetY = clamp((0.5 - right[8].y / h) * 2.6);
    } else if (t - rightLast > 350) state.tracking = false;
    if ($("guide").open) return;
    const pose = both ? 2 : right ? sealPose([right]) : -1,
      charge = timer(pose, t);
    if (charge.cast !== undefined) cast(charge.cast);
    feedback.textContent =
      (left ? "Lái ✓" : "Thiếu tay lái") +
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
  $("swap").onclick = () => {
    swap = !swap;
    timer = sealTimer();
    announce("Đã đảo tay điều khiển");
  };
  camera.onclick = async () => {
    if (loading || stream) {
      stop();
      announce("Đã tắt camera");
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      announce("Camera cần HTTPS. Bạn có thể kéo để lái.");
      return;
    }
    const id = ++epoch;
    loading = true;
    label.textContent = "Hủy";
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      if (id !== epoch) {
        media.getTracks().forEach((x) => x.stop());
        return;
      }
      stream = media;
      screen.hidden = false;
      feedback.textContent = "Đang tải nhận diện…";
      media.getVideoTracks()[0].onended = () => {
        if (id === epoch) stop();
      };
      video.srcObject = media;
      await video.play();
      const { HandLandmarker, FilesetResolver } = await import(
        "./hands/vision_bundle.mjs"
      );
      const files = await FilesetResolver.forVisionTasks(
        new URL("hands/wasm", document.baseURI).href,
      );
      if (id !== epoch) return;
      const recognizer = await HandLandmarker.createFromOptions(files, {
        baseOptions: { modelAssetPath: "hands/hand.task" },
        runningMode: "VIDEO",
        numHands: 2,
        minHandDetectionConfidence: 0.35,
        minHandPresenceConfidence: 0.35,
        minTrackingConfidence: 0.35,
      });
      if (id !== epoch) {
        recognizer.close();
        return;
      }
      model = recognizer;
      loading = false;
      label.textContent = "Tắt camera";
      announce("Tay trái lái · Tay phải kết ấn");
      track(id);
    } catch (e) {
      if (id === epoch) {
        stop();
        announce(
          e.name === "NotAllowedError"
            ? "Chưa cấp quyền camera · Kéo để lái"
            : "Không mở được camera · Kéo để lái",
        );
      }
    }
  };
  window.addEventListener("pagehide", stop);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && stream) stop();
  });
}
