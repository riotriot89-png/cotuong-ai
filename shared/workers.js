import { fruit } from "./rice.js";
export const contract = 15 * 60 * 1000;
export const roles = {
  grain: "Gặt lúa",
  pond: "Ao cá",
  water: "Tưới ruộng",
  pen: "Chăn nuôi",
  orchard: "Vườn cây",
  roots: "Củ quả",
  kitchen: "Nấu ăn",
  dock: "Bến đò",
};
export const workers = [
  ["Hạnh", "grain", 35, "pond", 8500],
  ["Bác Tư", "pond", 35, "grain", 10500],
  ["Thủy", "water", 22, "kitchen", 11000],
  ["Phúc", "pen", 30, "orchard", 9000],
  ["Dì Mơ", "orchard", 35, "pen", 7500],
  ["Sơn", "roots", 32, "dock", 7800],
  ["Ngọc", "kitchen", 40, "water", 7200],
  ["Khoa", "dock", 30, "roots", 6800],
];
export const present = (p, t) => (p?.crew || []).filter((o) => o.until > t);
export function slots(p) {
  const house = p.land?.pieces.find((o) => o.kind === "cottage" && !o.stored);
  return !house ? 1 : house.upgraded ? 3 : 2;
}
export const cropJobs = (k) => [
  "water",
  ...(Object.hasOwn(fruit, k)
    ? ["orchard"]
    : ["wheat", "paddy"].includes(k)
      ? ["grain"]
      : [
            "carrot",
            "pumpkin",
            "potato",
            "watermelon",
            "eggplant",
            "tomato",
            "cabbage",
            "strawberry",
          ].includes(k)
        ? ["roots"]
        : []),
];
export const jobAt = (k) =>
  k === "pond" ? "pond" : k === "palm" || k === "mango" ? "orchard" : "pen";
export function timing(p, t, ms, ...jobs) {
  let pct = 100;
  for (const { id } of present(p, t)) {
    const [, skill, bonus, weak] = workers[id];
    if (jobs.includes(skill)) pct -= bonus;
    if (jobs.includes(weak)) pct += 10;
  }
  return Math.max(1000, Math.round((ms * Math.max(50, pct)) / 100000) * 1000);
}
