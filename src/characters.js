// Cache only the outfit combinations that actually appear on screen.
const outfits = new Map();
let profile;
function sheet(model, coat) {
  const key = model + coat;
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
  img.src = model === "m" ? "/farmer-m.webp" : "/farmer.webp";
  return null;
}
export function portrait(coat, model = "f") {
  profile = { key: model + coat };
  const img = sheet(model, coat);
  if (!img) return;
  const c = document.querySelector("#face").getContext("2d");
  c.clearRect(0, 0, 96, 96);
  c.drawImage(img, 20, 0, 120, 120, 0, 0, 96, 96);
}
export function drawPerson(c, model, coat, frame, back, t) {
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
}
