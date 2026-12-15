// Left finials in a 40 x 48 viewbox. Mirror the same carving on the right.
const carvings = [
  "M30 29Q9 27 1 3Q15 13 27 11L35 22L15 14L29 23L6 18Q12 31 30 33L12 28Q19 39 32 35Z",
  "M33 6A18 18 0 1 0 34 42Q5 26 33 6ZM12 9L7 17L2 13L6 14Z",
  "M26 36Q2 35 12 13Q12 24 19 20Q13 12 29 1Q23 12 33 19Q37 31 26 36ZM14 37Q2 32 4 21Q-1 39 22 42Z",
  "M26 36Q1 34 2 17Q17 17 26 32Q11 22 19 5Q31 14 26 32Q27 17 39 12Q40 29 26 36ZM26 38Q11 45 5 33Z",
  "M25 1L31 17L26 34L19 16ZM16 13L21 32L5 24L2 9ZM5 31L21 34L13 42ZM27 37L24 47L20 37Z",
  "M25 37L7 23L1 4L15 15L14 8L26 20L31 2L36 23ZM8 30L29 38L26 43Z",
  "M31 4Q8 10 20 21Q11 13 4 21Q-2 33 15 33Q20 31 13 26Q17 34 8 28Q5 17 23 24Q7 10 31 4ZM32 31Q8 32 16 45Q17 36 34 38Z",
  "M30 24Q17 4 1 6Q3 23 18 25Q-1 28 10 40Q20 43 30 24ZM23 18Q20 6 32 1Q24 10 27 19Z",
  "M34 8L21 24L35 40L25 39L6 24L25 9ZM14 10L2 24L14 38L9 24ZM25 1L29 5L25 9L21 5Z",
  "M35 8Q9 0 6 19L1 15L5 28L17 36L13 45L32 33L18 29L13 20L23 11L15 23L27 17ZM12 14L3 1L21 10Z",
];
function honorArt(name, i, escapeName = esc) {
  const hue = [
    188, 265, 44, 24, 161, 208, 192, 343, 354, 14, 49, 219, 33, 281, 235, 266,
    153, 224, 199, 331, 300, 170, 4, 34, 181, 46, 202, 258, 217, 40,
  ][i];
  const k = i < 30 ? i : i - 30;
  const motif = (
    i < 30
      ? [
          6, 1, 0, 4, 6, 8, 4, 3, 1, 2, 5, 6, 8, 0, 7, 8, 9, 4, 0, 3, 1, 7, 2,
          9, 4, 2, 0, 8, 7, 5,
        ]
      : [
          2, 4, 1, 6, 3, 0, 4, 8, 7, 3, 2, 6, 1, 7, 3, 9, 0, 1, 8, 7, 5, 4, 6,
          9, 3,
        ]
  )[k];
  const h =
    hue ??
    [
      8, 190, 266, 157, 339, 40, 201, 236, 153, 352, 32, 180, 270, 26, 321, 4,
      192, 255, 162, 334, 43, 173, 226, 141, 300,
    ][k];
  const gem = [
    "M25 14L32 24L25 34L18 24Z",
    "M25 16A8 8 0 1 0 25.1 16Z",
    "M25 14L32 20L30 30L25 34L19 30L18 20Z",
  ][k % 3];
  const wing = `<svg class="finial" aria-hidden="true" viewBox="0 0 40 48" stroke-linejoin="round">
<path d="${carvings[motif]}" stroke="var(--foil)" stroke-width="1.5" fill="var(--deep)"/>
<path d="${carvings[motif]}" transform="translate(4 4) scale(.83)" fill="var(--tint)"/>
<path d="M38 10Q17 10 14 24Q20 38 38 38M35 7L25 13L18 11" stroke="var(--foil)" stroke-width="1.7" fill="none"/>
<path d="${gem}" stroke="#764421" stroke-width="5" fill="none"/><path d="${gem}" stroke="var(--foil)" stroke-width="2.7" fill="var(--deep)"/>
<path d="M25 17L30 24L25 31L20 24Z" fill="var(--tint)"/><path d="M25 17V25L20 24Z" fill="white"/>
<path class="gleam" d="M25 11L26 20L33 21L26 22L25 31L24 22L17 21L24 20Z" fill="white"/></svg>`;
  return `<span class="honor cut${(i + Math.floor(i / 6)) % 6}" style="--foil:${[1, 4, 8].includes(motif) ? "#dcfaff" : "#ffde93"};--tint:hsl(${h} 97% 65%);--deep:hsl(${h} 76% 24%);--pace:${3 + (k % 7) * 0.28}s">${wing}<strong>${escapeName(name)}</strong><i class="clasp" aria-hidden="true"></i>${wing}</span>`;
}
function honorGallery() {
  panelView(
    "Viền tên cá nhân",
    "<p>Hạ cả bốn loại quái trong một vùng để mở viền. Đeo trong Túi đồ → Viền tên.</p>" +
      btn("Viền đã có", "market(3,7)", true) +
      '<div class="fieldGrid">' +
      D.lands
        .map(
          (land, i) =>
            `<button onclick="visit(${i})">${titleArt(p.name, i + 26)}<b>${D.goods[176 + i][0]}</b><small>${p.bag?.[176 + i] ? "Đã sở hữu" : land + " · " + progressCount(i) + "/4"}</small></button>`,
        )
        .join("") +
      "</div>",
  );
}
function progressCount(i) {
  return (p.tracks?.[i] || 0).toString(2).split("1").length - 1;
}
function fieldBar() {
  return (
    '<div class="fieldBar"><span id="blood"></span><span id="stamina"></span>' +
    btn("Dược phòng", "alchemy()") +
    "</div>"
  );
}
function fieldTick() {
  if (!$("blood")) return;
  const { hp, energy } = D.vital(p, now()),
    pos = D.position(p, now());
  $("blood").textContent = "♥ " + hp + "%";
  $("stamina").textContent = "ϟ " + energy + "/100";
  if ($("arrival")) {
    if (!pos.left) {
      if ($("sector")) visit(pos.zone);
      else adventure();
      return;
    }
    $("arrival").textContent = D.lands[pos.to] + " · " + pos.left + "s";
    $("routeTime").value = pos.duration - pos.left;
  }
}
function transit(pos) {
  return pos.left
    ? `<div class="route"><b id="arrival"></b><progress id="routeTime" max="${pos.duration}"></progress></div>`
    : "";
}
function atlasTile(i) {
  return `style="--u:${(i % 5) * 25}%;--v:${Math.floor(i / 5) * 20}%"`;
}
function atlasView(remaining) {
  const pos = D.position(p, now());
  return (
    fieldBar() +
    transit(pos) +
    btn(
      "⌖ " + D.lands[pos.to ?? pos.zone],
      "visit(" + (pos.to ?? pos.zone) + ")",
      true,
    ) +
    " " +
    btn("Viền cá nhân", "honorGallery()") +
    row(
      "Thưởng +50% · " + Math.max(0, remaining) + "/6",
      btn(
        localStorage.daoLite === "1" ? "Đồ họa nhẹ" : "Đồ họa tự động",
        "toggleLite()",
      ),
    ) +
    '<div class="landGrid">' +
    D.lands
      .map(
        (name, i) =>
          `<button class="land" ${atlasTile(i)} onclick="visit(${i})"><b>${i + 1}. ${name}</b><small>${p.lv < D.gates[i] ? "◇ " + D.realms[D.gates[i]] : i === pos.zone ? "⌖ Hiện tại" : D.minerals[i % 3] + " · " + D.seconds(pos.zone, i) + "s"}</small></button>`,
      )
      .join("") +
    "</div>"
  );
}
function visit(i) {
  const pos = D.position(p, now()),
    here = !pos.left && pos.zone === i,
    key = D.keys[i],
    tier = D.foe(i, 0).tier;
  const route =
    p.lv < D.gates[i]
      ? "Mở tại " + D.realms[D.gates[i]]
      : here || pos.left
        ? ""
        : btn(
            "Di chuyển · " + D.seconds(pos.zone, i) + "s",
            "send('move'," + i + ")",
            true,
          );
  const cards = [0, 1, 2, 3]
    .map((k) => {
      const m = D.foe(i, k),
        loot = D.hunt(p, i, now(), k);
      return `<section><em>Gặp ${m.chance}%</em><i class="monster" style="background-position:${(m.art % 3) * 50}% ${[0, 47, 100][Math.floor(m.art / 3)]}%"></i><b>${p.tracks?.[i] & (1 << k) ? "✓ " : ""}${m.name}</b><small>${num(loot.xp)} tu vi · ${loot.gold} ♦<br>Hồng thảo ×${m.herbs[0]} · ${m.herbRate}%<br>Thanh diệp ×${m.herbs[1]} · ${m.herbRate}%<br>${D.minerals[i % 3]} ×${loot.amount} · ${m.mineralRate}%${tier < 0 ? "" : "<br>" + D.ores[tier] + " · " + m.oreRate + "%"}</small></section>`;
    })
    .join("");
  panelView(
    D.lands[i],
    `<div id="sector"><div class="land panorama" ${atlasTile(i)}>${D.realms[D.gates[i]]}</div>${fieldBar()}${transit(pos)}${here ? btn("Tìm quái · " + D.huntCost + " ϟ", "send('explore'," + i + ")", true) : route} ${btn("Bản đồ", "adventure()")}${row("Viền " + D.goods[176 + i][0] + " · " + progressCount(i) + "/4", titleArt(p.name, i + 26))}<small>Gặp ngẫu nhiên một quái. Khi thắng, từng vật phẩm có cơ hội rơi riêng.</small><div class="fieldGrid">${cards}</div>${p.completed?.[key] ? "Đã nhận thưởng vùng" : p.cleared?.[key] >= 3 ? btn("Nhận thưởng vùng", "send('commission'," + i + ")") : "Thắng 3 trận để nhận thưởng vùng"} · Cần ≥15% máu</div>`,
  );
}
function alchemy() {
  const h = p.herbs || [0, 0];
  panelView(
    "Dược phòng",
    '<div id="brewBox">' +
      fieldBar() +
      row("Hồng thảo × " + h[0], "Thanh diệp × " + h[1]) +
      "<p>Mỗi 30 giây hồi 3% máu và 2 thể lực. Bình chế tạo hồi 55, bình nhỏ hồi 20.</p>" +
      D.remedies
        .map(
          ([name, type, n], j) =>
            row(
              name +
                " × " +
                (p.bag?.[172 + j] || 0) +
                "<br>+" +
                n +
                (type ? " thể lực" : "% máu"),
              p.bag?.[172 + j]
                ? btn("Uống", "send('consume'," + (172 + j) + ")")
                : "",
            ) +
            (j >= 2
              ? btn(
                  "Luyện · " +
                    (type
                      ? "1 Hồng thảo + 4 Thanh diệp"
                      : "4 Hồng thảo + 1 Thanh diệp"),
                  "send('brew'," + type + ")",
                  true,
                )
              : ""),
        )
        .join("") +
      "<hr>" +
      btn("Về vùng săn", "visit(D.position(p,now()).zone)") +
      " " +
      btn("Cửa hàng", "market()") +
      "</div>",
  );
}
function setWorkshop(i) {
  panelView(
    "Đồ bộ · " + D.slots[i],
    btn("Trang bị", "equipment(" + i + ")") +
      '<p>Mỗi 3 món cùng bộ cộng 1,2% công và máu. Chế tạo xong tự mặc, đổi bộ vẫn giữ món cũ.</p><div class="fieldGrid">' +
      D.sets
        .map((s, j) => {
          const code = 6 * j + i,
            r = D.recipe(code),
            owned = p.patterns?.[code],
            on = p.sets?.[i] === j + 1;
          return `<section>${treasure(i)}<b>${s} · ${(p.sets || []).filter((x) => x === j + 1).length}/6</b>${["Công", "Máu", "Công", "Máu", "Thủ", "Bạo kích"][i]} +${+((1.8 + 0.6 * j) * (i === 4 ? 2 : i === 5 ? 0.5 : 1)).toFixed(2)}%<small>${D.realms[r.lv]} · ${D.grades[r.grade]} phẩm<br>${owned ? "Đã có" : D.ores[j] + " " + (p.ores?.[j] || 0) + "/" + r.ore + "<br>" + D.minerals[i % 3] + " " + (p.mats?.[i % 3] || 0) + "/" + r.base}</small>${btn(on ? "Tháo" : owned ? "Mặc" : "Chế tạo", "send('" + (owned ? "wearSet" : "smith") + "'," + code + ")", !on)}${btn("Tìm " + D.ores[j], "visit(" + D.gates.indexOf(r.lv) + ")")}</section>`;
        })
        .join("") +
      "</div>",
  );
}
