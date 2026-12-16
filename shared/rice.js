export const duration = 90000;
export function plots(p = {}) {
  return (
    p.plots ??
    Array.from({ length: 6 }, (_, i) => ({
      stage: i ? 0 : p.plot || 0,
      ready: i ? 0 : p.ready || 0,
    }))
  );
}
export const tasks = ["hoe", "sow", "water", "harvest"];
export function growth(cell, time) {
  return cell.stage === 3
    ? Math.max(
        0,
        Math.min(
          1,
          1 -
            (cell.ready - time) /
              (cell.duration ?? crops[cell.crop ?? "paddy"].ms),
        ),
      )
    : 0;
}
export function growTime(seconds) {
  const n = Math.max(0, Math.ceil(seconds));
  return Math.floor(n / 60) + ":" + String(n % 60).padStart(2, "0");
}
export function status(cell, time) {
  if (cell.stage < 3)
    return ["Đất trống", "Đất đã cuốc", "Đã gieo"][cell.stage];
  const f = growth(cell, time);
  if (cell.crop && cell.crop !== "paddy")
    return (
      crops[cell.crop].name +
      (f === 1 ? " chín" : " · " + growTime((cell.ready - time) / 1000))
    );
  return f === 1
    ? "Lúa chín"
    : (f < 0.2
        ? "Nảy mầm"
        : f < 0.5
          ? "Đẻ nhánh"
          : f < 0.78
            ? "Trổ bông"
            : "Chắc hạt") +
        " · " +
        growTime((cell.ready - time) / 1000);
}
export function priority(p, t) {
  const cells = plots(p);
  return [
    cells.findIndex((c) => c.stage === 3 && c.ready <= t),
    cells.findIndex((c) => c.stage === 2),
    cells.findIndex((c) => c.stage === 1),
    cells.findIndex((c) => c.stage === 3),
    0,
  ].find((i) => i >= 0);
}

// name, seed cost, seconds, full yield, EXP, reference price/kg, unlock level
function crop(name, cost, seconds, qty, xp, price, level = 1) {
  return { name, cost, ms: seconds * 1000, yield: qty, xp, price, level };
}
export const fruit = {
  guava: crop("Ổi", 19000, 240, 6, 44, 8200, 2),
  orange: crop("Cam", 20500, 300, 6, 55, 9800, 3),
  apple: crop("Táo", 24000, 360, 6, 67, 11700, 4),
  pear: crop("Lê", 28500, 420, 6, 80, 13900, 5),
  papaya: crop("Đu đủ", 33000, 480, 6, 93, 16000, 6),
  pineapple: crop("Dứa", 39000, 540, 6, 108, 18500, 7),
  grape: crop("Nho tím", 45000, 600, 6, 122, 21000, 8),
  dragonfruit: crop("Thanh long", 53000, 720, 6, 148, 25500, 9),
  lychee: crop("Vải thiều", 61000, 840, 6, 176, 29800, 10),
  passionfruit: crop("Chanh dây", 71000, 960, 6, 205, 34500, 11),
  rambutan: crop("Chôm chôm", 83000, 1080, 6, 234, 39700, 12),
  avocado: crop("Bơ sáp", 95000, 1200, 6, 265, 45000, 13),
  cherry: crop("Anh đào", 108000, 1380, 6, 308, 51800, 14),
  mangosteen: crop("Măng cụt", 124000, 1560, 6, 354, 59500, 15),
  jackfruit: crop("Mít", 143000, 1800, 6, 412, 69200, 16),
  durian: crop("Sầu riêng", 168000, 2100, 6, 486, 81500, 17),
};
export const crops = {
  paddy: crop("Lúa", 9000, duration / 1000, 6, 15, 4800),
  corn: crop("Bắp", 7000, 70, 5, 11, 4000),
  tomato: crop("Cà chua", 11000, 110, 8, 18, 4200),
  carrot: crop("Cà rốt", 5500, 60, 5, 9, 2900),
  cabbage: crop("Bắp cải", 8000, 96, 6, 16, 3450),
  pumpkin: crop("Bí đỏ", 14000, 184, 8, 31, 4750),
  strawberry: crop("Dâu tây", 17500, 210, 6, 36, 7650),
  potato: crop("Khoai tây", 8500, 100, 7, 17, 3100),
  watermelon: crop("Dưa hấu", 18000, 240, 10, 42, 4950),
  eggplant: crop("Cà tím", 10000, 130, 6, 22, 4250),
  wheat: crop("Lúa mì", 7500, 84, 6, 14, 3150),
  ...fruit,
};
export const orchardPrice = { mango: 3800, coconut: 3600 };
export const orchardXP = { mango: 24, coconut: 30 };
export const threshold = (level) => 300 * (level - 1) ** 2;
export const maxLevel = Math.max(...Object.values(crops).map((c) => c.level));
export function progressXP(p) {
  const xp = p.xp ?? 0;
  const level = Math.min(maxLevel, 1 + Math.floor(Math.sqrt(xp / 300)));
  return {
    xp,
    level,
    start: threshold(level),
    next: level < maxLevel ? threshold(level + 1) : null,
  };
}
export function awardXP(p, amount) {
  const old = progressXP(p);
  p.xp = old.xp + amount;
  const { level } = progressXP(p);
  return (
    " · +" +
    amount +
    " EXP" +
    (level > old.level ? " · Lên cấp " + level + "!" : "")
  );
}
