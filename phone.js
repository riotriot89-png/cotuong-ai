import { watchHands, lightHint } from "./vision.js";
const $ = (id) => document.getElementById(id);
const delay = (ms) => new Promise((done) => setTimeout(done, ms));
const text = new TextEncoder();
const hex = (bytes) =>
  Array.from(bytes, (n) => n.toString(16).padStart(2, "0")).join("");
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
const joinCode = /^[0-9a-f]{64}$/;
// The secret stays in the QR URL fragment. The two signaling slots and the
// encryption key are derived separately. Only WebRTC carries the video.
async function exchange(code, type, signal, description) {
  const hash = async (label) =>
    new Uint8Array(
      await crypto.subtle.digest("SHA-256", text.encode(label + code)),
    );
  const slot = hex(await hash(type));
  const key = await crypto.subtle.importKey(
    "raw",
    await hash("video"),
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  const params = (iv) => ({
    name: "AES-GCM",
    iv,
    additionalData: text.encode(type),
  });
  const request = async (packet) => {
    const result = await fetch("/api/pair", {
      method: "POST",
      signal,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slot, packet }),
    });
    if (!result.ok) throw Error("Không thể ghép đôi. Hãy tạo mã mới.");
    if (!packet) return (await result.json()).packet;
  };
  if (description) {
    const iv = random(12);
    const encrypted = await crypto.subtle.encrypt(
      params(iv),
      key,
      text.encode(description.sdp),
    );
    return request(
      btoa(String.fromCharCode(...iv, ...new Uint8Array(encrypted))),
    );
  }
  for (;;) {
    const packet = await request();
    if (packet) {
      const bytes = Uint8Array.from(atob(packet), (x) => x.charCodeAt(0));
      const sdp = new TextDecoder().decode(
        await crypto.subtle.decrypt(
          params(bytes.slice(0, 12)),
          key,
          bytes.slice(12),
        ),
      );
      return { type, sdp };
    }
    await delay(type === "answer" ? 650 : 1600);
  }
}
async function publish(pc, code, signal, description) {
  await pc.setLocalDescription(description);
  if (pc.iceGatheringState !== "complete") {
    await Promise.race([
      delay(2600),
      new Promise((done) => {
        pc.onicegatheringstatechange = () => {
          if (pc.iceGatheringState === "complete") done();
        };
      }),
    ]);
  }
  if (!signal.aborted)
    await exchange(code, description.type, signal, pc.localDescription);
}
function session(ended, ready) {
  const pc = new RTCPeerConnection({
    iceServers: [{ urls: "stun:stun.l.google.com:19302" }],
  });
  const controller = new AbortController();
  let deadline,
    grace,
    channel,
    started = false;
  const arm = (ms) => {
    clearTimeout(deadline);
    deadline = setTimeout(
      () => close("Hết thời gian kết nối. Tạo mã mới và dùng cùng mạng Wi-Fi."),
      ms,
    );
  };
  function close(reason) {
    if (controller.signal.aborted) return;
    controller.abort();
    clearTimeout(deadline);
    clearTimeout(grace);
    if (channel?.readyState === "open") {
      try {
        channel.send("stop");
      } catch {}
    }
    pc.close();
    ended(reason);
  }
  function bind(c, onFrame) {
    channel = c;
    c.onmessage = ({ data }) => {
      if (data === "stop") {
        close("Đã dừng phát camera.");
        return;
      }
      if (!onFrame || typeof data !== "string" || data.length > 8192) return;
      try {
        const frame = JSON.parse(data);
        if (frame && started && !controller.signal.aborted) onFrame(frame);
      } catch {}
    };
    c.onclose = () => close("Đã ngắt kết nối.");
  }
  pc.onconnectionstatechange = () => {
    if (controller.signal.aborted) return;
    clearTimeout(grace);
    if (pc.connectionState === "connected" && !started) {
      started = true;
      clearTimeout(deadline);
      ready();
    }
    if (pc.connectionState === "failed" || pc.connectionState === "closed")
      close("Không kết nối được. Hãy dùng cùng Wi-Fi và quét mã mới.");
    if (pc.connectionState === "disconnected")
      grace = setTimeout(() => close("Mất kết nối với thiết bị."), 4500);
  };
  arm(120000);
  return { pc, signal: controller.signal, arm, close, bind };
}
export function setupPairing({ hands, announce }) {
  const dialog = $("pair"),
    status = $("pairStatus");
  let active;
  const disconnect = () => active?.close();
  dialog.onclose = () => {
    if (!dialog.open && !active?.connected) disconnect();
  };
  $("cancelPair").onclick = () => dialog.close();
  $("phone").onclick = async () => {
    if (active) {
      disconnect();
      return;
    }
    if (!window.RTCPeerConnection || !crypto.subtle) {
      announce("Ghép đôi cần HTTPS và WebRTC.");
      return;
    }
    hands.stop();
    const code = hex(random(32));
    const url = new URL("phone.html", location.href);
    url.hash = code;
    status.textContent =
      "Quét mã trong 2 phút · Mã đối chiếu " + code.slice(-6).toUpperCase();
    $("qr").replaceChildren();
    dialog.showModal();
    const s = (active = session(
      (reason) => {
        active = null;
        if (s.connected) hands.stop();
        $("phone").setAttribute("aria-pressed", "false");
        $("phone").title = "Dùng camera điện thoại";
        if (reason) {
          if (dialog.open) {
            status.textContent = reason;
            $("qr").replaceChildren();
          } else announce(reason);
        }
      },
      () => {
        if (!dialog.open) {
          s.close();
          return;
        }
        s.connected = true;
        dialog.close();
        $("phone").setAttribute("aria-pressed", "true");
        $("phone").title = "Ngắt điện thoại";
        hands.start(new MediaStream([s.track]), disconnect);
      },
    ));
    try {
      const { default: qrcode } = await import("./qrcode.mjs");
      if (s.signal.aborted) return;
      const qr = qrcode(0, "M");
      qr.addData(url.href);
      qr.make();
      $("qr").innerHTML = qr.createSvgTag({
        cellSize: 5,
        margin: 20,
        scalable: true,
      });
      s.pc.ondatachannel = (e) => s.bind(e.channel, hands.receive);
      s.pc.ontrack = (e) => {
        if (e.track.kind === "video") s.track = e.track;
      };
      const offer = await exchange(code, "offer", s.signal);
      s.arm(26000);
      status.textContent = "Đã nhận yêu cầu · Đang kết nối…";
      await s.pc.setRemoteDescription(offer);
      if (!s.track) throw Error();
      await publish(s.pc, code, s.signal, await s.pc.createAnswer());
    } catch {
      s.close("Không thể kết nối. Đóng và mở lại mã QR.");
    }
  };
  window.addEventListener("pagehide", disconnect);
}
if ($("send")) {
  const code = location.hash.slice(1),
    button = $("send"),
    status = $("status"),
    facing = $("facing"),
    video = $("feed"),
    output = $("out"),
    style = $("background");
  $("lamp").onclick = () => {
    const on = document.body.classList.toggle("lit");
    $("lamp").setAttribute("aria-pressed", String(on));
    $("lamp").textContent = on ? "Tắt đèn màn hình" : "Bật đèn màn hình";
  };
  let active;
  if (
    !joinCode.test(code) ||
    !window.RTCPeerConnection ||
    !output.captureStream ||
    !navigator.mediaDevices?.getUserMedia ||
    !crypto.subtle
  ) {
    status.textContent =
      "Hãy quét mã QR mới trên máy tính và mở bằng Safari hoặc Chrome qua HTTPS.";
    button.disabled = true;
  }
  if (!button.disabled)
    status.textContent =
      "Đối chiếu mã " +
      code.slice(-6).toUpperCase() +
      " trên máy tính của bạn trước khi phát.";
  button.onclick = async () => {
    if (active) {
      active.close("Đã dừng phát.");
      return;
    }
    const s = (active = session(
      (reason) => {
        active = null;
        s.stream?.getTracks().forEach((t) => t.stop());
        s.filtered?.getTracks().forEach((t) => t.stop());
        output.width = output.width;
        $("light").textContent = "";
        video.srcObject = null;
        button.disabled = true;
        button.textContent = "Đã dừng";
        status.textContent =
          reason + " Quét mã mới trên máy tính để kết nối lại.";
      },
      () => {
        status.textContent = "Đang truyền hình ảnh tới máy tính.";
      },
    ));
    try {
      button.textContent = "Dừng phát";
      facing.disabled = true;
      status.textContent = "Đang mở camera…";
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 640 },
          height: { ideal: 480 },
          frameRate: { ideal: 24, max: 30 },
          facingMode: { ideal: facing.value },
        },
        audio: false,
      });
      if (s.signal.aborted) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      s.stream = stream;
      video.srcObject = stream;
      output.style.transform = facing.value === "user" ? "scaleX(-1)" : "none";
      await video.play();
      status.textContent = "Đang nhận diện tay trên điện thoại…";
      stream.getVideoTracks()[0].onended = () => s.close("Camera đã tắt.");
      const channel = s.pc.createDataChannel("hands");
      s.bind(channel);
      await watchHands({
        video,
        canvas: output,
        style,
        signal: s.signal,
        update(frame, w, h, light, background) {
          $("light").textContent = lightHint(light, frame.landmarks.length);
          if (channel.readyState !== "open" || channel.bufferedAmount > 8192)
            return;
          // The receiver uses the detected joints directly, without detecting
          // hands a second time on the masked video.
          const landmarks = frame.landmarks.map((hand) =>
            hand.map((p) => ({ x: +p.x.toFixed(4), y: +p.y.toFixed(4) })),
          );
          const handedness = frame.handedness.map(
            ([{ categoryName, score }]) => [{ categoryName, score }],
          );
          channel.send(
            JSON.stringify({ w, h, light, background, landmarks, handedness }),
          );
        },
        fail() {
          s.close("Không thể lọc nền camera.");
        },
      });
      if (s.signal.aborted) return;
      // Deliberately no fallback to the unfiltered camera track.
      s.filtered = output.captureStream(24);
      const track = s.filtered.getVideoTracks()[0];
      track.onended = () => s.close("Đã ngừng lọc nền.");
      s.pc.addTransceiver(track, {
        direction: "sendonly",
        streams: [s.filtered],
      });
      status.textContent = "Đang kết nối với máy tính…";
      s.arm(30000);
      await publish(s.pc, code, s.signal, await s.pc.createOffer());
      await s.pc.setRemoteDescription(await exchange(code, "answer", s.signal));
    } catch (e) {
      s.close(
        e.name === "NotAllowedError"
          ? "Chưa cấp quyền camera."
          : "Không thể phát camera.",
      );
    }
  };
  window.addEventListener("pagehide", () => active?.close("Đã dừng phát."));
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) active?.close("Đã dừng phát.");
  });
}
