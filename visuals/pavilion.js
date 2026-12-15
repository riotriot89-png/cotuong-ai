function updateHuntButton() {
  if (typeof fieldTick === "function") fieldTick();
  const seconds = Math.ceil(((p.lastHunt || 0) + 8000 - now()) / 1000);
  const state = D.vital(p, now());
  for (const el of $("bodyView").querySelectorAll(
    `button[onclick^="send('explore"]`,
  )) {
    const id = Number(el.getAttribute("onclick").split(",")[1].split(")")[0]);
    el.disabled =
      seconds > 0 ||
      state.hp < 15 ||
      state.energy < D.foe(id % 30, Math.floor(id / 30)).cost;
    el.dataset.wait = seconds > 0 ? seconds + "s" : "";
  }
}
const wild = imageFor("visuals/wild");
function drawWild(i, x, y, d) {
  ctx.drawImage(
    wild,
    418 * (i % 3) + 6,
    [0, 403, 802][Math.floor(i / 3)],
    406,
    [388, 382, 440][Math.floor(i / 3)],
    x - d / 2,
    y - d,
    d,
    d,
  );
}
const treasure = (i) =>
  '<i aria-hidden="true" class="treasure t' + i + '"></i>';
function supplies() {
  return (
    '<div class="supplies">' +
    D.minerals
      .map(
        (m, i) =>
          '<button onclick="visit(' +
          i +
          ')">' +
          treasure(6 + i) +
          "<span>" +
          m +
          "<b>" +
          num(p.mats?.[i] || 0) +
          "</b></span></button>",
      )
      .join("") +
    "</div>"
  );
}
let selectedSlot = 0;
function equipment(i = selectedSlot, flash = false) {
  selectedSlot = i;
  travelPage = 2;
  const grade = p.relic?.[i] || 0,
    { current, limit, gold, ore } = D.upgrade(p, i),
    mat = i % 3,
    qty = p.mats?.[mat] || 0;
  const slots = D.slots.map((s, j) => {
    const n = p.relic?.[j] || 0;
    return `<button class="relic grade${n} ${j === i ? "chosen" : ""}" onclick="equipment(${j})">${treasure(j)}<span>${s}</span><em>${n ? "+" + (p.enhance?.[j] || 0) : "＋"}</em></button>`;
  });
  const stat = ["atk", "hp", "atk", "hp", "def", "crit"][i],
    stats = D.info(p),
    format = (x) => (stat === "crit" ? +(x * 100).toFixed(2) + "%" : num(x));
  function upgrade(a, label, cost, price = 0) {
    const key = a === "enhance" ? "enhance" : "relic",
      arr = [...(p[key] || [])];
    arr[i] = (arr[i] || 0) + 1;
    const next = D.info({ ...p, [key]: arr }),
      tier = a === "forge" ? D.rareNeed(grade) : -1,
      enough =
        (tier < 0 ||
          (p.lv >= D.stages[tier] && (p.ores?.[tier] || 0) >= tier + 1)) &&
        qty >= cost &&
        p.g >= price;
    return `<button class="build ${enough ? "gold" : ""}" onclick="send('${a}',${i})" ${enough ? "" : "disabled"}><b>${label}</b><span>${format(stats[stat])} → ${format(next[stat])}</span><small>${cost} ${D.minerals[mat]}${tier < 0 ? "" : " · " + (tier + 1) + " " + D.ores[tier]}${price ? " · " + num(price) + " ♦" : ""}</small></button>`;
  }
  panelView(
    "Trang bị",
    `<div class="atelier"><div class="ledger"><b>Lực chiến ${num(stats.power)}</b><b>${num(p.g)} ♦</b></div>
 <div class="mannequin ${flash ? "shine" : ""}"><div>${slots.slice(0, 3).join("")}</div><canvas id="model" width="360" height="510"></canvas><div>${slots.slice(3).join("")}</div></div>
 ${supplies()}<div class="workbench"><div class="ledger"><b>${D.slots[i]} ${grade ? "+" + current : ""}</b><span>${D.grades[grade]}${grade ? " phẩm" : ""}</span></div>
 <p>${["Công", "Máu", "Công", "Máu", "Thủ", "Bạo kích"][i]} · ${format(stats[stat])} ${grade ? " · Giới hạn +" + limit : " · Tự trang bị khi tạo"}</p>
 ${btn((p.sets?.[i] ? D.sets[p.sets[i] - 1] + " · " : "") + "Đồ bộ cực phẩm", "setWorkshop(" + i + ")")}<div class="builds">${grade < 8 ? upgrade("forge", grade ? "Nâng phẩm" : "Chế tạo", 4 * (grade + 1)) : ""}${grade && current < limit ? upgrade("enhance", "Cường hóa", ore, gold) : grade ? "<small>" + (current === 12 ? "Đã tối đa" : "Nâng phẩm để mở thêm cấp") + "</small>" : ""}</div>
 <div class="subtools">${btn("Tìm " + D.minerals[mat], "visit(" + mat + ")")}${grade >= 2 ? btn(p.socket?.[i] ? "Đổi ngọc" : "Khảm ngọc", "socketView(" + i + ")") : ""}${!p.sets?.[i] && grade && current <= 2 * (grade - 1) ? btn("Rã", "salvage(" + i + ")") : ""}</div></div>
 <div class="subtools">${btn("Túi đồ", "market(3)")}${btn("Đấu trường", "arena()")}${p.ward ? "Đã lập hộ trận" : p.lv < 11 ? btn("Hộ trận · 8 Tinh thiết", "send('ward',0)") : ""}</div></div>`,
  );
  const canvas = $("model"),
    draw = () =>
      actor(p.skin, 180, 493, 478, false, 1, canvas.getContext("2d"));
  if (stance.naturalWidth) draw();
  else stance.addEventListener("load", draw, { once: true });
}
let keyword = "",
  listing = "";
function market(tab = 0, filter = 0, restore = false) {
  if (tab !== 3) tab = 0;
  const bag = tab === 3;
  if (!restore) {
    keyword = "";
    listing = "";
  }
  shelf = tab;
  bagFilter = filter;
  const categories = [
    "Vật phẩm",
    "Vòng sáng",
    "Khung",
    "Thú cưỡi",
    "Linh thú",
    "Nhân vật",
    "Viền tên",
  ];
  const names = bag ? ["Tất cả", ...categories] : [];
  const groupMap = [0, 1, 2, 4, 5, 6, 7];
  const tabs = names
    .map((n, j) =>
      btn(
        n,
        bag ? "market(3," + j + ")" : "market(" + groupMap[j] + ")",
        bag ? j === filter : groupMap[j] === tab,
      ),
    )
    .join("");
  const count = D.goods.filter((_, i) => p.bag?.[i]).length;
  panelView(
    bag ? "Túi đồ" : "Cửa hàng",
    `<div class="bazaar ${bag ? "locker" : "store"}">
 <div class="subtools">${btn("Luyện bình", "alchemy()")}${btn("Viền tên cá nhân", "honorGallery()")}</div><div class="banner">${treasure(bag ? 10 : 9)}<div><small>${bag ? "VẬT PHẨM ĐÃ CÓ" : "LINH THẠCH"}</small><b>${bag ? count + " loại" : num(p.g) + " ♦"}</b></div>${bag ? btn("Trang bị", "equipment()") : btn("Săn quái", "adventure()")}</div>
 ${bag ? supplies() : ""}
 <div class="categories">${tabs}</div>
 <div class="catalogue"><input type="search" aria-label="Tìm vật phẩm" id="findWare" placeholder="Tìm theo tên…" oninput="keyword=this.value;stock()"><select id="sortWare" aria-label="Lọc và sắp xếp" onchange="listing=this.value;stock()"><option value="">Mặc định</option>${bag ? '<option value="active">Đang dùng</option><option value="qty">Số lượng</option>' : '<option value="low">Giá tăng</option><option value="high">Giá giảm</option><option value="afford">Đủ tiền</option><option value="new">Chưa có</option>'}</select></div>
 <div id="wares"></div></div>`,
  );
  $("findWare").value = keyword;
  $("sortWare").value = listing;
  stock();
  const selected = document.querySelector(".categories .gold");
  if (selected) selected.parentNode.scrollLeft = selected.offsetLeft - 35;
}
function stock() {
  const bag = shelf === 3,
    fold = (x) =>
      x
        .normalize("NFD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replaceAll("đ", "d"),
    query = fold(keyword.trim());
  const goods = [];
  D.goods.forEach(([name, desc, base, icon, kind, code, lv], i) => {
    if (!bag && !D.basic.includes(i)) return;
    const g =
      { frame: 2, aura: 1, mount: 4, pet: 5, skin: 6, title: 7 }[kind] || 0;
    const price = (online ? offers[i] : null) ?? base,
      count = p.bag?.[i] || 0,
      active = g && (kind === "aura" ? worn(p) : p[kind]) === code;
    if (
      bag
        ? !count || (bagFilter && bagFilter !== [1, 2, 3, 0, 4, 5, 6, 7][g])
        : !price || g !== shelf
    )
      return;
    if (query && !fold(name).includes(query)) return;
    if (
      (listing === "active" && !active) ||
      (listing === "new" && count) ||
      (listing === "afford" && (price > p.g || p.lv < lv || (g && count)))
    )
      return;
    goods.push({ name, i, price, count, active, g, lv });
  });
  goods.sort((a, b) =>
    listing === "high"
      ? b.price - a.price
      : listing === "low"
        ? a.price - b.price
        : listing === "qty"
          ? b.count - a.count
          : bag
            ? Number(!!b.active) - Number(!!a.active)
            : 0,
  );
  $("wares").innerHTML = goods.length
    ? goods
        .map(({ name, i, price, count, active, g, lv }) => {
          const tag = bag
            ? active
              ? "Đang dùng"
              : g
                ? "Trang bị"
                : "× " + count
            : g && count
              ? "Đã có"
              : num(price) + " ♦";
          return `<button class="ware kind${g} ${active ? "worn" : ""}" onclick="purchase(${i})"><div class="displayItem">${product(i)}</div><strong>${name}</strong><b>${tag}</b>${!bag && lv > p.lv ? "<small>" + D.realms[lv] + "</small>" : ""}</button>`;
        })
        .join("")
    : '<div class="vacant">' +
      treasure(10) +
      "<p>" +
      (bag && !query && !listing
        ? "Túi chưa có món nào trong mục này."
        : "Không tìm thấy vật phẩm.") +
      "</p>" +
      btn("Đi săn", "adventure()") +
      "</div>";
  document
    .querySelectorAll("#wares .beast")
    .forEach((n) => beastPreview(n, n.dataset.kind, +n.dataset.id, false));
  syncRims();
}
