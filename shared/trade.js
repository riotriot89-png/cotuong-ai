import { fishStock } from "./orchard.js";
import { crops, fruit } from "./rice.js";
// The same 90-second session applies to every account. Quantities are per farm.
export const period = 90000;
export const buyers = [
  {
    name: "Dì Sáu",
    title: "Vựa lúa",
    likes: ["paddy", "rice", "corn", "potato", "wheat", "bread", "soup"],
    face: "sau",
  },
  {
    name: "Chú Bảy",
    title: "Ghe chài",
    likes: [
      "fish",
      ...Object.keys(fishStock),
      "eggs",
      "milk",
      "compost",
      "goatmilk",
      "duckegg",
      "wool",
      "honey",
    ],
    face: "bay",
  },
  {
    name: "Chị Đào",
    title: "Sạp trái cây",
    likes: [
      "tomato",
      "mango",
      "coconut",
      "carrot",
      "cabbage",
      "pumpkin",
      "strawberry",
      "watermelon",
      "eggplant",
      "jam",
      ...Object.keys(fruit),
    ],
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
  ...Object.fromEntries(
    Object.entries(crops)
      .filter(
        ([k]) =>
          !["paddy", "corn", "tomato"].includes(k) && !Object.hasOwn(fruit, k),
      )
      .map(([k, c]) => [k, [c.name, "kg"]]),
  ),
  goatmilk: ["Sữa dê", "lít"],
  duckegg: ["Trứng vịt", "quả"],
  honey: ["Mật ong", "hũ"],
  wool: ["Len thỏ", "cuộn"],
  bread: ["Bánh mì", "ổ"],
  jam: ["Mứt dâu", "hũ"],
  soup: ["Súp rau củ", "bát"],
  ...Object.fromEntries(
    Object.entries(fishStock).map(([k, v]) => [k, [v[0], "con"]]),
  ),
};
// Append to preserve existing goods indices in the price cycle.
for (const [k, c] of Object.entries(fruit)) goods[k] = [c.name, "kg"];
export const items = Object.keys(goods);
export function shareOfCost(p, item, quantity) {
  const total = p.basis?.[item];
  return total == null ? null : Math.round((total * quantity) / p.items[item]);
}

export const dishes = {
  bread: { inputs: { wheat: 3 }, qty: 3, seconds: 30, energy: 16 },
  jam: { inputs: { strawberry: 2, honey: 1 }, qty: 2, seconds: 50, energy: 30 },
  soup: {
    inputs: { carrot: 1, potato: 1, cabbage: 1 },
    qty: 2,
    seconds: 35,
    energy: 22,
  },
};
