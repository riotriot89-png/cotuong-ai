import {
  crops,
  progressXP,
  threshold,
  growTime,
  orchardXP,
  orchardPrice,
} from "../shared/rice";
import { production } from "../shared/land";
import { img } from "./pictures";
import "./guide.css";
const fmt = (n) => n.toLocaleString("vi-VN");
export function levelBar(p) {
  const { xp, level, start, next } = progressXP(p);
  return `<div class="farmLevel"><b>Cấp ${level}</b><progress aria-label="Tiến độ lên cấp" value="${next ? xp - start : 1}" max="${next ? next - start : 1}"></progress><span>${fmt(xp)}${next ? " / " + fmt(next) : ""} EXP</span></div>`;
}
const sections = [
  [
    "Bắt đầu",
    [
      [
        "hoe",
        "Làm đất",
        "Chạm luống để đến gần, chạm lại để cuốc. Chọn giống rồi tưới nước.",
      ],
      [
        "harvest",
        "Thu hoạch",
        "Chạm cây chín để nhận nông sản và EXP. Dùng Làm ruộng để quét tối đa 12 luống.",
      ],
      [
        "basket",
        "Bán cho thương lái",
        "Mở Giá chợ để so giá. Đến Chợ quê, chọn thương lái, số lượng rồi xác nhận.",
      ],
      [
        "phone",
        "Nhận đơn",
        "Xem đơn của thương lái trên điện thoại. Đơn và giá chợ đổi mỗi 90 giây.",
      ],
    ],
  ],
  ["Cây trồng"],
  [
    "Chăm trại",
    [
      [
        "home",
        "Nghỉ và hồi sức",
        "Về nhà nghỉ hoặc đợi thể lực hồi dần. Xây giếng để tưới ít tốn sức.",
      ],
      [
        "feed",
        "Nuôi con vật",
        "Dùng bắp cho gà và vịt, cà rốt cho thỏ, bắp cải cho dê. Chạm chuồng khi hết giờ để thu.",
      ],
      [
        "fry",
        "Nuôi cá",
        "Chọn loài ở ao, xem thức ăn cần dùng rồi thả giống. Mỗi loài có thời gian nuôi riêng.",
      ],
      [
        "bag",
        "Dọn kho",
        "Bán bớt hàng hoặc nâng kho trước khi thu hoạch. Đầy kho thì sản phẩm vẫn chờ bạn.",
      ],
      [
        "build",
        "Sắp xếp trại",
        "Chọn Xây để đặt đồ. Chạm công trình để dời, xoay hoặc cất.",
      ],
      [
        "ladybug",
        "Xem thời tiết",
        "Chạm đồng hồ xem dự báo. Dùng 6 thể lực bảo vệ trại hoặc chờ hết đợt.",
      ],
    ],
  ],
  [
    "Mẹo chơi",
    [
      [
        "field",
        "Tăng cấp",
        "Mỗi cây cho EXP khác nhau khi thu. EXP tích lũy mở giống mới. Chọn Cây trồng để xem từng mốc.",
      ],
      [
        "purse",
        "Canh giá",
        "Xem lãi lỗ trước khi bán. Giá thấp thì giữ hàng chờ phiên sau. Thử đơn trên điện thoại để được giá tốt.",
      ],
      [
        "parcel",
        "Kiếm vốn",
        "Đến bến nhận việc giao hàng trong lúc đợi cây chín. Mở điện thoại để xem thu chi và thuê người.",
      ],
      [
        "closet",
        "Đổi trang phục",
        "Shop chỉ có món bạn chưa sở hữu. Mở Tủ đồ để phối đồ và chọn xe. Chạm tên để chỉnh hồ sơ.",
      ],
      [
        "map",
        "Khám phá",
        "Chạm bản đồ để chọn điểm đến. Dùng cần ảo hoặc WASD để đi bộ. Chạm cúp để thăm trại và giúp bạn bè.",
      ],
    ],
  ],
];
function almanac(p) {
  const { level } = progressXP(p);
  const rows = Object.entries(crops).map(([key, c]) => [
    key,
    c.name,
    c.level,
    c.ms / 1000,
    c.xp,
    c.price,
    c.yield,
  ]);
  for (const [key, name, kind] of [
    ["mango", "Xoài", "mango"],
    ["coconut", "Dừa", "palm"],
  ]) {
    const [, yieldCount, seconds] = production[kind];
    rows.push([key, name, 1, seconds, orchardXP[key], null, yieldCount]);
  }
  return `<p>Thời gian gốc · Giá tham khảo mỗi kg hoặc quả. Giá thực tế đổi theo phiên. Xoài và dừa trồng qua mục Xây.</p>
 <table><thead><tr><th>Cây</th><th>Cấp mở</th><th>Phút:giây</th><th>Thu</th><th>EXP</th><th>Xu</th></tr></thead><tbody>${rows
   .sort((a, b) => a[2] - b[2])
   .map(
     ([k, name, unlock, seconds, xp, price, qty]) =>
       `<tr class="${unlock > level ? "later" : ""}"><td>${img(k)}${name}</td><td>${unlock}${unlock > 1 ? `<small>${fmt(threshold(unlock))} EXP</small>` : ""}</td><td>${growTime(seconds)}</td><td>${qty} ${price ? "kg" : "quả"}</td><td>+${xp}</td><td>${fmt(price ?? orchardPrice[k])}</td></tr>`,
   )
   .join("")}</tbody></table>`;
}
export function guide(p, tab) {
  const cards = sections[tab][1];
  return `<div id="guidebook">${levelBar(p)}<div class="chapters">${sections.map(([name], i) => `<button data-chapter="${i}" aria-pressed="${i === tab}">${name}</button>`).join("")}</div>
 <div class="pages">${cards ? cards.map(([icon, title, body]) => `<article>${img(icon)}<div><strong>${title}</strong><p>${body}</p></div></article>`).join("") : almanac(p)}</div></div>`;
}
