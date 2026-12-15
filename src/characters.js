// Cache only the outfit combinations that actually appear on screen.
const outfits = new Map();
let profile;
function sheet(model, coat, head = false) {
  const key = model + coat + (head ? "portrait" : "");
  if (outfits.has(key)) return outfits.get(key);
  const img = new Image();
  outfits.set(key, null);
  img.onload = () => {
    let sprite = img;
    if (coat) {
      const cv = document.createElement("canvas");
      cv.width = img.width;
      cv.height = img.height;
      const ctx = cv.getContext("2d");
      ctx.drawImage(img, 0, 0);
      const pixels = ctx.getImageData(0, 0, img.width, img.height);
      const data = pixels.data;
      const tint = [
        null,
        [1.3, 0.38, 0.26],
        [0.95, 0.38, 1.28],
        [0.51, 1, 0.2],
      ][coat];
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i],
          g = data[i + 1],
          b = data[i + 2];
        if (g > r + 9 && b > r + 7 && g > b * 0.9) {
          for (let j = 0; j < 3; j++) data[i + j] = r + (g - r) * tint[j];
        }
      }
      ctx.putImageData(pixels, 0, 0);
      sprite = cv;
    }
    outfits.set(key, sprite);
    if (profile?.key === key) portrait(coat, model);
  };
  img.src = head
    ? "/" + model + ".webp"
    : model === "m"
      ? "/farmer-m.webp"
      : "/farmer.webp";
  return null;
}
export function portrait(coat, model = "f") {
  profile = { key: model + coat + "portrait" };
  const img = sheet(model, coat, true);
  if (!img) return;
  const c = document.querySelector("#face").getContext("2d");
  c.clearRect(0, 0, 96, 96);
  c.drawImage(img, -6, -1, 108, 108);
}
// Decorations follow the hat brim and the step of the selected sprite.
function accessory(c, style, back, t, walk, work, lift) {
  if (!style) return;
  c.save();
  c.translate(work ? -15 : -19, (work ? -67 : -77) - lift + (back ? 6 : 0));
  c.rotate(-0.43);
  if (style === 1) {
    c.fillStyle = "#408137";
    c.beginPath();
    c.ellipse(5, -3, 5, 2, -0.55, 0, 7);
    c.fill();
    for (let i = 0; i < 7; i++) {
      c.rotate((2 * Math.PI) / 7);
      c.fillStyle = i % 2 ? "#ffd847" : "#ffac24";
      c.strokeStyle = "#953915";
      c.lineWidth = 0.65;
      c.beginPath();
      c.ellipse(3.6, 0, 3.2, 1.8, 0, 0, 7);
      c.fill();
      c.stroke();
    }
    c.fillStyle = "#753917";
    c.beginPath();
    c.arc(0, 0, 2.65, 0, 7);
    c.fill();
  } else {
    c.rotate(0.5);
    for (const side of [-1, 1]) {
      const sway = Math.sin(t / 260 + side) * 4 - (walk ? 10 : 3);
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(-4, 13, sway + side * 5, 19);
      c.strokeStyle = side === 1 ? "#a71832" : "#ed3c39";
      c.lineWidth = 3;
      c.stroke();
      c.beginPath();
      c.ellipse(4 * side, 0, 5, 3, -side * 0.5, 0, 7);
      c.fillStyle = "#ef3741";
      c.strokeStyle = "#7c2430";
      c.lineWidth = 1;
      c.fill();
      c.stroke();
    }
    c.fillStyle = "#ffe57c";
    c.fillRect(-1.6, -2, 3.2, 4);
  }
  c.restore();
}
export function drawPerson(
  c,
  model,
  coat,
  frame,
  back,
  t,
  charm = 0,
  fx = null,
) {
  const img = sheet(model, coat);
  if (!img) return;
  const work = frame === 9;
  const stride = work
    ? 3
    : frame === 0
      ? 0
      : [1, 1, 0, 0, 2, 2, 0, 0][frame - 1];
  const lift = work
    ? 0
    : frame
      ? Math.abs(Math.sin((frame * Math.PI) / 4)) * 3
      : Math.sin(t / 550) * 0.75;
  const phase = work && fx ? Math.min(1, (t - fx.at) / 900) : 0;
  c.save();
  if (work) {
    const swing = Math.sin(phase * Math.PI * 3);
    c.rotate(swing * (fx?.action === "water" ? 0.038 : 0.086));
    c.scale(1, 1 - 0.035 * swing);
  } else if (frame) c.rotate(Math.sin((frame * Math.PI) / 4) * 0.032);
  c.drawImage(
    img,
    160 * stride,
    back ? 196 : 0,
    160,
    196,
    -40,
    -97 - lift,
    80,
    98 + (frame ? 0 : lift),
  );
  accessory(c, charm, back, t, frame && !work, work, lift);
  c.restore();
}
export function previewOutfit() {
  const canvas = document.querySelector("#outfit");
  if (!canvas) return;
  const c = canvas.getContext("2d"),
    form = canvas.closest("form");
  let next = 0;
  function draw(t) {
    if (!canvas.isConnected || !canvas.closest("dialog").open) return;
    requestAnimationFrame(draw);
    if (t < next) return;
    next = t + 65;
    const e = form.elements;
    c.clearRect(0, 0, 240, 240);
    c.save();
    c.translate(120, 217);
    c.scale(2, 2);
    c.fillStyle = "#533a2150";
    c.beginPath();
    c.ellipse(0, 0, 27, 6, 0, 0, 7);
    c.fill();
    const time = t % 6500;
    drawPerson(
      c,
      e.model.value,
      Number(e.coat.value),
      time > 1800 && time < 5000 ? 1 + (Math.floor(t / 115) % 8) : 0,
      time > 3400 && time < 5000,
      t,
      Number(e.charm.value),
    );
    c.restore();
  }
  requestAnimationFrame(draw);
}
