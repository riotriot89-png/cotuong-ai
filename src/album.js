import { edge, unit, centerOf, grid } from "../shared/land";
import { project, drawBed, drawProp } from "./farm";
import { grass, garden, flourishes } from "./estate";
import { flock } from "./breeze";
import { actor, companion } from "./actors";
export function animate(cv, draw, fps = 25) {
  let last = -100;
  function frame(t) {
    if (!cv.isConnected || !cv.closest("dialog[open]")) return;
    if (t - last >= 1000 / fps) {
      last = t;
      const c = cv.getContext("2d");
      c.save();
      c.clearRect(0, 0, cv.width, cv.height);
      draw(c, t, cv.width, cv.height);
      c.restore();
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
export function fitting(cv, p, back = false) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const start = performance.now();
  animate(cv, (c, t, w, h) => {
    c.translate(w / 2, h - 39);
    const zoom = p.ride >= 13 ? 2.18 : p.ride ? 2.5 : 2.81;
    c.scale(zoom, zoom);
    c.fillStyle = "#373c294d";
    c.beginPath();
    c.ellipse(0, 0, p.ride ? 61 : 32, 8, 0, 0, 7);
    c.fill();
    const walk = !reduced && (t - start) % 6100 > 2200;
    actor(
      c,
      p,
      reduced ? 0 : t,
      walk ? 1 + (Math.floor(t / 112) % 8) : 0,
      back,
      null,
      true,
    );
    if (p.pet) {
      c.translate(-55, 8);
      companion(c, p.pet, reduced ? 0 : t, walk, 1);
    }
  });
}
export function tourView(cv, q, estate, now, wide) {
  cv.width = Math.round(cv.clientWidth * 1.4);
  cv.height = Math.round(cv.clientHeight * 1.4);
  const cells = grid(q, null);
  const pieces = q.pieces
    .map((o) => ({ ...o, at: project(...centerOf(o)) }))
    .sort((a, b) => a.at[1] - b.at[1]);
  const house = pieces.find((o) => o.kind === "house")?.at || [
    0,
    (unit * edge) / 2,
  ];
  animate(
    cv,
    (c, t) => {
      const w = Math.round(cv.clientWidth * 1.4),
        h = Math.round(cv.clientHeight * 1.4);
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      const scale = wide
        ? Math.min(w / (q.size * unit * 1.76), h / (q.size * unit + 200))
        : Math.min(w / 1250, h / 745);
      c.save();
      c.translate(w / 2, h / 2);
      c.scale(scale, scale);
      c.translate(
        wide ? 0 : -house[0] - 75,
        wide ? 50 - (unit * edge) / 2 : -house[1] - 93,
      );
      c.save();
      c.transform(0.86, 0.5, -0.86, 0.5, 0, 0);
      grass(c, c.getTransform());
      const a = ((edge - q.size) * unit) / 2;
      c.strokeStyle = "#fff1a0";
      c.lineWidth = 9;
      c.strokeRect(a, a, q.size * unit, q.size * unit);
      const decor = [];
      flourishes(
        c,
        t,
        [3, 7, 30].filter((n) => q.days >= n).length,
        a / unit,
        cells,
        pieces,
        decor,
      );
      for (const o of pieces) {
        garden(c, o, t);
        if (o.kind === "bed") {
          c.save();
          c.translate(...centerOf(o));
          c.scale(0.79, 0.99);
          drawBed(c, o.cell, q.plots[o.cell], now(), t, false, null, [0, 0]);
          c.restore();
        }
      }
      c.restore();
      const layers = [
        ...pieces,
        ...decor.map(([x, y, , , , , prop]) => ({ prop, at: [x, y] })),
      ];
      for (const o of layers.sort((a, b) => a.at[1] - b.at[1])) {
        if (o.prop) drawProp(c, { ...o.prop, x: o.at[0], y: o.at[1] }, t);
        else if (!["bed", "path", "mill"].includes(o.kind))
          estate.illustration(c, o, ...o.at, t, now());
      }
      c.translate(house[0] + 68, house[1] + 100);
      actor(c, q, t, 0, false);
      if (q.pet) {
        c.translate(-60, 17);
        companion(c, q.pet, t, false, 1);
      }
      c.restore();
      flock(c, t, w, h, true);
    },
    14,
  );
}
export function postcard(cv) {
  const world = document.querySelector("#world");
  cv.width = world.width;
  cv.height = world.height;
  const c = cv.getContext("2d");
  c.drawImage(world, 0, 0);
  const s = cv.width / 100;
  c.strokeStyle = "#fff2cd";
  c.lineWidth = s * 1.4;
  c.strokeRect(0, 0, cv.width, cv.height);
  const logo = document.querySelector(".brand img");
  if (logo.naturalWidth)
    c.drawImage(
      logo,
      2 * s,
      1.5 * s,
      18 * s,
      (18 * s * logo.naturalHeight) / logo.naturalWidth,
    );
}
export async function sendPhoto(share, toast) {
  const blob = await new Promise((resolve) =>
    document.querySelector("#postcard").toBlob(resolve),
  );
  if (!blob) return toast("Không tạo được ảnh");
  const file = new File([blob], "bo-pho-ve-que.png", { type: "image/png" });
  if (share && navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file], title: "Bỏ Phố Về Quê" });
    } catch (e) {
      if (e.name === "AbortError") return;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  if (share) toast("Đã tải ảnh để bạn chia sẻ");
}
