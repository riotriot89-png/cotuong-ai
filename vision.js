// Both the local webcam and the phone use the same pipeline. Keep the sensor
// image separate from the canvas that is displayed or sent over WebRTC.
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const paths = [
  [0, 1, 2, 3, 4],
  [0, 5, 6, 7, 8],
  [5, 9, 10, 11, 12],
  [9, 13, 14, 15, 16],
  [13, 17, 18, 19, 20],
  [17, 0],
];
function surface(width, height, read = false) {
  const out = document.createElement("canvas");
  out.width = width;
  out.height = height;
  return out.getContext("2d", { willReadFrequently: read, alpha: false });
}

// Sample a thumbnail instead of reading the whole sensor back in normal light.
function exposure() {
  const meter = surface(40, 30, true),
    lift = surface(1, 1, true);
  const bins = new Uint16Array(256),
    curve = new Uint8ClampedArray(256);
  let last = -Infinity,
    gain = 1,
    black = 0,
    tooDark = false;
  function quantile(percent) {
    let count = 0;
    for (let j = 0; j < 256; j++)
      if ((count += bins[j]) >= 1200 * percent) return j;
    return 255;
  }
  return (video, t, w, h) => {
    if (t - last >= 220) {
      meter.drawImage(video, 0, 0, 40, 30);
      const { data } = meter.getImageData(0, 0, 40, 30);
      bins.fill(0);
      for (let p = 0; p < data.length; p += 4)
        bins[(data[p] * 54 + data[p + 1] * 183 + data[p + 2] * 19) >> 8]++;
      const white = quantile(0.87),
        low = quantile(0.04);
      tooDark = quantile(0.99) - low < 9 && white < 22;
      const requested = clamp(164 / Math.max(white, 14), 1, 10);
      const blend = t - last > 900 || requested < gain * 0.5 ? 1 : 0.48;
      gain += (requested - gain) * blend;
      black += (Math.min(12, low * 0.65) - black) * blend;
      last = t;
      if (gain > 1.09) {
        // Stretch shadows with a soft shoulder instead of clipping bright details.
        const bias = black * Math.min(1, gain - 1);
        const gamma = 1 - 0.23 * Math.min(1, (gain - 1) / 5);
        for (let i = 0; i < 256; i++) {
          const n = Math.max(0, i - bias);
          curve[i] = 255 * Math.pow((gain * n) / (255 + (gain - 1) * n), gamma);
        }
      }
    }
    if (gain <= 1.09) return { image: video, light: "" };
    const scale = Math.min(1, 512 / Math.max(w, h));
    const width = Math.round(w * scale),
      height = Math.round(h * scale);
    if (lift.canvas.width !== width || lift.canvas.height !== height) {
      lift.canvas.width = width;
      lift.canvas.height = height;
    }
    lift.drawImage(video, 0, 0, width, height);
    const frame = lift.getImageData(0, 0, width, height),
      pixels = frame.data;
    for (let i = 0; i < pixels.length; i += 4) {
      pixels[i] = curve[pixels[i]];
      pixels[i + 1] = curve[pixels[i + 1]];
      pixels[i + 2] = curve[pixels[i + 2]];
    }
    lift.putImageData(frame, 0, 0);
    return { image: lift.canvas, light: tooDark ? "dark" : "boost" };
  };
}

function outline(ctx, points, indices) {
  ctx.beginPath();
  for (const index of indices) ctx.lineTo(points[index].x, points[index].y);
}
export function traceHand(ctx, points, color, lineWidth) {
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = lineWidth;
  for (const ids of paths) {
    outline(ctx, points, ids);
    ctx.stroke();
  }
  for (const pt of points) {
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, lineWidth * 1.13, 0, 2 * Math.PI);
    ctx.fill();
  }
  ctx.restore();
}
// Conservative palm and finger silhouettes, rebuilt for each detected hand.
// Finger gaps stay black. Never show the whole sensor when tracking is lost.
function handShape(ctx, points) {
  const size = (a, b) =>
    Math.hypot(points[a].x - points[b].x, points[a].y - points[b].y);
  const scale = Math.max(size(0, 9), size(5, 17) * 1.17);
  ctx.strokeStyle = ctx.fillStyle = "#fff";
  ctx.lineJoin = ctx.lineCap = "round";
  outline(ctx, points, [0, 1, 2, 5, 9, 13, 17]);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 0.18 * scale;
  ctx.stroke();
  outline(ctx, points, [0, 17]);
  ctx.lineWidth = 0.27 * scale;
  ctx.stroke();
  for (const base of [1, 5, 9, 13, 17]) {
    const width = scale * (base === 1 ? 0.217 : base === 17 ? 0.163 : 0.195);
    for (let k = 0; k < 3; k++) {
      const a = points[base + k],
        b = points[base + k + 1];
      ctx.lineWidth = width * (1 - k * 0.115);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      const f = k === 2 ? 0.84 : 1;
      ctx.lineTo(a.x + (b.x - a.x) * f, a.y + (b.y - a.y) * f);
      ctx.stroke();
    }
  }
}
function compositor(canvas) {
  const ctx = canvas.getContext("2d", { alpha: false }),
    tiny = surface(12, 9);
  const cut = document.createElement("canvas"),
    mask = cut.getContext("2d");
  return (image, frame, style, w, h) => {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = cut.width = w;
      canvas.height = cut.height = h;
      tiny.canvas.width = Math.max(5, Math.round((15 * w) / Math.max(w, h)));
      tiny.canvas.height = Math.max(5, Math.round((15 * h) / Math.max(w, h)));
    }
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    if (style === "blur") {
      tiny.drawImage(image, 0, 0, tiny.canvas.width, tiny.canvas.height);
      ctx.globalAlpha = 0.48;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(tiny.canvas, 0, 0, w, h);
      ctx.globalAlpha = 1;
    }
    if (!frame.landmarks.length) return;
    mask.clearRect(0, 0, w, h);
    for (const [i, hand] of frame.landmarks.entries()) {
      const points = hand.map((p) => ({ x: p.x * w, y: p.y * h }));
      if (style === "lines")
        traceHand(
          ctx,
          points,
          frame.handedness[i]?.[0]?.categoryName === "Right"
            ? "#ffce6a"
            : "#70ffeb",
          w * 0.007,
        );
      else handShape(mask, points);
    }
    if (style === "lines") return;
    mask.globalCompositeOperation = "source-in";
    mask.drawImage(image, 0, 0, w, h);
    mask.globalCompositeOperation = "source-over";
    ctx.drawImage(cut, 0, 0);
  };
}
export function lightHint(light, count) {
  if (!count && light === "dark") return "Quá tối · Cần thêm ánh sáng";
  if (light) return "Đang tăng sáng";
  return "";
}
export async function watchHands({
  video,
  canvas,
  style,
  signal,
  update,
  fail,
}) {
  const { HandLandmarker, FilesetResolver } = await import(
    "./hands/vision_bundle.mjs"
  );
  const files = await FilesetResolver.forVisionTasks(
    new URL("hands/wasm", document.baseURI).href,
  );
  if (signal.aborted) return;
  const model = await HandLandmarker.createFromOptions(files, {
    baseOptions: { modelAssetPath: "hands/hand.task" },
    runningMode: "VIDEO",
    numHands: 2,
    minHandDetectionConfidence: 0.35,
    minHandPresenceConfidence: 0.35,
    minTrackingConfidence: 0.35,
  });
  if (signal.aborted) {
    model.close();
    return;
  }
  const enhance = exposure(),
    composite = compositor(canvas);
  let last = -1,
    timer;
  signal.addEventListener(
    "abort",
    () => {
      clearTimeout(timer);
      model.close();
      canvas.width = canvas.width;
    },
    { once: true },
  );
  function frame() {
    if (signal.aborted) return;
    const now = performance.now();
    if (video.readyState < 2 || video.currentTime === last) {
      timer = setTimeout(frame, 26);
      return;
    }
    last = video.currentTime;
    try {
      const scale = Math.min(
        1,
        640 / Math.max(video.videoWidth, video.videoHeight),
      );
      const w = 2 * Math.round((video.videoWidth * scale) / 2),
        h = 2 * Math.round((video.videoHeight * scale) / 2);
      const { image, light } = enhance(video, now, w, h);
      const detected = model.detectForVideo(image, now);
      composite(image, detected, style.value, w, h);
      update(detected, w, h, light, style.value);
      if (!signal.aborted)
        timer = setTimeout(
          frame,
          Math.max(
            4,
            (detected.landmarks.length ? 42 : 58) - (performance.now() - now),
          ),
        );
    } catch (e) {
      fail(e);
    }
  }
  frame();
}
