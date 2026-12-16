import { rideArt } from "../shared/life";
import { asset } from "./farm";
import { drawPerson } from "./characters";
function stamp(c, id, height, bottom = 0) {
  const img = asset("life/" + id);
  if (!img.naturalWidth) return;
  const w = (img.width * height) / img.height;
  c.drawImage(img, -w / 2, bottom - height, w, height);
}
// Spoke highlights rotate at the same ground speed on small and large wheels.
const wheels = [
  null,
  [
    [-25, -16, 13],
    [27, -16, 13],
  ],
  [
    [-27, -15, 10],
    [29, -15, 10],
  ],
  [
    [-28, -14, 7],
    [42, -16, 7],
  ],
  [
    [-26, -21, 11],
    [30, -14, 7],
  ],
  null,
  null,
  [
    [-28, -15, 10],
    [32, -15, 10],
  ],
  [
    [-29, -15, 10],
    [32, -15, 10],
  ],
  [
    [-28, -12, 7],
    [30, -12, 9],
  ],
  [
    [-30, -12, 7],
    [33, -12, 9],
  ],
  [
    [-29, -15, 10],
    [31, -15, 10],
  ],
  [
    [-27, -14, 9],
    [31, -14, 9],
  ],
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
function rims(c, ride, t) {
  for (const [x, y, r] of wheels[ride]) {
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
  const model = p.model || "f";
  if (ride) {
    boat = ride === 5;
    c.save();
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
    const sprite = asset("life/" + rideArt(ride, model));
    if (car && sprite.naturalWidth) {
      const h = (148 * sprite.height) / sprite.width;
      c.drawImage(sprite, -74, -h, 148, h);
      const lamp = c.createRadialGradient(66, -27, 0, 66, -27, 20);
      lamp.addColorStop(0, "#fff8a5c5");
      lamp.addColorStop(1, "#ffd54300");
      c.fillStyle = lamp;
      c.fillRect(46, -47, 40, 40);
    } else if (!car) stamp(c, rideArt(ride, model), boat ? 84 : 98);
    if (f && wheels[ride]) rims(c, ride, t);
    if (ride === 4 && f) {
      for (let i = 0; i < 3; i++) {
        const age = (t / 970 + i / 3) % 1;
        c.fillStyle = "rgba(239,239,214," + (1 - age) * 0.5 + ")";
        c.beginPath();
        c.arc(26 - age * 22, -72 - age * 20, 1 + age * 6, 0, 7);
        c.fill();
      }
    }
    c.restore();
  } else if (p.outfit) {
    c.save();
    const step = f && f !== 9 ? Math.sin(t / 90) : 0;
    const lift = Math.abs(step) * 3 + Math.sin(t / 440) * 0.8;
    c.rotate(f === 9 ? 0.14 * Math.sin(t / 108) : step * 0.032);
    stamp(
      c,
      "suit" + p.outfit + model + Number(Math.abs(step) > 0.63),
      96,
      -lift,
    );
    c.restore();
  } else drawPerson(c, model, p.coat || 0, f, back, t, p.charm ?? 1, fx);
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
