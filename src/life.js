import { levelBar } from "./guide";
import { tailoredFace } from "./tailor";
import { wear, owns, progress, goals, groups } from "../shared/shop";
import { observeBadges } from "./spirits";
import "@fontsource/be-vietnam-pro/latin-700.css";
import "@fontsource/be-vietnam-pro/vietnamese-700.css";
import "@fontsource/baloo-2/latin-800.css";
import "@fontsource/baloo-2/vietnamese-800.css";
import {
  titles,
  rides,
  pets,
  frames,
  plates,
  rideArt,
  stats,
  tree,
  rares,
  ranking,
  canFeed,
} from "../shared/life";
import { wind, chirps } from "./breeze";
import { fitting, tourView, postcard, sendPhoto } from "./album";
import "./life.css";
const $ = (s) => document.querySelector(s);
const img = (k) => `<img src="/${k}.webp" alt="" draggable="false">`;
const art = (k) => img("life/" + k);
const safe = (v) =>
  String(v ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const face = (p) => (p.avatar ? "staff/face" + (p.avatar - 1) : p.model || "f");
const magic = (id, ring = false) =>
  id
    ? '<canvas class="spirit" aria-hidden="true" data-theme="' +
      id +
      '" ' +
      (ring ? "data-ring" : "") +
      "></canvas>"
    : "";
const ornament = (f) =>
  f >= 4
    ? '<span class="ornament" aria-hidden="true">' +
      magic(f - 3, true) +
      "</span>"
    : "";
const plateClass = (id) => (id ? "nameplate plate" + id : "plate0");
const nameBadge = (p) =>
  `<b class="${plateClass(p.plate)}" title="${safe(p.name)}"><span>${safe(p.name)}</span>${magic(p.plate)}</b>`;
const portrait = (p) =>
  `<span class="faceRing frame${p.frame || 0}">${p.avatar ? img(face(p)) : '<img alt="" src="' + tailoredFace(p) + '">'}${ornament(p.frame)}</span>`;
const num = (n) => n.toLocaleString("vi-VN");
const menu = [
  ["board", "cup", "Xếp hạng"],
  ["village", "gate", "Thăm trại"],
  ["inbox", "mail", "Hòm thư"],
  ["account", "ring4", "Hồ sơ"],
  ["album", "tank", "Sưu tầm"],
  ["photo", "photo", "Chụp ảnh"],
];
const cats = {
  worth: [
    "Đại gia",
    "goods/coins",
    "Xu",
    "Xu, công trình, xưởng và đất mở rộng",
  ],
  hearts: ["Trại đẹp", "flowers", "♥", "Số người yêu thích nông trại"],
  fish: [
    "Vua câu cá",
    "life/rare3",
    "cá hiếm",
    "Tổng cá hiếm từng kéo lưới được",
  ],
  sales: [
    "Thương gia",
    "hud/market",
    "Xu",
    "Doanh thu bán cho thương lái và giao đơn điện thoại",
  ],
};
const button = (op, text, on = false, disabled = false) =>
  `<button data-life="${op}" aria-pressed="${!!on}" ${disabled ? "disabled" : ""}>${text}</button>`;
const empty = (icon, text) => `<div class="quiet">${art(icon)}${text}</div>`;
const metrics = (o) =>
  `<div class="metrics"><span>Ngày thứ <b>${o.days}</b></span><span>Tài sản <b>${num(o.worth)} Xu</b></span><span>♥ <b>${o.hearts}</b></span></div>`;
const tabs = (items) => `<div class="choices">${items.join("")}</div>`;
const options = (list, selected, blocked = []) =>
  list
    .map(
      (name, i) =>
        `<option value="${i}" ${i === selected ? "selected" : ""} ${blocked[i] ? "disabled" : ""}>${name}${blocked[i] ? " · khóa" : ""}</option>`,
    )
    .join("");
export function community({ get, send, go, now, toast, estate }) {
  let fashion = "outfit",
    shop = {};
  let page = "board",
    category = "worth",
    people = null,
    guest,
    draft,
    part = "outfit",
    portraitTab = "frame",
    garage = 0,
    turned = false,
    wide = false,
    onlySaved = false,
    sound = false,
    previous = "board",
    keep = 0;
  const redraw = () => go("life", true);
  const player = get;
  function reset(tab) {
    category = "worth";
    page = tab;
    turned = false;
    fashion = "outfit";
    guest = null;
    draft = null;
    part = tab === "profile" ? "avatar" : "outfit";
    portraitTab = "avatar";
    garage = 0;
    people = null;
    keep = 0;
    onlySaved = false;
    if (tab === "board") send("neighbors");
  }
  function sync(data, op) {
    const p = player();
    if (!p) {
      if (sound) {
        sound = false;
        chirps(false);
      }
      people = null;
      guest = null;
      draft = null;
      return;
    }
    shop = data.shop || {};
    const mount = $("#mount");
    const ride = p.ride || p.lastRide;
    mount.hidden = !ride;
    if (ride)
      mount.innerHTML =
        art(rideArt(ride)) + "<span>" + (p.ride ? "Xuống" : "Lên") + "</span>";
    if (data.community) people = data.community;
    if (data.guest) {
      guest = data.guest;
      if (people) people = people.map((o) => (o.id === guest.id ? guest : o));
      if (op === "visit") {
        previous = page;
        page = "visit";
        wide = false;
      }
      if (op === "send") page = "visit";
    }
    if (op === "style") {
      if (page === "profile") page = "account";
      draft = null;
    }
    if (people)
      people = people.map((o) =>
        o.id === p.id
          ? {
              ...o,
              ...stats(p, now()),
              avatar: p.avatar,
              frame: p.frame,
              plate: p.plate,
              title: p.title,
              model: p.model,
            }
          : o,
      );
    $("#honor").classList.toggle("letter", !!p.letters?.length);
    $("#nameBox").className = plateClass(p.plate);
    $("#nameBox canvas")?.remove();
    $("#nameBox").insertAdjacentHTML("beforeend", magic(p.plate));
    $("#rim").querySelector(".ornament")?.remove();
    $("#rim").insertAdjacentHTML("beforeend", ornament(p.frame));
    $("#rim").className = "frame" + (p.frame || 0);
    $("#rim").style.setProperty(
      "--portrait",
      p.avatar ? "url(/" + face(p) + ".webp)" : "none",
    );
    $("#rim").classList.toggle("custom", !!p.avatar);
    observeBadges();
  }
  function show(o) {
    return o.id === player().id ? "tab:account" : "visit:" + o.id;
  }
  function result(o) {
    return num(o[category]) + " " + cats[category][2];
  }
  function row(o, isRank) {
    return `<button class="rival" data-life="${show(o)}"><em>${isRank ? o.rank : player().favorites?.includes(o.id) ? "★" : "•"}</em>${portrait(o)}<span class="farmLabel">${nameBadge(o)}<small>${titles[o.title] || titles[0]}</small></span><strong>${isRank ? result(o) : o.hearts + " ♥"}</strong><i>${o.id === player().id ? "Hồ sơ" : "Thăm"} ›</i></button>`;
  }
  function podium(o, i) {
    if (!o) return "";
    return `<button data-life="${show(o)}" class="winner pos${i}" title="${safe(o.name)}"><span class="medal">${portrait(o)}<em>${o.rank}</em></span><span class="plank">${nameBadge(o)}<strong>${result(o)}</strong></span></button>`;
  }
  function board() {
    const all = ranking(people || [], category),
      me = all.find((o) => o.id === player().id);
    return `<div class="rankTabs">${Object.entries(cats)
      .map(([k, [name, icon]]) =>
        button("rank:" + k, img(icon) + name, category === k),
      )
      .join("")}</div><div class="roll">${
      !people
        ? empty("cup", "Đang cập nhật…")
        : `<div class="stage"><canvas id="wind"></canvas>${all.length ? [1, 0, 2].map((i) => podium(all[i], i)).join("") : empty("cup", "Chưa có ai ghi điểm")}</div><div class="keyline">${cats[category][3]}</div>${all
            .slice(3)
            .map((o) => row(o, true))
            .join("")}`
    }</div><div class="myRank">${portrait(player())}<b>Hạng của bạn</b><em>${me ? "#" + me.rank : "—"}</em><strong>${me ? result(me) : "Chưa xếp hạng"}</strong>${button("reload", "↻ Làm mới")}</div>`;
  }
  function village() {
    const list = people?.filter(
      (o) =>
        o.id !== player().id &&
        (!onlySaved || player().favorites?.includes(o.id)),
    );
    return (
      tabs([
        button("list", "Cả làng", !onlySaved),
        button("saved", "★ Đã lưu", onlySaved),
        button("reload", "↻ Làm mới"),
      ]) +
      `<div class="roll">${!list ? empty("gate", "Đang tải…") : list.length ? list.map((o) => row(o, false)).join("") : empty("gate", onlySaved ? "Chưa lưu nông trại nào" : "Chưa có hàng xóm")}</div>`
    );
  }
  function tour(p) {
    const q = guest;
    const today =
      p.daily?.day === Math.floor((now() + 25200000) / 86400000) ? p.daily : {};
    const done = (k) => today[k]?.includes(q.id);
    const liked = p.liked?.includes(q.id),
      saved = p.favorites?.includes(q.id);
    const water = q.plots.some(
      (c) => c.stage === 2 || (c.stage === 3 && c.ready > now()),
    );
    return `<div class="guest">${button("back", "‹")}${portrait(q)}<span class="farmLabel">${nameBadge(q)}<small>${safe(q.bio || titles[q.title])}</small></span>${button("heart", (liked ? "♥ " : "♡ ") + q.hearts, liked)}${button("favorite", saved ? "★ Đã lưu" : "☆ Lưu", saved)}</div><div class="vista"><canvas id="tour"></canvas>${button("zoom", wide ? "Cận cảnh" : "Toàn trại")}</div>${tabs([button("water", img("hud/water") + (done("water") ? "Đã tưới" : "Tưới cây"), false, !water || done("water")), button("feed", img("hud/feed") + (done("feed") ? "Đã cho ăn" : "Cho ăn"), false, !q.pieces.some(canFeed) || done("feed")), button("write", art("mail") + (done("send") ? "Đã gửi" : "Viết thư"), false, done("send"))])}`;
  }
  function mail(p) {
    return `<div class="roll">${p.letters?.length ? p.letters.map((m) => `<div class="note">${art(m.gift ? "gift" : "mail")}<span><b>${safe(m.name)}</b> · ${new Date(m.t).toLocaleDateString("vi-VN")}<p>${safe(m.text)}</p></span>${button("visit:" + m.from, "Thăm")}${button((m.gift ? "claim:" : "discard:") + m.id, m.gift ? "Nhận 1 kg bắp" : "Xóa")}</div>`).join("") : empty("mail", "Chưa có thư")}</div>${tabs([button("tab:village", "Thăm trại và viết thư"), button("inbox", "↻ Kiểm tra thư")])}`;
  }
  function compose(p) {
    return `<div class="compose">${art("gift")}<b>Gửi ${safe(guest.name)}</b><input aria-label="Lời nhắn" maxlength="100" id="message" placeholder="Chúc bạn một mùa bội thu!"><label><input type="checkbox" id="gift" ${p.items.corn >= 1 ? "" : "disabled"}>Tặng 1 kg bắp · Kho còn ${p.items.corn || 0} kg</label>${tabs([button("cancel", "Hủy"), button("send", "Gửi thư")])}</div>`;
  }
  function style(p) {
    draft ??= Object.fromEntries(
      [
        ...Object.keys(wear),
        "pet",
        "ride",
        "frame",
        "plate",
        "avatar",
        "title",
        "bio",
        "petName",
      ].map((key) => [
        key,
        p[key] ?? (["bio", "petName"].includes(key) ? "" : 0),
      ]),
    );
    const m = p.model || "f",
      o = stats(p, now());
    const group = {
      ...Object.fromEntries(
        Object.entries(wear).map(([type, labels]) => [
          type,
          [
            type === "outfit" ? "Thời trang" : groups[type],
            labels,
            (i) =>
              !i && ["hat", "glasses"].includes(type)
                ? "—"
                : art(
                    type +
                      i +
                      ((type === "hair" || (type === "outfit" && !p.coat)) &&
                      !i &&
                      m === "m"
                        ? "m"
                        : ""),
                  ),
          ],
        ]),
      ),
      ride: [
        "Đi lại",
        rides,
        (i) => (i ? art(rideArt(i)) : portrait({ ...p, ...draft })),
      ],
      pet: [
        "Thú cưng",
        pets,
        (i) => (i ? art(i === 1 ? "dog0" : "cat0") : "—"),
      ],
      frame: ["Khung", frames, (i) => portrait({ ...p, ...draft, frame: i })],
      plate: ["Viền tên", plates, (i) => nameBadge({ ...p, plate: i })],
      avatar: [
        "Khung và viền",
        Array.from({ length: 9 }, (_, i) => (i ? "Ảnh " + i : "Gốc")),
        (i) => portrait({ ...p, ...draft, avatar: i }),
      ],
    };
    const inner =
      part === "outfit" ? fashion : part === "avatar" ? portraitTab : part;
    const [, names, thumb] = group[inner];
    const filter =
      part === "outfit"
        ? '<div class="fashionTabs">' +
          Object.keys(wear)
            .map((k) => button("wear:" + k, groups[k], fashion === k))
            .join("") +
          "</div>"
        : part === "avatar"
          ? tabs(
              [
                ["frame", "Khung"],
                ["plate", "Viền tên"],
                ["avatar", "Ảnh và tiểu sử"],
              ]
                .filter(([id]) => page !== "shop" || id !== "avatar")
                .map(([id, label]) =>
                  button("portrait:" + id, label, inner === id),
                ),
            )
          : part === "ride"
            ? tabs(
                ["Xe máy", "Ô tô", "Nhà nông"].map((n, i) =>
                  button("garage:" + i, n, i === garage),
                ),
              )
            : "";
    const ids =
      part === "ride"
        ? [
            [0, 7, 8, 9, 10, 11, 12, 2],
            [0, ...rides.slice(13).map((_, i) => i + 13)],
            [0, 1, 3, 4, 5, 6],
          ][garage]
        : inner === "frame"
          ? [...frames.slice(4).map((_, i) => i + 4), 0, 1, 2, 3]
          : inner === "plate"
            ? [...plates.slice(1).map((_, i) => i + 1), 0]
            : names.map((_, i) => i);
    const locked = (type, id) =>
      Object.hasOwn(groups, type) && !owns(p, type, id);
    const sku = (i) => shop[inner + "-" + i];
    const label = (o) =>
      o.mode === "sale"
        ? num(o.value) + " Xu"
        : o.mode === "free"
          ? "Miễn phí"
          : goals[o.mode] + " · " + num(o.value);
    const cards = ids
      .filter((i) =>
        page === "shop" ? locked(inner, i) && !!sku(i) : !locked(inner, i),
      )
      .map((i) => {
        const owned = !locked(inner, i);
        return button(
          "pick:" + i,
          thumb(i) +
            "<small>" +
            names[i] +
            "</small>" +
            (Object.hasOwn(groups, inner)
              ? '<small class="tag">' +
                (owned
                  ? (p[inner] ?? 0) === i
                    ? "Đang dùng"
                    : "Đã có"
                  : label(sku(i))) +
                "</small>"
              : ""),
          draft[inner] === i,
        );
      })
      .join("");
    const key = inner + "-" + draft[inner],
      oBuy = locked(inner, draft[inner]) && shop[key];
    const blocked = Object.keys(groups).some((type) =>
      locked(type, draft[type]),
    );
    const ready =
      oBuy &&
      (oBuy.mode === "free" ||
        (oBuy.mode === "sale" ? p.money : progress(p, oBuy.mode)) >=
          oBuy.value);
    const foot = oBuy
      ? '<span class="wallet">' +
        img("goods/coins") +
        num(p.money) +
        " Xu</span>" +
        button(
          "get:" + key,
          oBuy.mode === "sale"
            ? "Mua · " + label(oBuy)
            : oBuy.mode === "free"
              ? "Nhận miễn phí"
              : "Nhận · " + num(progress(p, oBuy.mode)) + "/" + num(oBuy.value),
          false,
          !ready,
        )
      : (blocked
          ? "Chọn món đã có"
          : page === "profile"
            ? metrics(o)
            : `<span class="wallet">${img("goods/coins")}${num(p.money)} Xu</span>`) +
        (page === "shop"
          ? button("tab:closet", "Mở tủ đồ")
          : button("save", "Lưu", false, blocked));
    const detail =
      inner === "avatar"
        ? `<label>Danh hiệu<select id="titlePick">${options(
            titles,
            draft.title,
            o.badges.map((x) => !x),
          )}</select></label><input id="bio" aria-label="Tiểu sử" placeholder="Đôi dòng về bạn…" maxlength="64" value="${safe(draft.bio)}">`
        : part === "pet"
          ? `<input id="petName" aria-label="Tên thú cưng" maxlength="16" placeholder="Tên thú cưng" value="${safe(draft.petName)}"><p>${["Chọn một người bạn đồng hành.", "Quấn chủ, chạy sát bên bạn.", "Tò mò, hay tách ra khám phá."][draft.pet]}</p>`
          : part === "ride" && garage === 2
            ? "<p>Xuồng dùng ở bến giao hàng.</p>"
            : "";
    return `<div class="studio"><div class="mirror ${part === "avatar" ? "jewel" : ""}">${portrait({ ...p, ...draft, model: m })}${part === "outfit" ? '<button type="button" class="turnModel" data-life="turn" aria-label="Xoay nhân vật" aria-pressed="' + turned + '"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M8 8L4 5l4-3 M4 5c12-1 18 3 18 7s-4 6-7 6 M16 16l4 3-4 3 M20 19C8 20 2 16 2 12s4-6 7-6"/></svg></button>' : ""}${part !== "avatar" ? '<canvas width="435" height="354" id="fit"></canvas>' : ""}${nameBadge({ ...p, ...draft })}<small>${titles[draft.title]}</small></div><div class="closet">${page === "profile" ? "" : tabs((page === "shop" ? ["outfit", "ride", "avatar"] : ["outfit", "ride", "pet"]).map((k) => button("part:" + k, group[k][0], part === k)))}${filter}<div class="roll">${inner === "avatar" ? detail : ""}<div class="samples ${inner}Set">${cards || empty("outfit", page === "shop" ? "Chưa có món mới trong mục này" : "Mục này còn trống")}</div>${inner === "avatar" ? "" : detail}</div><div class="foot">${foot}</div></div></div>`;
  }

  function album(p) {
    const o = stats(p, now()),
      stage = tree(p, now());
    return `<div class="roll"><div class="aquarium">${rares.map((n, i) => (p.album?.[i] ? `<div style="--i:${i}">${art("rare" + i)}</div>` : "")).join("")}${!o.fish ? "Thả lưới để đón cá hiếm đầu tiên" : ""}</div><div class="species">${rares.map((n, i) => `<span class="${p.album?.[i] ? "" : "missing"}">${art("rare" + i)}${n} × ${p.album?.[i] || 0}</span>`).join("")}</div><div class="tree">${art("tree" + stage)}<span><b>Cây đa · Ngày ${o.days}</b><p>${stage === 3 ? "Đã thành cổ thụ" : "Lớn thêm vào ngày " + [3, 7, 30][stage]}</p></span>${button("sound", sound ? "Tắt tiếng dế" : "Bật tiếng dế")}</div><div class="awards">${titles.map((n, i) => `<div class="${o.badges[i] ? "" : "missing"}">${art(["gate", "gift", "tree3", "cup", "rare2", "ride3"][i])}<b>${n}</b><small>${["Lập nghiệp", "Giúp một trại", "Mở thêm đất", "Thu 5 vụ", "Cá hiếm đầu tiên", "Bán 50.000 Xu"][i]}</small></div>`).join("")}</div></div>`;
  }
  function overview(p, controls) {
    const o = stats(p, now()),
      size = p.land?.size ?? 24;
    const fields = [
      ["Số dư", num(p.money) + " Xu"],
      ["Tổng tài sản", num(o.worth) + " Xu"],
      ["Doanh thu", num(o.sales) + " Xu"],
      ["Diện tích", size + " × " + size],
      ["Vụ lúa", num(p.harvests ?? 0)],
      ["Lượt thu hoạch", num(p.seasons ?? p.harvests ?? 0)],
      ["Cá hiếm", num(o.fish)],
      ["Giúp trại", num(p.helps ?? 0)],
    ];
    return `<div class="studio"><div class="mirror">${portrait(p)}<canvas width="435" height="354" id="fit"></canvas>${nameBadge(p)}<small>${titles[p.title || 0]}</small></div>
    <div class="dossier"><div class="intro"><strong>Hồ sơ</strong><span>Ngày thứ ${o.days} · ♥ ${o.hearts}</span></div>
    <div class="roll">${levelBar(p)}<p>${safe(p.bio || "Chưa có tiểu sử")}</p>
    <div class="farmStats">${fields.map(([label, value]) => `<div>${label}<b>${value}</b></div>`).join("")}</div></div>
    <div class="accountActions">${button("tab:profile", "Chỉnh hồ sơ")}${controls}</div></div></div>`;
  }
  function render(controls) {
    const p = player();
    const headings = {
      account: "Hồ sơ",
      profile: "Chỉnh hồ sơ",
      shop: "Shop",
      closet: "Tủ đồ",
    };
    if (Object.hasOwn(headings, page)) {
      const content = page === "account" ? overview(p, controls) : style(p);
      return [
        headings[page],
        `<div id="life" class="standalone"><div class="sheet ${page === "closet" ? "wardrobe" : page}">${content}</div></div>`,
      ];
    }
    const body = {
      board,
      village,
      visit: tour,
      write: compose,
      inbox: mail,
      album,
      photo: () =>
        '<canvas id="postcard"></canvas>' +
        tabs([button("download", "Lưu ảnh"), button("share", "Chia sẻ")]),
    };
    const active = ["visit", "write"].includes(page) ? "village" : page;
    return [
      menu.find((o) => o[0] === active)[2],
      `<div id="life"><div class="rail">${menu.map(([k, icon, label]) => button("tab:" + k, art(icon) + label + (k === "inbox" && p.letters?.length ? " •" : ""), active === k)).join("")}</div><div class="sheet ${page}">${body[page](p)}</div></div>`,
    ];
  }
  function mounted() {
    observeBadges();
    if ($("#wind")) wind($("#wind"), true);
    if ($("#tour")) tourView($("#tour"), guest, estate, now, wide);
    if ($("#fit"))
      fitting(
        $("#fit"),
        {
          ...player(),
          ...draft,
          ride: page === "account" || part === "outfit" ? 0 : draft.ride,
        },
        part === "outfit" && turned,
      );
    if ($("#postcard")) postcard($("#postcard"));
    if (keep && $("#life .roll")) $("#life .roll").scrollTop = keep;
    keep = 0;
  }
  function click(input) {
    const [op, key] = input.split(":");
    if (op === "turn") {
      turned = !turned;
      keep = $("#life .roll").scrollTop;
      return redraw();
    }
    if (op === "mount") return send("social", { op });
    if (op === "get" && shop[key]) {
      keep = $("#life .roll").scrollTop;
      return send("acquire", { key, ...shop[key] });
    }
    if (["part", "portrait", "garage", "wear"].includes(op) && draft)
      for (const type of Object.keys(groups))
        if (!owns(player(), type, draft[type]))
          draft[type] = player()[type] || 0;
    if (op === "tab") {
      if (["closet", "account", "profile"].includes(key)) {
        reset(key);
        return redraw();
      }
      page = key;
      part = key === "profile" ? "avatar" : "outfit";
      portraitTab = "avatar";
      turned = false;
      draft = null;
      if (["village", "board"].includes(key)) send("neighbors");
      if (key === "inbox") send("state");
    } else if (op === "rank") category = key;
    else if (op === "reload") return send("neighbors");
    else if (op === "inbox") return send("state");
    else if (op === "visit") return send("visit", { target: key });
    else if (op === "back") {
      page = previous;
      if (previous === "board") send("neighbors");
    } else if (op === "list" || op === "saved") onlySaved = op === "saved";
    else if (op === "zoom") wide = !wide;
    else if (op === "cancel") page = "visit";
    else if (op === "write") page = "write";
    else if (op === "wear") fashion = key;
    else if (op === "part") {
      part = key;
      if (page === "shop" && key === "avatar") portraitTab = "frame";
    } else if (op === "garage") garage = Number(key);
    else if (op === "portrait") portraitTab = key;
    else if (op === "pick") {
      draft[
        part === "outfit" ? fashion : part === "avatar" ? portraitTab : part
      ] = Number(key);
      keep = $("#life .roll").scrollTop;
    } else if (op === "save")
      return send("social", { op: "style", section: page, ...draft });
    else if (op === "sound") {
      sound = !sound;
      chirps(sound).catch(() => {
        sound = false;
        toast("Không bật được âm thanh");
      });
    } else if (op === "share" || op === "download")
      return sendPhoto(op === "share", toast);
    else if (op === "claim" || op === "discard")
      return send("social", { op, id: key });
    else if (op === "send")
      return send("social", {
        op,
        target: guest.id,
        text: $("#message").value.trim() || "Chúc bạn một mùa bội thu!",
        gift: $("#gift").checked,
      });
    else return send("social", { op, target: guest.id });
    redraw();
  }
  document.addEventListener("input", (e) => {
    if (!draft || !e.target.closest("#life")) return;
    const id = e.target.id;
    if (["bio", "petName"].includes(id)) draft[id] = e.target.value;
    if (id === "titlePick") {
      keep = $("#life .roll").scrollTop;
      draft.title = Number(e.target.value);
      redraw();
    }
  });
  return { reset, render, sync, click, mounted };
}
