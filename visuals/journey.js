let travelPage = 0;
const scenery = imageFor("visuals/lands");
function adventure(page = 0) {
  travelPage = page;
  const players = online ? all : [p],
    boss = D.raid(players, now()),
    day = D.daily(p, now()).day;
  const remaining = 6 - (p.travel?.day === day ? p.travel.runs : 0);
  const tabs = ["Bản đồ", "Đại boss", "Luyện khí", "Công pháp", "Tông môn"];
  const tabbar =
    '<div class="travelTabs">' +
    tabs
      .map((label, i) => btn(label, "adventure(" + i + ")", page === i))
      .join("") +
    "</div>";
  const action = (label, a, i, primary = false) =>
    btn(label, "send('" + a + "'," + i + ")", primary);
  const line = (a, b) =>
    '<div class="travelLine"><div>' + a + "</div>" + b + "</div>";
  const inventory =
    '<div class="ore">' +
    D.minerals
      .map(
        (name, i) =>
          "<span>" + name + " <b>" + (p.mats?.[i] || 0) + "</b></span>",
      )
      .join("") +
    "</div>";
  const refresh = online ? btn("Làm mới", "refreshJourney()") : "";
  let html = "";
  if (!page) {
    html =
      inventory +
      row(
        "Đồ họa",
        btn(localStorage.daoLite === "1" ? "Nhẹ" : "Tự động", "toggleLite()"),
      ) +
      row("Lượt hôm nay", remaining + " / 6") +
      '<div class="landGrid">' +
      D.lands
        .map((name, i) => {
          const open = p.lv >= D.gates[i];
          return `<button class="land" style="--u:${(i % 3) * 50}%;--v:${Math.floor(i / 3) * 50}%" ${open ? 'onclick="visit(' + i + ')"' : "disabled"}><b>${name}</b><small>${open ? D.minerals[i % 3] + " · +" + (3 + i) : D.realms[D.gates[i]]}</small></button>`;
        })
        .join("") +
      "</div>";
  } else if (page === 1) {
    const run = p.raid?.key === boss.key ? p.raid : { hits: 0, dmg: 0 };
    html =
      '<div class="fiend"><b>Huyết Ma Vương</b><meter min="0" max="3000" value="' +
      boss.hp +
      '"></meter>' +
      boss.hp +
      " / 3.000</div><p>Đợt mới lúc 0h, 8h và 16h giờ Việt Nam. Boss chuyển dạng khi còn nửa máu. Giao đấu với phân thân để gây sát thương lên bản thể. Nhận quà trước khi đổi đợt.</p>";
    if (!online)
      html += btn("Đăng nhập để cùng săn boss", "accountView()", true);
    else
      html +=
        row("Đã gây " + run.dmg + " sát thương", 3 - run.hits + " lượt") +
        (boss.hp
          ? run.hits < 3
            ? action("Tham chiến", "raid", boss.key, true)
            : "Đã hết lượt"
          : run.dmg && !run.taken
            ? action("Nhận quà", "raidGift", boss.key, true)
            : "Boss đã bị hạ") +
        " " +
        refresh +
        boss.ranks
          .slice(0, 10)
          .map((o, i) => row(i + 1 + ". " + esc(o.name), num(o.dmg)))
          .join("");
  } else if (page === 2) {
    html =
      inventory +
      "<p>Chế tạo để tự trang bị. Mỗi lần nâng tăng một phẩm, tối đa Hỗn Độn.</p>" +
      D.slots
        .map((name, i) => {
          const n = p.relic?.[i] || 0;
          return line(
            "<b>" +
              name +
              "</b> · " +
              D.grades[n] +
              "<small>" +
              ["Công", "Máu", "Công", "Máu", "Thủ", "Bạo kích"][i] +
              " +" +
              (n * [15, 15, 15, 15, 40, 5][i]) / 10 +
              "%</small>",
            (n < 8
              ? action(
                  (n ? "Nâng" : "Tạo") +
                    " · " +
                    4 * (n + 1) +
                    " " +
                    D.minerals[i % 3],
                  "forge",
                  i,
                )
              : "") +
              (n >= 2 ? btn("Khảm", "socketView(" + i + ")") : "") +
              (n ? btn("Rã", "salvage(" + i + ")") : ""),
          );
        })
        .join("") +
      (p.ward
        ? "Đã lập hộ trận"
        : p.lv < 11
          ? action("Hộ trận +5% · 8 Tinh thiết", "ward", 0, true)
          : "");
  } else if (page === 3) {
    const total = (p.talent || []).reduce((a, b) => a + b, 0);
    html =
      row("Danh vọng", num(p.fame || 0)) +
      "<p>Khám phá và săn boss để học tối đa 10 điểm. Công pháp được giữ khi chuyển hệ.</p>" +
      ["Công +1,2%", "Máu +1,2%", "Bạo kích +0,6%"]
        .map((x, i) =>
          line(
            x + " · " + (p.talent?.[i] || 0) + "/5",
            total < 10 && (p.talent?.[i] || 0) < 5
              ? action("Học · 15", "study", i)
              : "",
          ),
        )
        .join("") +
      row("Chuyển hệ", num(p.g) + " ♦") +
      D.paths
        .map((x, i) =>
          line(
            "<b>" +
              x +
              "</b> · " +
              [
                "Bạo kích",
                "Phản đòn",
                "Xuyên giáp",
                "Hút sinh lực",
                "Hồi phục",
                "Triệu hồi",
              ][i] +
              "<small>" +
              D.ultimates[i] +
              " · Khắc " +
              D.paths[D.prey[i]] +
              "</small>",
            i === p.path ? "Đang tu" : btn("4.500 ♦", "switchPath(" + i + ")"),
          ),
        )
        .join("");
  } else if (!online)
    html = btn("Đăng nhập để vào tông môn", "accountView()", true);
  else {
    const members = players
      .filter((o) => o.sect && o.sect === p.sect)
      .sort((a, b) => (b.merit || 0) - (a.merit || 0));
    const week = Math.floor((day + 3) / 7);
    const sects = players
      .filter((o) => o.sect === o.name)
      .map((o) => ({
        ...o,
        points: o.campaign?.week === week ? o.campaign.score : 0,
      }))
      .sort((a, b) => b.points - a.points);
    html =
      (p.sect
        ? row(esc(p.sect) + " Các", (p.credit || 0) + " cống hiến") +
          inventory +
          (p.gave === day
            ? "Đã góp hôm nay"
            : D.minerals
                .map((x, i) => action("Góp 3 " + x, "donate", i))
                .join(" ")) +
          line("Đổi 6 cống hiến", action("+12 danh vọng", "teach", 0)) +
          members
            .map((o) =>
              row(
                esc(o.name),
                o.name === p.sect
                  ? "Tông chủ"
                  : o.merit >= 15
                    ? "Trưởng lão"
                    : "Đệ tử",
              ),
            )
            .join("") +
          btn("Rời tông môn", "leaveSect()")
        : btn("Lập tông môn · 2.000 ♦", "foundSect()", true)) +
      (p.sect
        ? line(
            "Kho chung · " +
              (players.find((o) => o.name === p.sect)?.vault || 0),
            btn("Tâm pháp", "manualView()"),
          ) +
          "<p>Mỗi ngày đấu một tông chủ khác. Thắng +3, thua +1. Đặt lại thứ Hai.</p>"
        : "") +
      " " +
      refresh +
      "<h3>Tông chiến tuần này</h3>" +
      sects
        .map((o, i) =>
          line(
            i + 1 + ". " + esc(o.name) + " Các · " + o.points,
            p.sect
              ? o.name === p.sect
                ? "Nhà"
                : p.warDay === day
                  ? ""
                  : btn(
                      "Đấu",
                      "send('war',all[" +
                        players.findIndex((q) => q.name === o.name) +
                        "].name)",
                    )
              : btn(
                  "Gia nhập",
                  "send('join',all[" +
                    players.findIndex((q) => q.name === o.name) +
                    "].name)",
                ),
          ),
        )
        .join("");
  }
  panelView("Thế giới", '<div class="journey">' + tabbar + html + "</div>");
}
async function refreshJourney() {
  if (pending) return;
  await send("state");
  if (online) adventure(travelPage);
}
function visit(i) {
  panelView(
    D.lands[i],
    `<div class="land panorama" style="--u:${(i % 3) * 50}%;--v:${Math.floor(i / 3) * 50}%"></div>` +
      row("Trấn thủ", D.spirits[i]) +
      row(
        "Thắng 3 trận",
        p.completed?.[i]
          ? "Đã nhận"
          : p.cleared?.[i] >= 3
            ? btn("Nhận quà", "send('commission'," + i + ")")
            : (p.cleared?.[i] || 0) + " / 3",
      ) +
      row("Chiến thắng", "+" + (i + 3) + " " + D.minerals[i % 3]) +
      row("Danh vọng", "+" + (2 + i)) +
      "<p>Thất bại vẫn nhặt được 1 nguyên liệu. Mỗi lần vào dùng một lượt.</p>" +
      btn("Khám phá", "send('explore'," + i + ")", true) +
      " " +
      btn("Quay lại", "adventure()"),
  );
}
function salvage(i) {
  panelView(
    "Phân giải",
    "<p>Hạ một phẩm " +
      D.slots[i] +
      ", nếu xuống dưới Hạ phẩm sẽ mất ngọc. Thu hồi " +
      2 * p.relic[i] +
      " " +
      D.minerals[i % 3] +
      ".</p>" +
      btn("Xác nhận", "send('salvage'," + i + ")") +
      " " +
      btn("Hủy", "adventure(2)"),
  );
}
function switchPath(i) {
  panelView(
    D.paths[i],
    "<p>Chuyển hệ tốn 4.500 linh thạch.</p>" +
      btn("Chuyển hệ", "send('school'," + i + ")", true) +
      " " +
      btn("Hủy", "adventure(3)"),
  );
}
function foundSect() {
  panelView(
    "Lập tông môn",
    "<p>Dùng 2.000 linh thạch lập " +
      esc(p.name) +
      " Các. Tông chủ chỉ được rời khi không còn thành viên.</p>" +
      btn("Thành lập", "send('found',0)", true) +
      " " +
      btn("Hủy", "adventure(4)"),
  );
}
function leaveSect() {
  panelView(
    "Rời tông môn",
    "<p>Điểm đóng góp cho tông môn sẽ mất. Bạn giữ số dư cá nhân.</p>" +
      btn("Rời", "send('leave',0)") +
      " " +
      btn("Hủy", "adventure(4)"),
  );
}
const elements = [
  "#ffe88a",
  "#f8ad55",
  "#bc96ff",
  "#ff597c",
  "#63ffbe",
  "#67e6ff",
];
function backdrop(i, w, h) {
  if (!scenery.naturalWidth) return;
  const scale = Math.max(w / 508, h / 336),
    sw = w / scale,
    sh = h / scale;
  ctx.drawImage(
    scenery,
    (i % 3) * 512 + 256 - sw / 2,
    Math.floor(i / 3) * 341 + 170 - sh / 2,
    sw,
    sh,
    0,
    0,
    w,
    h,
  );
  const shade = ctx.createLinearGradient(0, 0, 0, h);
  shade.addColorStop(0, "#061126b0");
  shade.addColorStop(0.37, "#08152366");
  shade.addColorStop(0.78, "#07132ada");
  shade.addColorStop(1, "#030914");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, w, h);
}
function skySigns(w, h, x, y, r, t) {
  const hour = new Date(now()).getHours(),
    night = hour < 6 || hour >= 18;
  ctx.save();
  if (!night) {
    ctx.globalCompositeOperation = "screen";
    const sun = ctx.createRadialGradient(
      w * 0.67,
      h * 0.08,
      0,
      w * 0.67,
      h * 0.08,
      w * 0.85,
    );
    sun.addColorStop(0, "#ffce7785");
    sun.addColorStop(1, "#86dbfd0a");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
  }
  if (p.lv >= 4) {
    ctx.globalAlpha = 0.16 + 0.05 * Math.sin(t);
    ctx.globalCompositeOperation = "lighter";
    actor(p.skin, x, y + 0.64 * r, r * (2.5 + p.lv * 0.09));
  }
  ctx.restore();
  ctx.save();
  ctx.translate(x, y);
  const tint = elements[p.path] || "#ffdd96";
  if (p.lv >= 2) {
    ctx.strokeStyle = tint;
    ctx.lineWidth = 1.3;
    ctx.globalAlpha = 0.55;
    around(ctx, 6 + p.lv, t * 0.15, () => {
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.16, 0, 0.21);
      ctx.stroke();
      gem(ctx, 0, -r * 1.16, 3 + p.lv * 0.45, tint);
    });
  }
  if (p.lv >= 3) {
    const a = t * 0.86;
    gem(ctx, Math.cos(a) * r * 1.2, Math.sin(a) * r * 0.46, 9, "#ffd570");
  }
  if (p.lv >= 7) {
    ctx.globalAlpha = 0.38;
    ctx.strokeStyle = tint;
    around(ctx, p.lv - 3, -t * 0.08, () => {
      ctx.beginPath();
      ctx.moveTo(0, -r * 1.25);
      ctx.lineTo(9, -r * 1.39);
      ctx.lineTo(-3, -r * 1.44);
      ctx.lineTo(6, -r * (1.52 + 0.12 * Math.sin(t * 3)));
      ctx.stroke();
    });
  }
  ctx.restore();
  if (reduced || quality < 0.9) return;
  ctx.save();
  ctx.globalAlpha = 0.56;
  ctx.fillStyle = night ? "#a2eaff" : "#ffd890";
  for (let i = 0; i < 22; i++) {
    const px = (i * 177.1 + 15 * Math.sin(t + i) + w) % w,
      py = (i * 131 + t * (10 + (i % 4) * 4)) % h;
    ctx.beginPath();
    ctx.ellipse(px, py, night ? 1.5 : 3, 1, i + t, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
function arts(k, x, y, tx, r, v, dir, hit) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  const ink = elements[k],
    dx = (tx - x) * dir;
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.shadowColor = ink;
  ctx.shadowBlur = 7;
  ctx.lineWidth = 2;
  if (hit.block && v > 0.28 && v < 0.74) {
    ctx.beginPath();
    ctx.ellipse(dx, 0, r * 0.26, r * 0.49, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.2;
    ctx.fill();
  }
  if (hit.spell && v < 0.8) {
    ctx.globalAlpha = Math.min(1, v * 6, (0.8 - v) * 4);
    const z = Math.min(1, Math.max(0, (v - 0.19) / 0.3));
    if (k === 0) {
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(dx * z - r * 0.29, i * r * 0.12 * (1 - z));
        ctx.lineTo(dx * z, i * r * 0.07 * (1 - z));
        ctx.stroke();
      }
    } else if (k === 1) {
      around(ctx, 8, v * 1.4, () => {
        ctx.strokeRect(-r * 0.07, -r * 0.53, r * 0.14, r * 0.12);
      });
    } else if (k === 2) {
      for (let j = 0; j < 3; j++) {
        ctx.beginPath();
        ctx.moveTo(dx + (j - 1) * r * 0.56, -r * 1.8);
        for (let i = 1; i <= 12; i++)
          ctx.lineTo(
            dx +
              ((j - 1) * 0.5 * (1 - i / 12) +
                0.08 * Math.sin(i * 7 + v * 40 + j)) *
                r,
            -r * 1.8 * (1 - i / 12),
          );
        ctx.stroke();
      }
    } else if (k === 3) {
      ctx.beginPath();
      ctx.arc(dx, -r * 0.38, r * 0.31, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#38132b";
      ctx.beginPath();
      ctx.arc(dx - r * 0.09, -r * 0.44, r * 0.26, 0, Math.PI * 2);
      ctx.fill();
    } else if (k === 4) {
      around(ctx, 9, v, () => {
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.36, r * 0.09, r * 0.21, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
    } else if (k === 5) {
      ctx.translate(dx * z, 0);
      around(ctx, 3, v * 3, () => gem(ctx, 0, r * 0.28, 10, ink));
    }
  }
  ctx.restore();
}
function socketView(i) {
  const types = ["Công +1%", "Máu +1%", "Bạo kích +0,4%"];
  panelView(
    "Khảm " + D.slots[i],
    "<p>Mỗi ô chứa một ngọc. Khảm mới thay thế ngọc cũ.</p>" +
      types
        .map((name, j) =>
          row(
            name,
            p.socket?.[i] === j + 1
              ? "Đang dùng"
              : btn(
                  "10 " + D.minerals[j],
                  "send('socket'," + (3 * i + j) + ")",
                ),
          ),
        )
        .join("") +
      btn("Quay lại", "adventure(2)"),
  );
}
function manualView() {
  panelView(
    "Tâm pháp",
    "<p>Dùng 12 nguyên liệu từ kho chung để nhận 25 danh vọng. Mỗi người học một lần mỗi tuần.</p>" +
      btn("Học", "send('manual',0)", true) +
      " " +
      btn("Hủy", "adventure(4)"),
  );
}
function battleReport(r) {
  const own = r.turns.filter((x) => x.i === 0);
  const sum = (k) => own.reduce((n, x) => n + (x[k] || 0), 0);
  const where = r.war ? 4 : r.boss ? 1 : 0;
  const reward =
    r.reward ||
    (r.delta !== undefined
      ? (r.delta > 0 ? "+" : "") + r.delta + " điểm PK"
      : "Đấu tập");
  panelView(
    r.win ? "Chiến thắng" : "Thất bại",
    '<div class="results">' +
      portrait(r.skins?.[0] ? p.frame : 0, r.skins?.[0]) +
      "<b>VS</b>" +
      portrait(0, r.skins?.[1]) +
      "</div>" +
      row("Đối thủ", esc(r.name)) +
      row("Sát thương", num(sum("damage"))) +
      row("Hồi phục", num(sum("heal"))) +
      row("Bạo kích", own.filter((x) => x.crit).length) +
      "<p>" +
      esc(reward) +
      "</p>" +
      (r.reward
        ? btn("Trở về", "adventure(" + where + ")", true)
        : btn("Đấu trường", "arena()", true)),
  );
}
function toggleLite() {
  localStorage.daoLite = localStorage.daoLite === "1" ? "0" : "1";
  quality = localStorage.daoLite === "1" ? 0.75 : 1;
  adventure(0);
}
