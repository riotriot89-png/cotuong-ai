// The same 90-second session applies to every account. Quantities are per farm.
export const period = 90000;
export const buyers = [
  {
    name: "Dì Sáu",
    title: "Vựa lúa",
    likes: ["paddy", "rice", "corn"],
    face: "sau",
  },
  {
    name: "Chú Bảy",
    title: "Ghe chài",
    likes: ["fish", "eggs", "milk", "compost"],
    face: "bay",
  },
  {
    name: "Chị Đào",
    title: "Sạp trái cây",
    likes: ["tomato", "mango", "coconut"],
    face: "dao",
  },
];
export const goods = {
  paddy: ["Lúa", "kg"],
  rice: ["Gạo", "kg"],
  corn: ["Bắp", "kg"],
  tomato: ["Cà chua", "kg"],
  milk: ["Sữa", "lít"],
  eggs: ["Trứng", "quả"],
  fish: ["Cá", "con"],
  mango: ["Xoài", "quả"],
  coconut: ["Dừa", "quả"],
  compost: ["Phân hữu cơ", "bao"],
};
export const items = Object.keys(goods);
export function shareOfCost(p, item, quantity) {
  const total = p.basis?.[item];
  return total == null ? null : Math.round((total * quantity) / p.items[item]);
}
