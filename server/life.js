import { wear, groups, owns } from "../shared/shop.js";
import { remember } from "./shop.js";
import { randomUUID } from "node:crypto";
import { check } from "./economy.js";
import { storage } from "../shared/seasons.js";
import { plots, crops } from "../shared/rice.js";
import { widen, initialLand, production } from "../shared/land.js";
import { consume, receive } from "./trade.js";
import { stats, canFeed, pets, rides, frames, plates } from "../shared/life.js";

export function profile(p, t) {
  const {
    id,
    name,
    coat,
    model,
    charm,
    avatar = 0,
    frame = 0,
    plate = 0,
    bio = "",
    title = 0,
    pet = 0,
    petName = "",
    outfit = 0,
    ride = 0,
  } = p;
  return {
    id,
    name,
    coat,
    model,
    charm,
    avatar,
    frame,
    plate,
    bio,
    title,
    pet,
    petName,
    outfit,
    ride,
    ...Object.fromEntries(Object.keys(wear).map((k) => [k, p[k] ?? 0])),
    ...stats(p, t),
  };
}
export function tour(p, t) {
  check(p, "Không tìm thấy nông trại");
  const { size, pieces } = widen(p.land ?? initialLand());
  return {
    ...profile(p, t),
    size,
    pieces: pieces
      .filter((o) => !o.stored)
      .map(({ kind, turn, x, y, cell, level, upgraded, species, until }) => ({
        kind,
        turn,
        x,
        y,
        cell,
        level,
        upgraded,
        species,
        until,
      })),
    plots: plots(p).map(({ crop, stage, ready, duration }) => ({
      crop,
      stage,
      ready,
      duration,
    })),
  };
}
function line(s, max) {
  check(
    typeof s === "string" &&
      s.length <= max &&
      /^[\p{L}\p{M}\d .,!?…()–'-]*$/u.test(s),
    "Chỉ dùng chữ, số và dấu câu đơn giản",
  );
  return s.trim().normalize("NFC");
}
function setting(value, count) {
  check(
    Number.isInteger(value) && value >= 0 && value < count,
    "Lựa chọn không hợp lệ",
  );
  return value;
}
export function social(w, p, q, b, t) {
  check(p.version === b.version, "Dữ liệu đã đổi, hãy làm mới.");
  const op = b.op;
  let msg;
  if (op === "mount") {
    const ride = p.ride || p.lastRide;
    check(ride && owns(p, "ride", ride), "Chọn xe trong Tủ đồ");
    remember(p);
    p.lastRide = ride;
    p.ride = p.ride ? 0 : ride;
    msg = p.ride ? "Đã lên xe" : "Đã xuống xe";
  } else if (op === "style") {
    for (const type of Object.keys(groups))
      check(owns(p, type, b[type]), "Bạn chưa sở hữu món này");
    const badges = stats(p, t).badges;
    check(
      Number.isInteger(b.title) && badges[b.title],
      "Chưa mở danh hiệu này",
    );
    remember(p);
    const clothes = {
      pet: setting(b.pet, pets.length),
      ride: setting(b.ride, rides.length),
      ...Object.fromEntries(
        Object.keys(wear).map((k) => [k, setting(b[k] ?? 0, wear[k].length)]),
      ),
      petName: line(b.petName, 16),
    };
    const identity = {
      avatar: setting(b.avatar, 9),
      frame: setting(b.frame, frames.length),
      plate: setting(b.plate ?? 0, plates.length),
      title: b.title,
      bio: line(b.bio, 64),
    };
    if (b.section !== "profile") {
      if (b.ride || p.ride) p.lastRide = b.ride || p.ride;
      Object.assign(p, clothes);
    }
    if (b.section !== "closet") Object.assign(p, identity);
    msg = b.section === "closet" ? "Đã lưu tủ đồ" : "Đã lưu hồ sơ";
  } else if (op === "claim" || op === "discard") {
    const m = p.letters?.find((o) => o.id === b.id);
    check(m, "Thư không còn ở đây");
    if (op === "claim") {
      check(m.gift, "Đã nhận quà");
      check(storage(p, w.offers).free >= 1, "Kho đầy · Quà vẫn trong thư");
      receive(p, "corn", 1, 0);
      m.gift = false;
      msg = "Đã nhận 1 kg bắp";
    } else {
      check(!m.gift, "Hãy nhận quà trước");
      p.letters = p.letters.filter((o) => o !== m);
      msg = "Đã xóa thư";
    }
  } else {
    check(q && q.id !== p.id, "Hãy chọn trại khác");
    const day = Math.floor((t + 7 * 3600000) / 86400000);
    if (op === "heart" || op === "favorite") {
      const list = op === "heart" ? "liked" : "favorites";
      const remove = p[list]?.includes(q.id);
      p[list] = remove
        ? p[list].filter((id) => id !== q.id)
        : [...(p[list] || []), q.id];
      if (op === "heart") {
        q.hearts = remove
          ? (q.hearts || []).filter((id) => id !== p.id)
          : [...(q.hearts || []), p.id];
        q.version++;
      }
      msg =
        op === "heart"
          ? remove
            ? "Đã bỏ tim"
            : "Đã thả tim"
          : remove
            ? "Đã bỏ lưu"
            : "Đã lưu trại";
    } else {
      check(["water", "feed", "send"].includes(op), "Thao tác không hợp lệ");
      const daily =
        p.daily?.day === day ? p.daily : { day, water: [], feed: [], send: [] };
      check(!daily[op].includes(q.id), "Hôm nay bạn đã làm việc này rồi");
      if (op === "send") {
        const text = line(b.text, 100);
        check(text, "Viết một lời nhắn nhé");
        check(daily.send.length < 10, "Đã gửi đủ 10 thư hôm nay");
        check((q.letters?.length || 0) < 30, "Hòm thư đã đầy");
        const gift = b.gift === true;
        if (gift) {
          check(p.items.corn >= 1, "Cần 1 kg bắp trong kho");
          consume(p, "corn", 1);
        }
        q.letters = [
          { id: randomUUID(), name: p.name, from: p.id, t, text, gift },
          ...(q.letters || []),
        ];
        msg = gift ? "Đã gửi thư và 1 kg bắp" : "Đã gửi thư";
      } else {
        if (op === "water") {
          const cells = plots(q);
          const c =
            cells.find((o) => o.stage === 2) ||
            cells.find((o) => o.stage === 3 && o.ready > t);
          check(c, "Không có cây cần tưới");
          if (c.stage === 2) {
            c.stage = 3;
            c.duration = crops[c.crop ?? "paddy"].ms;
            c.ready = t + c.duration;
          } else c.ready = Math.max(t, c.ready - 15000);
          q.plots = cells;
          msg = "Đã tưới một luống";
        } else {
          const animal = q.land?.pieces.find(canFeed);
          check(animal, "Chưa có chuồng cần ăn");
          animal.until =
            t + (animal.duration = production[animal.kind][2] * 1000);
          animal.cost = 0;
          msg = "Đã cho vật nuôi ăn";
        }
        p.helps = (p.helps || 0) + 1;
      }
      daily[op].push(q.id);
      p.daily = daily;
      q.version++;
    }
  }
  p.version++;
  return msg;
}
