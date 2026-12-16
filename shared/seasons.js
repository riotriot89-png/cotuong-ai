import { fishStock } from "./orchard.js";
// All timers follow the server clock. Only the action being performed can
// incur a penalty. No scan of unattended crops or stock is needed.
export const cycle = 600000,
  duration = 90000,
  warning = 60000;
export const hazards = [
  {
    id: "storm",
    name: "Bão",
    action: "water",
    impact: "Tưới · chín chậm 20s",
    tool: "cover",
    protect: "Che luống",
    passive: "Nhà vườn",
  },
  {
    id: "flood",
    name: "Ngập lụt",
    action: "hoe",
    impact: "Cuốc đất · thêm 4 ⚡",
    tool: "sandbags",
    protect: "Đắp bao cát",
    passive: "Nhà lầu",
  },
  {
    id: "drought",
    name: "Hạn hán",
    action: "water",
    impact: "Tưới · thêm 5 ⚡",
    tool: "jar",
    protect: "Trữ nước",
    passive: "Giếng",
  },
  {
    id: "pests",
    name: "Sâu ăn lá",
    action: "harvest",
    impact: "Thu hoạch · giảm 1 kg/luống",
    tool: "ladybug",
    protect: "Thả bọ rùa",
  },
];
export const guardCost = 6,
  grace = 4;
export function season(t) {
  const turn = Math.floor(t / cycle),
    end = (turn + 1) * cycle,
    start = end - duration;
  return {
    turn,
    end,
    start,
    phase: t >= start ? "active" : t >= start - warning ? "warning" : "calm",
    event: hazards[turn % hazards.length],
  };
}
export function protection(p, s) {
  if ((p?.seasons ?? 0) < grace) return "Tân thủ";
  if (p.guarded === s.turn) return s.event.protect;
  const key = s.event.id;
  if (
    s.event.passive &&
    p.land?.pieces.some(
      (o) =>
        !o.stored &&
        (key === "drought"
          ? o.kind === "well"
          : o.kind === "cottage" && (key === "storm" || o.upgraded)),
    )
  )
    return s.event.passive;
  return "";
}
export function risk(p, t) {
  const s = season(t);
  return s.phase === "active" && !protection(p, s) ? s.event.id : "";
}
export const capacity = [48, 96, 160, 256, 384, 576];
export const fees = [22000, 48000, 100000, 190000, 320000];
export const villaPrice = 85000;
export function storage(p, offers = []) {
  const barn = p.land?.pieces.find((o) => o.kind === "warehouse" && !o.stored);
  const level = barn?.level || 0,
    limit = capacity[level];
  const held = offers.some((o) => o.owner === p.id) ? 6 : 0;
  const used = Object.values(p.items).reduce((a, b) => a + b, held);
  return { level, limit, held, used, free: Math.max(0, limit - used), barn };
}
export const fishTypes = Object.fromEntries(
  Object.entries(fishStock).map(([k, v]) => [k, [k, ...v.slice(1, 5)]]),
);
export function pondRecipe(o) {
  return o.kind === "pond" && o.species ? fishTypes[o.species] : null;
}
