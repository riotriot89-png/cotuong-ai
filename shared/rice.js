export const duration = 45000;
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
        Math.min(1, 1 - (cell.ready - time) / crops[cell.crop ?? "paddy"].ms),
      )
    : 0;
}
export function status(cell, time) {
  if (cell.stage < 3)
    return ["Đất trống", "Đất đã cuốc", "Đã gieo"][cell.stage];
  const f = growth(cell, time);
  if (cell.crop && cell.crop !== "paddy")
    return (
      crops[cell.crop].name +
      (f === 1 ? " chín" : " · " + Math.ceil((cell.ready - time) / 1000) + "s")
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
        Math.ceil((cell.ready - time) / 1000) +
        "s";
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
export const crops = {
  paddy: { name: "Lúa", cost: 9000, ms: duration, yield: 6 },
  corn: { name: "Bắp", cost: 7000, ms: 35000, yield: 5 },
  tomato: { name: "Cà chua", cost: 11000, ms: 55000, yield: 8 },
};
