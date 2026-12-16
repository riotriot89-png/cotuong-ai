import { cabin, openRide, hubs } from "./driver";
import { rideArt } from "../shared/life";
import { asset } from "./farm";
import { tailor } from "./tailor";
function stamp(c, id, height, bottom = 0) {
  const img = asset("life/" + id);
  if (!img.naturalWidth) return;
  const w = (img.width * height) / img.height;
  c.drawImage(img, -w / 2, bottom - height, w, height);
}
// Spoke highlights rotate at the same ground speed on small and large wheels.
const wheels = [
  ...hubs,
  [
    [-50, -16, 10],
    [36, -16, 10],
  ],
  [
    [-55, -15, 10],
    [25, -15, 10],
  ],
  [
    [-51, -16, 10],
    [29, -16, 10],
  ],
  [
    [-49, -15, 9],
    [28, -15, 9],
  ],
];
function rims(c, ride, t, img) {
  let points = wheels[ride];
  if (ride < 13) {
    const { w, ax, ay, bx, by, r } = points;
    const k = w / img.width;
    points = [
      [ax, ay],
      [bx, by],
    ].map(([x, y]) => [(x - img.width / 2) * k, (y - img.height) * k, r * k]);
  }
  for (const [x, y, r] of points) {
    c.save();
    c.translate(x, y);
    c.rotate((t * 0.115) / r);
    for (let i = 0; i < (ride === 1 ? 8 : 4); i++) {
      c.rotate(ride === 1 ? Math.PI / 4 : Math.PI / 2);
      c.strokeStyle = i % 2 ? "#fff4c99f" : "#774d3580";
      c.lineWidth = 0.85;
      c.beginPath();
      c.moveTo(r * 0.3, 0);
      c.lineTo(r, 0);
      c.stroke();
    }
    c.beginPath();
    c.strokeStyle = "#fff3c9bb";
    c.arc(0, 0, r, 0, 0.6);
    c.stroke();
    c.restore();
  }
}

export function actor(c, p, t, f, back, fx, boat = false) {
  const ride = f === 9 || (p.ride === 5 && !boat) ? 0 : p.ride;

  if (ride) {
    boat = ride === 5;
    c.save();
    if (ride >= 13) c.scale(1.12, 1.12);
    const bounce = Math.sin(t / (boat ? 540 : f ? 105 : 590));
    if (boat) {
      c.strokeStyle = "#c8ffffaa";
      for (let i = 0; i < 3; i++) {
        c.beginPath();
        c.ellipse(0, -6, 46 + i * 12 + bounce * 6, 6 + i * 3, 0, 0, 7);
        c.stroke();
      }
    } else if (f) {
      for (let i = 0; i < 5; i++) {
        const a = (t / 560 + i / 5) % 1;
        c.fillStyle = "rgba(255,225,152," + (1 - a) * 0.4 + ")";
        c.beginPath();
        c.arc(-40 - a * 32, -a * 17, 3 + a * 6, 0, 7);
        c.fill();
      }
    }
    c.translate(0, bounce * (boat ? 4 : f ? 2 : 1));
    c.rotate(bounce * (boat ? 0.045 : ride === 6 ? 0.025 : 0.009));
    const car = ride >= 13;
    const sprite = asset("life/" + rideArt(ride));
    if (car && sprite.naturalWidth) {
      const h = (148 * sprite.height) / sprite.width;
      // Extra transparent rows below the tires in the second vehicle atlas.
      const bottom = [29, 29, 35, 25, 31, 40, 43, 45][ride - 17] ?? 0;
      c.save();
      c.translate(0, (bottom * 148) / sprite.width);
      c.drawImage(sprite, -74, -h, 148, h);
      cabin(c, p, t, 148, h);
      c.restore();
      const lamp = c.createRadialGradient(66, -27, 0, 66, -27, 20);
      lamp.addColorStop(0, "#fff8a5c5");
      lamp.addColorStop(1, "#ffd54300");
      c.fillStyle = lamp;
      c.fillRect(46, -47, 40, 40);
    } else if (sprite.naturalWidth) openRide(c, sprite, p, t, !!f);
    else tailor(c, p, t, 0, false);
    if (f && wheels[ride] && sprite.naturalWidth) rims(c, ride, t, sprite);
    if (ride === 4 && f) {
      for (let i = 0; i < 3; i++) {
        const age = (t / 970 + i / 3) % 1;
        c.fillStyle = "rgba(239,239,214," + (1 - age) * 0.5 + ")";
        c.beginPath();
        c.arc(33 - age * 22, -76 - age * 20, 1 + age * 6, 0, 7);
        c.fill();
      }
    }
    c.restore();
  } else tailor(c, p, f === 9 && fx ? Math.max(0, t - fx.at) : t, f, back);
}
export function companion(c, type, t, running, d) {
  c.save();
  const hop = running ? Math.max(0, Math.sin(t / 61)) : 0;
  c.scale(d, 1);
  c.fillStyle = "#43250644";
  c.beginPath();
  c.ellipse(0, 0, 19, 6, 0, 0, 7);
  c.fill();
  stamp(
    c,
    (type === 1 ? "dog" : "cat") + Number(hop > 0.34),
    40 + Math.sin(t / 407),
    -8 * hop,
  );
  c.restore();
}
