import {
  storage,
  capacity,
  fees,
  season,
  protection,
  guardCost,
  grace,
} from "../shared/seasons";
import { img } from "./pictures";
import { asset } from "./farm";
const money = (n) => n.toLocaleString("vi-VN") + " Xu";
export function storePanel(p, offers) {
  const { used, held, free, limit, barn, level } = storage(p, offers);
  const art = level >= 3 ? "granary" : "warehouse";
  const cmd = barn ? "upgrade-" + barn.id : "raise-warehouse";
  return `<div class="storefront">
    <img src="/${art}.webp" alt="">
    <div><strong>${level ? "Kho · " + level : "Kho tại nhà"}</strong>
    <span>${used} / ${limit}</span>
    <progress value="${used}" max="${limit}" class="${free < 10 ? "low" : ""}"></progress>
    <small>${used > limit ? "Vượt " + (used - limit) + " chỗ" : free ? "Còn " + free + " chỗ" : "Kho đầy"}${held ? " · Ký gửi " + held : ""}</small></div>
   </div>${fees[level] ? `<button data-plan="${cmd}">${barn ? "Mở rộng" : "Xây kho"} → ${capacity[level + 1]} · ${money(fees[level])}</button>` : ""}`;
}
const countdown = (s, t) => {
  const n = Math.max(
    0,
    Math.ceil(((s.phase === "active" ? s.end : s.start) - t) / 1000),
  );
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
};
export function weatherPanel(p, t, pending) {
  const s = season(t),
    e = s.event,
    safe = protection(p, s);
  const text = s.phase === "active" ? "Còn lại" : "Bắt đầu sau";
  const title = s.phase === "active" ? e.name : "Dự báo · " + e.name;
  const shelter =
    safe === "Tân thủ"
      ? "Miễn " + (grace - (p.seasons || 0)) + " luống đầu"
      : safe;
  return [
    title,
    `<div class="skycard" data-phase="${s.turn}-${s.phase}">
   ${img(e.id)}<div><strong>${text} <time id="eventTime">${countdown(s, t)}</time></strong>
   <span>${e.impact}</span><small>${safe ? "✓ " + shelter : e.passive ? "Tự bảo vệ · " + e.passive : "Chờ hết đợt hoặc thả bọ rùa"}</small></div></div>
   ${!safe && s.phase !== "calm" ? `<button data-act="guard:${s.turn}" class="defend">${img(e.tool)}${e.protect} · ${guardCost} ⚡</button>` : ""}
   ${pending ? `<button data-accept="yes">${safe ? "Tiếp tục" : "Vẫn làm"} · ${pending.extra.cells?.length || 1} luống</button>` : ""}
   <p class="skynote">${s.phase === "calm" ? "Báo trước 60 giây · Kéo dài 90 giây." : "Chỉ ảnh hưởng khi thao tác. Hàng trong kho an toàn."}</p>`,
  ];
}
export function clockFace(p, t, normal, go, screen, open) {
  const s = season(t),
    el = document.getElementById("time");
  const alarm = s.phase !== "calm";
  el.dataset.weather = alarm ? s.phase : "calm";
  el.title = "Dự báo · " + s.event.name;
  el.innerHTML = alarm
    ? img(s.event.id) + countdown(s, t)
    : normal + img(s.event.id);
  const e = document.getElementById("eventTime");
  if (open && screen === "sky" && e) {
    if (e.closest(".skycard").dataset.phase !== s.turn + "-" + s.phase)
      go("sky", true);
    else e.textContent = countdown(s, t);
  }
}
// Ground effects stay within the open land and underneath the sprites.
export function groundWeather(c, clock, t, low, high, unit) {
  const s = season(clock);
  if (s.phase !== "active") return;
  const id = s.event.id;
  if (id !== "flood" && id !== "drought") return;
  const start = low * unit,
    size = (high - low) * unit;
  c.save();
  c.translate(start, start);
  c.fillStyle = id === "flood" ? "#238bb959" : "#e59a263e";
  c.fillRect(0, 0, size, size);
  c.beginPath();
  c.rect(0, 0, size, size);
  c.clip();
  c.lineWidth = 2.6;
  c.lineCap = "round";
  c.strokeStyle = id === "flood" ? "#c0fffc99" : "#7145217a";
  c.beginPath();
  for (let i = 0; i < Math.min(840, (high - low) ** 2 * 0.68); i++) {
    const x = (i * 613) % size,
      y = (i * 967) % size;
    if (id === "flood") {
      const wave = 8 * Math.sin(t / 533 + i);
      c.moveTo(x + wave, y);
      c.quadraticCurveTo(x + 14 + wave, y + 6, x + 28 + wave, y);
    } else {
      c.moveTo(x - 10, y - 12);
      c.lineTo(x + 4, y);
      c.lineTo(x - 4, y + 9);
      c.lineTo(x + 9, y + 15);
      c.moveTo(x + 4, y);
      c.lineTo(x + 14, y - 6);
    }
  }
  c.stroke();
  c.restore();
}
export function pest(c, x, y, t, index, protectedField) {
  const bug = asset(protectedField ? "hud/ladybug" : "hud/pests");
  if (!bug.naturalWidth) return;
  c.save();
  c.translate(
    x + Math.sin(t / 780 + index) * 32,
    y - 15 + Math.cos(t / 400 + index) * 6,
  );
  c.rotate(Math.sin(t / 137 + index) * 0.14);
  c.drawImage(bug, -16, -15, 33, 30);
  c.restore();
}
export function storm(c, t, left, top, w, h, scale) {
  c.save();
  c.translate(left, top);
  c.fillStyle = "#17355947";
  c.fillRect(0, 0, w, h);
  c.strokeStyle = "#dbf6ff9c";
  c.lineWidth = 1 / scale;
  c.beginPath();
  for (let i = 0; i < 260; i++) {
    const x = (i * 179 + t * 0.35) % w,
      y = (i * 337 + t * 0.76) % h;
    c.moveTo(x, y);
    c.lineTo(x + 7 / scale, y + 16 / scale);
  }
  c.stroke();
  c.strokeStyle = "#fffbe3ad";
  c.lineWidth = 1.7 / scale;
  c.beginPath();
  for (let j = 0; j < 12; j++) {
    const a = ((j * 379 + t * 0.96) % (w + 160)) - 160,
      b = (j * 739) % h;
    c.moveTo(a, b);
    c.quadraticCurveTo(a + 80, b - 28, a + 130, b + 5);
  }
  c.stroke();
  c.restore();
}
