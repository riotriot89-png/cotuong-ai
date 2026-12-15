const Dao = (() => {
  const realms =
    "Phàm Nhân|Luyện Khí|Trúc Cơ|Kết Đan|Nguyên Anh|Hóa Thần|Anh Biến|Vấn Đỉnh|Khuy Niết|Tịnh Niết|Toái Niết|Chân Tiên".split(
      "|",
    );
  const paths = ["Kiếm Tu", "Thể Tu", "Pháp Tu"];
  const mountBonus = [
    0, 5, 10, 15, 6, 7, 8, 9, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22,
  ];
  // Append-only indices preserve existing bags and admin price overrides.
  const petBonus = [
    0, 8, 16, 24, 9, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 25, 26,
    27,
  ];
  const gifts = [null, 0, 60, 2, 61, 39, 1];
  const skills = ["Tiên kiếm", "Đạo bào", "Tụ linh trận", "Hộ lôi phù"];
  function fresh(name, path, now) {
    return {
      name,
      path,
      lv: 0,
      g: 100,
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
    const need = [
      2400, 14400, 54000, 162000, 400000, 900000, 1800000, 3400000, 6000000,
      10000000, 16000000, 16000000,
    ][p.lv];
    const stage =
      p.xp >= need ? "Viên mãn" : p.xp >= need / 2 ? "Trung kỳ" : "Sơ kỳ";
    const level = Math.min(p.lv, 10);
    const storm = { level, waves: 3 + Math.floor(level * 0.6) };
    let power = Math.round(
      atk * 5 + hp * 0.6 + def * 4 + (k === 2 ? 36 * scale : 0) + d * 8,
    );
    return {
      atk,
      hp,
      def,
      crit,
      power,
      hourly: 60 + 12 * c + 6 * p.lv,
      trialCost: 250 + 50 * p.lv,
      qi: ((30 + 12 * c + 18 * p.lv) * (100 + (petBonus[p.pet] || 0))) / 100,
      bonus: mountBonus[p.mount] || 0,
      need,
      stage,
      storm,
      requiresAid: p.lv >= 6 && p.lv < 11,
      lossPercent: 12 + level * 2,
      penalty: Math.ceil((need * (12 + level * 2)) / 100),
      settle: [
        1800, 5400, 14400, 28800, 57600, 86400, 172800, 259200, 345600, 518400,
        0, 0,
      ][p.lv],
      chance: Math.min(
        100,
        [86, 79, 72, 65, 58, 50, 42, 34, 26, 18, 10][level] +
          Math.min(16, d * 2) +
          Math.min(6, a + b) +
          (p.seal ? 15 : 0) +
          (p.loss || 0) * 8,
      ),
      cost: p.gear.map((v, i) =>
        Math.ceil([100, 100, 250, 160][i] * (1 + 0.45 * v + 0.16 * v * v)),
      ),
    };
  }
  function bank(p, now) {
    let t = Math.min(86400, Math.max(0, Math.floor((now - p.at) / 1000))),
      i = info(p);
    const elapsed = t + (p.carry || 0),
      rounds = Math.floor(elapsed / 30),
      carry = elapsed % 30;
    const boosted = Math.min(rounds, p.boost || 0);
    // Keep fractions across claims and equipment changes.
    // 360000 subunits per stone. Old saves held dust in hundredths.
    const gold =
      t * i.hourly * (100 + i.bonus) + (p.goldCarry ?? (p.dust || 0) * 3600);
    const units = Math.round(i.qi * 100);
    const total = units * rounds + (units / 2) * boosted + (p.qiDust || 0);
    return {
      next: Math.floor(
        ((total % 100) + units * (boosted < (p.boost || 0) ? 1.5 : 1)) / 100,
      ),
      qiDust: total % 100,
      g: Math.floor(gold / 360000),
      goldCarry: gold % 360000,
      xp: Math.floor(total / 100),
      t,
      carry,
      boosted,
    };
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
      skins: [p.skin || 0, q.skin || 0],
      at: 0,
      turns,
      max: stats.map((x) => x.hp),
      win: life[0] / stats[0].hp > life[1] / stats[1].hp,
    };
  }

  const goods = [
    ["Tụ Khí Đan", "Nhận ngay 60 tu vi", 300, "orb"],
    ["Lôi Ấn", "Cộng 15 điểm phần trăm cho lần độ kiếp kế tiếp", 500, "bolt"],
    ["Linh Phù", "Nhận 600 tu vi", 2400, "scroll"],
    ["Kim Quang", "Vành nhật quế dát vàng", 6000, "crown", "aura", 1],
    ["Bích Liên", "Cánh sen ngọc nở theo nhịp thở", 2800, "orb", "aura", 2],
    ["Hàn Sương", "Sáu nhánh băng và bụi tuyết", 4200, "orb", "aura", 3],
    ["Xích Diễm", "Tám đuôi lửa đỏ cuộn tròn", 6500, "orb", "aura", 4],
    ["Đào Hoa", "Hoa năm cánh, mưa đào hồng", 8500, "orb", "aura", 5],
    ["Tinh Đẩu", "Chòm sao lam nối thành tinh đồ", 12500, "orb", "aura", 6],
    ["Thiên Lôi", "Lưới điện tím và phù văn", 18000, "orb", "aura", 7],
    ["Nhật Thực", "Vầng nhật thực viền đồng đỏ", 30000, "orb", "aura", 8],
    ["Cửu Thiên", "Chín tầng cánh ngũ sắc", 52000, "orb", "aura", 9],
    ["Thanh Long", "Rồng ngọc uốn quanh", 2000, "", "frame", 1],
    ["Tuyết Sơn", "Bạc lạnh và băng tinh", 3500, "", "frame", 2],
    ["Hỏa Phượng", "Đôi cánh chu sa", 5000, "", "frame", 3],
    ["Anh Đào", "Cành hoa đầu xuân", 7200, "", "frame", 4],
    ["Bạch Hạc", "Lông vũ trắng ngà", 9200, "", "frame", 5],
    ["Hắc Diệu", "Sừng đá hắc diệu", 14500, "", "frame", 6],
    ["Kim Long", "Long ấn hoàng kim", 22000, "", "frame", 7],
    ["Tử Vi", "Tinh vân tím", 33000, "", "frame", 8],
    ["Trúc Cơ Đan", "Nhận 1.500 tu vi", 6600, "orb", "xp", 1500],
    ["Ngọc Tủy", "Nhận 4.800 tu vi", 21600, "gem", "xp", 4800],
    [
      "Tẩy Tủy Đan",
      "Đổi sang Kiếm Tu · tăng bạo kích",
      4500,
      "swords",
      "path",
      0,
    ],
    [
      "Kim Cốt Đan",
      "Đổi sang Thể Tu · tăng sinh lực",
      4500,
      "crown",
      "path",
      1,
    ],
    ["Ngộ Đạo Đan", "Đổi sang Pháp Tu · xuyên giáp", 4500, "scroll", "path", 2],
    ["Hồng Liên", "Sen hồng tám cánh", 2800, "", "frame", 9],
    ["Băng Luân", "Mười hai tinh thể lam", 5200, "", "frame", 10],
    ["Thái Dương", "Nhật miện sáu tia", 8500, "", "frame", 11],
    ["Ngũ Tinh", "Năm sao thạch anh tím", 12000, "", "frame", 12],
    ["Bích Ngọc", "Mười lá ngọc lục bảo", 18500, "", "frame", 13],
    ["Xích Diệm", "Bảy ngọn lửa đỏ", 26000, "", "frame", 14],
    ["Hải Vương", "Bốn cực biển sâu", 39000, "", "frame", 15],
    ["Cửu Sắc", "Chín cánh pha lê hồng tím", 55000, "", "frame", 16],
    ["Vân Hạc", "Linh thạch +5%", 4800, "", "mount", 1, 0],
    ["Hải Dực", "Linh thạch +10%", 36000, "", "mount", 2, 2],
    ["Thanh Giao", "Linh thạch +15%", 160000, "", "mount", 3, 4],
    ["Ngọc Thố", "Tu vi +8%", 3000, "", "pet", 1, 0],
    ["Xích Hồ", "Tu vi +16%", 24000, "", "pet", 2, 2],
    ["Tinh Kiêu", "Tu vi +24%", 120000, "", "pet", 3, 4],
    [
      "Trúc Lộ",
      "Tăng 50% tu vi trong 20 lượt (10 phút)",
      1800,
      "orb",
      "boost",
      20,
    ],
    [
      "Tụ Linh Hương",
      "Tăng 50% tu vi trong 120 lượt (1 giờ)",
      9600,
      "scroll",
      "boost",
      120,
    ],
    [
      "Động Thiên Phù",
      "Tăng 50% tu vi trong 480 lượt (4 giờ)",
      34000,
      "scroll",
      "boost",
      480,
    ],
    ["Thái Hư Đan", "Nhận ngay 12.000 tu vi", 48000, "orb", "xp", 12000],
    ["Tiên Tủy", "Nhận ngay 36.000 tu vi", 135000, "gem", "xp", 36000],
    ["Cửu Chuyển Đan", "Nhận ngay 100.000 tu vi", 360000, "orb", "xp", 100000],
    ...[
      "Băng Hổ",
      "Chu Tước",
      "U Lang",
      "Tiên Lộc",
      "Huyền Vũ",
      "Viêm Sư",
      "Thiên Mã",
      "Ngọc Kỳ Lân",
      "Thần Tượng",
      "Lam Long",
      "Kim Bằng",
      "Cửu Vĩ",
      "Ảnh Báo",
      "Khổng Tước",
      "Kim Long",
    ].map((name, i) => [
      name,
      "Linh thạch +" + mountBonus[i + 4] + "%",
      [
        8000, 12000, 18000, 26000, 49000, 68000, 90000, 125000, 185000, 212000,
        245000, 285000, 330000, 390000, 460000,
      ][i],
      "",
      "mount",
      i + 4,
      [0, 1, 1, 2, 2, 3, 3, 4, 5, 5, 6, 7, 8, 9, 10][i],
    ]),
    ["Linh Chi", "Nhận ngay 240 tu vi", 1000, "gem", "xp", 240],
    [
      "Ngọc Lộ",
      "Tăng 50% tu vi trong 60 lượt (30 phút)",
      4900,
      "orb",
      "boost",
      60,
    ],
    ["Thiên Thư", "Nhận ngay 3.000 tu vi", 12500, "scroll", "xp", 3000],

    ..."Tiểu Hổ|Long Nhi|Trúc Bảo|Hoa Lộc|Tuyết Báo|Bạch Khổng|Phượng Nhi|Tử Lang|Liên Quy|Đào Miêu|Kim Sư|Băng Vũ|Mộng Điệp|Dạ Báo|Hạt Dẻ|Bích Vũ|Tuyết Hồ"
      .split("|")
      .map((name, i) => [
        name,
        "Tu vi +" + petBonus[i + 4] + "%",
        5000 + 600 * i * i,
        "",
        "pet",
        i + 4,
        Math.floor(i / 3),
      ]),
    ..."Thủy Liên|Xích Luân|Ngân Tinh|Vân Nguyệt|Lôi Vực|Hồng Liên|Phong Nhãn|Kim Ô|Hàn Nguyệt|Thiên Phạt|Tử Liên|Huyết Vũ|Bắc Đẩu|Nhật Nguyệt|Lôi Hỏa|Thanh Liên|Thiên Phong|Vạn Tinh|Nguyệt Thực|Hỗn Nguyên"
      .split("|")
      .map((name, i) => [
        name,
        [
          "Cánh sen nở theo nhịp",
          "Dải lụa xoáy",
          "Sao băng và tinh đồ",
          "Quỹ đạo trăng khuyết",
          "Mạch sét phân nhánh",
        ][i % 5],
        3600 + i * i * 330,
        "",
        "aura",
        10 + i,
      ]),
    ..."Xích Đế|Băng Tâm|Kim Hoàng|Đào Yêu|Tử Huyền|Thanh Trúc|Vân Lão|Bạch Ngọc|Hải Vân|Hồng Dạ|Tùng Quân|Tử Hà|Tinh Chủ|Bích Hải|Viêm Đế"
      .split("|")
      .map((name, i) => [
        name,
        "Ngoại hình · Giữ nguyên chỉ số",
        5000 + i * i * 850,
        "",
        "skin",
        i + 1,
      ]),
    ..."Kim Diệp|Lam Nguyệt|Huyết Tinh|Bích Điệp|Phượng Miện|Tuyết Hoa|Nhật Quang|Tử Tinh|Hải Châu|Xích Vũ|Tinh Hà|Cửu Long"
      .split("|")
      .map((name, i) => [
        name,
        "Khung động · " +
          [
            "Lá ngọc",
            "Trăng đôi",
            "Pha lê",
            "Cánh bướm",
            "Vương miện",
            "Hoa tuyết",
          ][i % 6],
        4100 + 750 * i * i,
        "",
        "frame",
        i + 17,
      ]),
    ..."Hỏa Vũ|Tuyết Dực|Nguyệt Ưng|Điệp Diệp|Hoa Vũ|Nhật Tinh|Hàn Tinh|Nguyệt Tinh|Bích Tinh|Đào Tinh|Viêm Vân|Lam Triều|Tử Nguyệt|Phong Đằng|Mộng Hoa|Phượng Điệp|Tuyết Điệp|Nguyệt Điệp|Linh Điệp|Tiên Điệp"
      .split("|")
      .map((name, i) => [
        name,
        ["Cánh lửa", "Băng tinh", "Trăng khuyết", "Lá đôi", "Đài sen"][i % 5] +
          " · " +
          ["Lông vũ", "Tinh thạch", "Mây cuộn", "Cánh bướm"][Math.floor(i / 5)],
        3400 + 300 * i * i,
        "",
        "frame",
        29 + i,
      ]),
    ..."Hỏa Tâm|Tuyết Ảnh|Trăng Non|Thanh Chi|Đào Phai|Kim Tước|Băng Trì|Tinh Tú|Lục Bảo|Hồng Trà|Nắng Hạ|Sương Mai|Dạ Khúc|Lá Thu|Tường Vi|Xích Thành|Hải Đăng|Trăng Tàn|Ngọc Tỷ|Hải Đường|Thiên Vương|Cực Quang|Ngân Hà|Trường Sinh|Vạn Hoa"
      .split("|")
      .map((name, i) => [
        name,
        ["Ánh lụa", "Tinh quang", "Nhật thực", "Ngọc lưu ly", "Thiên hà"][
          Math.floor(i / 5)
        ] + " · Viền tên",
        1800 + 175 * i * i,
        "",
        "title",
        1 + i,
      ]),
  ];
  const goals = [
    ["Điểm danh", 1, 10],
    ["Thu hoạch linh thạch", 300, 25],
    ["Nâng cấp Động phủ", 1, 35],
    ["Độ kiếp", 1, 50],
    ["Tích lũy tu vi", 1200, 15],
    ["So tài ở Đấu trường", 2, 20],
  ];
  function daily(p, now) {
    let day = Math.floor((now + 25200000) / 86400000);
    const old = p.tasks?.day === day ? p.tasks : null;
    return {
      day,
      counts: goals.map(
        (_, i) => old?.counts[i] ?? (i === 0 && p.day === day ? 1 : 0),
      ),
      taken: old?.taken || [],
    };
  }
  function act(p, a, val, now, players, rng = Math.random, offers = {}, quote) {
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

    let tasks = (p.tasks = daily(p, now));
    function settle() {
      tasks.counts[1] += b.g;
      tasks.counts[4] += b.xp;
      p.g += b.g;
      p.xp += b.xp;
      p.carry = b.carry;
      p.goldCarry = b.goldCarry;
      p.qiDust = b.qiDust;
      p.boost = (p.boost || 0) - b.boosted;
      p.at = b.t === 86400 ? now : p.at + b.t * 1000;
    }
    if (a === "mission") {
      check(
        Number.isInteger(val) && val >= 0 && val < goals.length,
        "Sai nhiệm vụ",
      );
      check(
        !tasks.taken.includes(val) && tasks.counts[val] >= goals[val][1],
        "Chưa thể nhận thưởng",
      );
      tasks.taken.push(val);
      p.g += goals[val][2];
      return { msg: "Đã nhận " + goals[val][2] + " linh thạch" };
    }
    if (a === "order" || a === "consume") {
      check(
        Number.isInteger(val) && val >= 0 && val < goods.length,
        "Sai vật phẩm",
      );
      const item = goods[val];
      p.bag ??= [];
      const kind = item[4],
        code = item[5],
        wear = ["frame", "aura", "mount", "pet", "skin", "title"].includes(
          kind,
        );
      if (p.goldAura && p.aura == null) p.aura = 1;
      function equip(v) {
        if (kind === "pet" || kind === "mount") settle();
        p[kind] = v;
        if (kind === "aura") p.goldAura = v === 1;
      }
      if (a === "order") {
        const price = offers[val] ?? item[2];
        check(price > 0, "Mặt hàng đang tạm ẩn");
        check(price === quote, "Giá đã thay đổi, mở lại cửa hàng");
        check(!wear || !p.bag[val], "Đã sở hữu");
        check(p.lv >= (item[6] || 0), "Cần đạt " + realms[item[6]]);
        spend(price);
        p.bag[val] = (p.bag[val] || 0) + 1;
        if (wear) equip(code);
        return { msg: "Đã mua " + item[0] };
      }
      check(p.bag[val] > 0, "Chưa sở hữu vật phẩm");
      if (wear) {
        equip(p[kind] === code ? 0 : code);
        return {
          msg: p[kind] ? "Đã trang bị " + item[0] : "Đã tháo " + item[0],
        };
      }
      if (kind === "path") {
        check(p.path !== code, "Đang tu luyện hệ này");
        p.path = code;
      } else if (kind === "boost") {
        settle();
        p.boost += code;
      } else if (kind === "xp") {
        p.xp += code;
      } else if (val === 1) {
        check(!p.seal && p.lv < 11 && s.chance < 100, "Không cần thêm Lôi Ấn");
        p.seal = true;
      } else p.xp += val === 0 ? 60 : 600;
      p.bag[val]--;
      return { msg: "Đã dùng " + item[0] };
    }
    if (a === "claim") {
      check(b.t, "Đang tích lũy");
      settle();
      return { msg: "+" + b.g + " linh thạch • +" + b.xp + " tu vi" };
    }
    if (a === "daily") {
      check(p.day !== day, "Đã điểm danh hôm nay");
      p.checkins = (p.checkins || 0) + 1;
      const gift = gifts[(p.checkins - 1) % 7];
      if (gift != null) {
        p.bag ??= [];
        p.bag[gift] = (p.bag[gift] || 0) + 1;
      }
      p.day = day;
      tasks.counts[0] = 1;
      p.g += 30;
      return {
        msg: "+30 linh thạch" + (gift == null ? "" : " · " + goods[gift][0]),
      };
    }
    if (a === "buy") {
      check(
        Number.isInteger(val) && val >= 0 && val < 4 && p.gear[val] < 30,
        "Đã đạt giới hạn",
      );
      spend(s.cost[val]);
      if (val === 2) {
        settle();
      }
      p.gear[val]++;
      tasks.counts[2]++;
      return { msg: skills[val] + " tăng lên cấp " + p.gear[val] };
    }
    if (a === "trial") {
      check(p.lv < realms.length - 1, "Đã phi thăng");
      check(p.xp >= s.need, "Cần đạt Viên mãn để độ kiếp");
      check(now >= (p.restUntil || 0), "Cảnh giới chưa ổn định");
      check(
        !s.requiresAid || p.seal || val === true,
        "Cần Lôi Ấn hoặc dùng đan để độ kiếp",
      );
      if (val === true) spend(s.trialCost);
      tasks.counts[3]++;
      p.seal = false;
      let ok = rng() * 100 < s.chance + (val === true ? 10 : 0);
      if (ok) {
        settle();
        p.xp -= s.need;
        p.restUntil = now + s.settle * 1000;
        p.lv++;
        p.loss = 0;
      } else {
        p.xp -= s.penalty;
        p.loss++;
      }
      return {
        trial: ok,
        storm: s.storm,
        msg: ok
          ? "Đột phá • " + realms[p.lv]
          : "Thất bại • Mất " +
            s.penalty.toLocaleString("vi-VN") +
            " tu vi, cộng 8 điểm phần trăm lần sau",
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
      tasks.counts[5]++;
      let delta = replay.win
        ? Math.max(2, Math.round(32 / (1 + 10 ** ((p.score - q.score) / 400))))
        : -10;
      p.score = Math.max(0, p.score + delta);
      if (replay.win) {
        p.wins++;
        p.g += 8;
      }
      replay.delta = delta;
      p.log = [replay, ...p.log].slice(0, 3);
      return { replay };
    }
    throw Error("Thao tác không hợp lệ");
  }
  return {
    goods,
    gifts,
    companion: (p, k) =>
      goods.find((x) => x[4] === k && x[5] === p[k])?.[0] || "Chưa trang bị",
    goals,
    daily,
    fresh,
    info,
    bank,
    act,
    fight,
    realms,
    skills,
    paths,
  };
})();
if (typeof module !== "undefined") module.exports = Dao;
