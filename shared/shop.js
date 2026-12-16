export const goals = {
  sale: "Bán bằng Xu",
  free: "Tặng miễn phí",
  seasons: "Luống đã thu",
  casts: "Lượt kéo lưới",
  helps: "Lượt giúp trại",
  sales: "Doanh thu Xu",
  hidden: "Chưa mở",
};
export const groups = {
  ride: "Xe",
  outfit: "Áo",
  pants: "Quần",
  hair: "Tóc",
  glasses: "Kính",
  hat: "Nón",
  shoes: "Giày dép",
  frame: "Khung",
  plate: "Viền tên",
};
export function owns(p, type, id) {
  return (
    !id ||
    (type === "frame" && id < 4) ||
    p[type] === id ||
    p.owned?.includes(type + "-" + id)
  );
}
export function progress(p, mode) {
  return mode === "seasons" ? (p.seasons ?? p.harvests ?? 0) : (p[mode] ?? 0);
}
export const wear = {
  outfit: [
    "Bà ba",
    "Áo dài son",
    "Thủy thủ",
    "Gấm lam",
    "Mai vàng",
    "Tứ thân",
    "Tạp dề",
    "Thổ cẩm",
    "Áo mưa",
  ],
  pants: [
    "Quần nâu",
    "Jeans",
    "Lửng kaki",
    "Váy xếp ly",
    "Thụng tím",
    "Đùi biển",
    "Váy sen",
    "Quần tây",
    "Váy caro",
  ],
  hair: [
    "Tóc tự nhiên",
    "Búi cao",
    "Bím đôi",
    "Bob ngắn",
    "Đuôi ngựa",
    "Tóc mây",
    "Bạc trăng",
    "Đỏ rượu",
    "Xanh khói",
  ],
  glasses: [
    "Không kính",
    "Tròn đồng",
    "Kính râm",
    "Hồng đào",
    "Gọng vuông",
    "Mắt mèo",
    "Màu trà",
    "Băng lam",
    "Gọng vàng",
  ],
  hat: [
    "Đầu trần",
    "Nón lá",
    "Mũ lưỡi trai",
    "Bé rê",
    "Mũ rơm",
    "Vương miện",
    "Tai thỏ",
    "Đầu bếp",
    "Mũ mưa",
  ],
  shoes: [
    "Dép da",
    "Giày trắng",
    "Ủng đỏ",
    "Sandal",
    "Giày lười",
    "Ủng mưa",
    "Sneaker",
    "Guốc hồng",
    "Bốt da",
  ],
};
