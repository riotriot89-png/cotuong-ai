function honorArt(name, i, escapeName = esc) {
  const hue = [
    188, 265, 44, 24, 161, 208, 192, 343, 354, 14, 49, 219, 33, 281, 235, 266,
    153, 224, 199, 331, 300, 170, 4, 34, 181, 46, 202, 258, 217, 40,
  ][i];
  return `<span class="honor cut${i % 5}" style="--tint:hsl(${hue} 98% 70%);--flare:hsl(${hue + 48 + (i % 7) * 9} 95% 82%);--motion:h${i % 6};--tempo:${2.1 + (i % 8) * 0.19}s" data-seal="${Array.from("✦☽☀◆◈✧❄✿☾✴✥✵♛✯✶∞♢ϟ✹❀✷❆✺♜❖☼✫✧❈♕")[i]}"><strong>${escapeName(name)}</strong><i aria-hidden="true"></i></span>`;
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
      return `<button ${here ? `onclick="send('explore',${i + 30 * k})"` : "disabled"}><i class="monster" style="background-position:${(m.art % 3) * 50}% ${[0, 47, 100][Math.floor(m.art / 3)]}%"></i><b>${p.tracks?.[i] & (1 << k) ? "✓ " : ""}${m.name}</b><small>${num(loot.xp)} tu vi · ${loot.gold} ♦<br>${m.herbs[0]} Hồng thảo · ${m.herbs[1]} Thanh diệp<br>${loot.amount} ${D.minerals[i % 3]}${tier < 0 ? "" : "<br>" + D.ores[tier] + " · " + [15, 25, 50, 100][k] + "%"}</small><em>${here ? "Săn · " : ""}${m.cost} ϟ</em></button>`;
    })
    .join("");
  panelView(
    D.lands[i],
    `<div id="sector"><div class="land panorama" ${atlasTile(i)}>${D.realms[D.gates[i]]}</div>${fieldBar()}${transit(pos)}${route} ${btn("Bản đồ", "adventure()")}${row("Viền " + D.goods[176 + i][0] + " · " + progressCount(i) + "/4", titleArt(p.name, i + 26))}<div class="fieldGrid">${cards}</div>${p.completed?.[key] ? "Đã nhận thưởng vùng" : p.cleared?.[key] >= 3 ? btn("Nhận thưởng vùng", "send('commission'," + i + ")") : "Thắng 3 trận để nhận thưởng vùng"} · Cần ≥15% máu</div>`,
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
