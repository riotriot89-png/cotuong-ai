const Dao = (() => {
  const realms =
    "Phàm Nhân|Luyện Khí|Trúc Cơ|Kết Đan|Nguyên Anh|Hóa Thần|Anh Biến|Vấn Đỉnh|Khuy Niết|Tịnh Niết|Toái Niết|Chân Tiên".split(
      "|",
    );
  const paths = ["Kiếm Tu", "Thể Tu", "Pháp Tu"];
  const skills = ["Tiên kiếm", "Đạo bào", "Tụ linh trận", "Hộ lôi phù"];
  function fresh(name, path, now) {
    return {
      name,
      path,
      lv: 0,
      g: 300,
      xp: 0,
      at: now,
      gear: [0, 0, 0, 0],
      wins: 0,
      score: 1000,
      loss: 0,
      log: [],
      day: -1,
      attempt: 0,
    };
  }
  function info(p) {
    const [a, b, c, d] = p.gear,
      scale = 1.72 ** p.lv,
      k = p.path;
    let atk = Math.round((24 + 5 * a) * scale * (k === 0 ? 1.2 : 1)),
      hp = Math.round((220 + 41 * b) * scale * (k === 1 ? 1.32 : 1)),
      def = Math.round((4 + 2 * b) * scale),
      crit = k === 0 ? 0.24 : 0.13;
    let power = Math.round(
      atk * 5 + hp * 0.6 + def * 4 + (k === 2 ? 36 * scale : 0) + d * 8,
    );
    return {
      atk,
      hp,
      def,
      crit,
      power,
      rate: 2 + c + p.lv,
      qi: 1 + c + p.lv,
      need: Math.round(60 * 2.6 ** p.lv),
      chance: Math.min(
        100,
        90 - p.lv * 4 + d * 6 + p.loss * 10 + Math.min(10, (a + b) * 2),
      ),
      cost: p.gear.map((v, i) => Math.ceil([100, 100, 250, 160][i] * 1.6 ** v)),
    };
  }
  function bank(p, now) {
    let t = Math.min(86400, Math.max(0, Math.floor((now - p.at) / 1000))),
      i = info(p);
    return { g: t * i.rate, xp: t * i.qi, t };
  }
  function fight(p, q, rng) {
    const stats = [info(p), info(q)],
      life = stats.map((x) => x.hp),
      turns = [];
    for (let n = 0; n < 60; n++) {
      let i = n % 2,
        j = 1 - i,
        s = stats[i],
        crit = rng() < s.crit,
        spell = n % 6 >= 4;
      let damage = Math.max(
        1,
        Math.round(
          s.atk *
            (0.88 + 0.24 * rng()) *
            (spell ? 1.6 : 1) *
            (crit ? 1.65 : 1) *
            (s.atk /
              (s.atk + stats[j].def * ([p, q][i].path === 2 ? 0.12 : 0.85))),
        ),
      );
      life[j] = Math.max(0, life[j] - damage);
      turns.push({ i, damage, spell, crit, life: [...life] });
      if (!life[j]) break;
    }
    return {
      name: q.name,
      at: 0,
      turns,
      max: stats.map((x) => x.hp),
      win: life[0] / stats[0].hp > life[1] / stats[1].hp,
    };
  }
  function act(p, a, val, now, players, rng = Math.random) {
    const s = info(p),
      b = bank(p, now),
      day = Math.floor((now + 7 * 3600000) / 86400000);
    const check = (ok, msg) => {
      if (!ok) throw Error(msg);
    };
    function spend(n) {
      check(p.g >= n, "Chưa đủ linh thạch");
      p.g -= n;
    }
    if (a === "claim") {
      check(b.t, "Đang tích lũy");
      p.g += b.g;
      p.xp += b.xp;
      p.at += b.t === 86400 ? now - p.at : b.t * 1000;
      return { msg: "+" + b.g + " linh thạch • +" + b.xp + " tu vi" };
    }
    if (a === "daily") {
      check(p.day !== day, "Đã điểm danh hôm nay");
      p.day = day;
      p.g += 200;
      return { msg: "+200 linh thạch" };
    }
    if (a === "buy") {
      check(
        Number.isInteger(val) && val >= 0 && val < 4 && p.gear[val] < 30,
        "Đã đạt giới hạn",
      );
      spend(s.cost[val]);
      if (val === 2) {
        p.g += b.g;
        p.xp += b.xp;
        p.at = now;
      }
      p.gear[val]++;
      return { msg: skills[val] + " tăng lên cấp " + p.gear[val] };
    }
    if (a === "trial") {
      check(p.lv < realms.length - 1 && p.xp >= s.need, "Cần thu đủ tu vi");
      if (val === true) spend(s.need * 2);
      let ok = rng() * 100 < s.chance + (val === true ? 20 : 0);
      if (ok) {
        p.g += b.g;
        p.xp += b.xp - s.need;
        p.at = now;
        p.lv++;
        p.loss = 0;
      } else {
        p.xp -= Math.ceil(s.need * 0.1);
        p.loss++;
      }
      return {
        trial: ok,
        msg: ok
          ? "Đột phá • " + realms[p.lv]
          : "Thất bại • Mất 10% tu vi yêu cầu, thêm 10% cơ hội",
      };
    }
    if (a === "pk") {
      let q = players.find((o) => o.name === val);
      check(q && q !== p, "Chọn đối thủ khác");
      check(!p.last || now - p.last >= 30000, "Chờ 30 giây giữa hai trận");
      if (p.pkDay !== day) {
        p.pkDay = day;
        p.attempt = 0;
      }
      check(p.attempt < 10, "Hết 10 lượt PK hôm nay");
      let replay = fight(p, q, rng);
      replay.at = now;
      p.last = now;
      p.attempt++;
      let delta = replay.win
        ? Math.max(2, Math.round(32 / (1 + 10 ** ((p.score - q.score) / 400))))
        : -10;
      p.score = Math.max(0, p.score + delta);
      if (replay.win) {
        p.wins++;
        p.g += 80;
      }
      replay.delta = delta;
      p.log = [replay, ...p.log].slice(0, 3);
      return { replay };
    }
    throw Error("Thao tác không hợp lệ");
  }
  return { fresh, info, bank, act, fight, realms, skills, paths };
})();
if (typeof module !== "undefined") module.exports = Dao;
