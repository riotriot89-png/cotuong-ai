const Dao = (() => {
  const realms =
    "Phàm Nhân|Luyện Khí|Trúc Cơ|Kết Đan|Nguyên Anh|Hóa Thần|Anh Biến|Vấn Đỉnh|Khuy Niết|Tịnh Niết|Toái Niết|Chân Tiên".split(
      "|",
    );
  const paths = ["Kiếm Tu", "Thể Tu", "Pháp Tu", "Ma Tu", "Đan Tu", "Ngự Thú"];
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
    let atk = Math.round(
        (24 + 5 * a) * scale * [1.16, 1, 1.125, 1.14, 1.13, 1.145][k],
      ),
      hp = Math.round((220 + 41 * b) * scale * (k === 1 ? 1.23 : 1)),
      def = Math.round((4 + 2 * b) * scale),
      crit = k === 0 ? 0.24 : 0.13;
    const relic = p.relic || [];
    atk = Math.round(
      atk *
        (1 +
          0.015 * ((relic[0] || 0) + (relic[2] || 0)) +
          0.012 * (p.talent?.[0] || 0)),
    );
    hp = Math.round(
      hp *
        (1 +
          0.015 * ((relic[1] || 0) + (relic[3] || 0)) +
          0.012 * (p.talent?.[1] || 0)),
    );
    def = Math.round(def * (1 + 0.04 * (relic[4] || 0)));
    crit += 0.005 * (relic[5] || 0) + 0.006 * (p.talent?.[2] || 0);
    const stones = p.socket || [];
    atk = Math.round(atk * (1 + 0.01 * stones.filter((v) => v === 1).length));
    hp = Math.round(hp * (1 + 0.01 * stones.filter((v) => v === 2).length));
    crit += 0.004 * stones.filter((v) => v === 3).length;
    const plus = p.enhance || [];
    atk += Math.round(((plus[0] || 0) + (plus[2] || 0)) * scale);
    hp += Math.round(((plus[1] || 0) + (plus[3] || 0)) * 6 * scale);
    def += Math.round((plus[4] || 0) * scale);
    crit += (plus[5] || 0) * 0.003;
    const equipped = p.sets || [];
    const bonus = (i) => [0, 0.018, 0.024, 0.03, 0.036][equipped[i] || 0];
    const harmony = [1, 2, 3, 4].reduce(
      (n, j) =>
        n + Math.floor(equipped.filter((x) => x === j).length / 3) * 0.012,
      0,
    );
    atk = Math.round(atk * (1 + bonus(0) + bonus(2) + harmony));
    hp = Math.round(hp * (1 + bonus(1) + bonus(3) + harmony));
    def = Math.round(def * (1 + 2 * bonus(4)));
    crit += bonus(5) / 2;
    if (p.wild) {
      hp = Math.round(hp * (0.66 + 0.11 * p.rank));
      atk = Math.round(atk * (0.7 + 0.1 * p.rank));
    }
    const need = [
      2400, 14400, 54000, 162000, 400000, 900000, 1800000, 3400000, 6000000,
      10000000, 16000000, 16000000,
    ][p.lv];
    const stage =
      p.xp >= need ? "Viên mãn" : p.xp >= need / 2 ? "Trung kỳ" : "Sơ kỳ";
    const level = Math.min(p.lv, 10);
    const storm = { level, waves: 3 + Math.floor(level * 0.6) };
    let power = Math.round(
      atk * 5 +
        hp * 0.6 +
        def * 4 +
        (k === 2 ? 36 * scale : 0) +
        d * 8 +
        4 * (p.relic?.[5] || 0) +
        4 * (p.talent?.[2] || 0) +
        (plus[5] || 0) * 3 +
        bonus(5) * 500,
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
          (p.ward ? 5 : 0) +
          (p.pet ? 2 : 0) +
          Math.min(3, Math.floor((p.merit || 0) / 9)) +
          (p.loss || 0) * 8,
      ),
      cost: p.gear.map((v, i) =>
        Math.ceil([100, 100, 250, 160][i] * (1 + 0.45 * v + 0.16 * v * v)),
      ),
    };
  }
  const idleCap = 14400;
  function bank(p, now) {
    let t = Math.min(idleCap, Math.max(0, Math.floor((now - p.at) / 1000))),
      i = info(p);
    const elapsed = t + (p.carry || 0),
      rounds = Math.floor(elapsed / 30),
      carry = elapsed % 30;
    const boosted = Math.min(rounds, p.boost || 0);
    // Keep fractions across claims and equipment changes.
    // 360000 subunits per stone. Old saves held dust in hundredths.
    const gold =
      (t * i.hourly * (100 + i.bonus)) / 20 +
      (p.goldCarry ?? (p.dust || 0) * 3600);
    const units = Math.round(i.qi * 5);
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
  const prey = [4, 0, 1, 5, 3, 2];
  const ultimates = [
    "Vạn Kiếm Quy Tông",
    "Kim Cang Bất Hoại",
    "Cửu Thiên Thần Lôi",
    "Huyết Nguyệt Ma Công",
    "Thần Nông Hồi Thiên",
    "Vạn Thú Triều Tông",
  ];
  function fight(p, q, rng = Math.random, health = 100) {
    const heroes = [p, q],
      stats = heroes.map(info),
      life = stats.map((x) => x.hp),
      turns = [];
    life[0] = Math.max(1, Math.round((life[0] * health) / 100));
    const initial = [...life];
    const first = rng() < 0.5 ? 0 : 1;
    for (let n = 0; n < 60; n++) {
      const i = (first + n) % 2,
        j = 1 - i,
        s = stats[i],
        k = heroes[i].path,
        enemy = heroes[j].path;
      const round = Math.floor(n / 2),
        spell = round % 3 === 2,
        crit = rng() < s.crit;
      const dodge = !spell && rng() < 0.05,
        block = !dodge && rng() < 0.12;
      const mult = [1.6, 1.6, 1.85, 1.6, 1.6, 1.98][k];
      const armor = stats[j].def * (k === 2 ? 0.61 : 0.85);
      const advantage =
        prey[k] === enemy ? 1.012 : prey[enemy] === k ? 0.988 : 1;
      let damage = dodge
        ? 0
        : Math.max(
            1,
            Math.round(
              (s.atk *
                advantage *
                (0.88 + 0.24 * rng()) *
                (spell ? mult : 1) *
                (crit ? 1.65 : 1) *
                (block ? 0.65 : 1) *
                s.atk) /
                (s.atk + armor),
            ),
          );
      damage = Math.min(life[j], damage);
      life[j] -= damage;
      const heal = Math.min(
        s.hp - life[i],
        Math.round(
          k === 3 ? damage * 0.13 : k === 4 && spell ? s.hp * 0.055 : 0,
        ),
      );
      life[i] += heal;
      const reflect =
        enemy === 1 ? Math.min(life[i] - 1, Math.round(damage * 0.045)) : 0;
      life[i] -= reflect;
      turns.push({
        i,
        damage,
        spell,
        crit: crit && !dodge,
        dodge,
        block,
        heal,
        reflect,
        life: [...life],
      });
      if (!life[j]) break;
    }
    const diff = life[0] / stats[0].hp - life[1] / stats[1].hp;
    return {
      name: q.name,
      initial,
      at: 0,
      pets: heroes.map((x) => x.pet || 0),
      skins: heroes.map((x) => x.skin || 0),
      paths: heroes.map((x) => x.path),
      turns,
      max: stats.map((x) => x.hp),
      win: diff === 0 ? rng() < 0.5 : diff > 0,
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
    ["Kiếm linh thạch", 300, 25],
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
  const lands =
    "Thanh Vân Sơn|Trúc Nguyệt Lâm|Kim Điền|Linh Thú Cốc|Lam Tuyền Động|Vạn Kiếm Sơn|Tuyết Môn|Đào Hoa Nhai|Huyết Ma Động|Hắc Nham Sơn|Cổ Tiên Di Tích|Trầm Hải Thành|Hoàng Sa Quan|Thiên Ngoại Thiên|Tinh Hà Thác|Hư Không Chi Hải|Long Cung|Lôi Tháp|Cửu Trùng Thiên|Liên Đài|Nhật Thực Cốc|Bắc Quang Hồ|Xích Phong Điện|Long Cốt Khư|Lưu Ly Thành|Thái Dương Đàn|Vân Thê|Hắc Tinh Môn|Ngân Đảo|Thần Giới".split(
      "|",
    );
  const gates = [
    0, 0, 0, 1, 1, 2, 2, 2, 3, 3, 4, 4, 4, 5, 5, 6, 6, 6, 7, 7, 8, 8, 8, 9, 9,
    10, 10, 10, 11, 11,
  ];
  // Original nine areas retain their saved victory and commission indices.
  const keys = [
    0, 9, 10, 1, 11, 2, 12, 13, 3, 14, 4, 15, 16, 5, 17, 6, 18, 19, 7, 20, 21,
    22, 23, 24, 25, 26, 27, 28, 29, 8,
  ];
  const spirits = [
    "Sơn Hổ",
    "Linh Lộc",
    "Băng Lang",
    "Nham Ma",
    "Kim Sư",
    "Nguyệt Hồ",
    "Huyền Xà",
    "Chu Tước",
    "Thiên Long",
  ];
  const herbs = ["Hồng thảo", "Thanh diệp"];
  const ores = ["Huyền tinh", "Thiên ngọc", "Long tủy", "Thần sa"];
  const sets = ["Xích Diệm", "Thiên Thanh", "Long Hồn", "Thái Hư"];
  const stages = [3, 5, 8, 10];
  const remedies = [
    ["Bình máu nhỏ", 0, 20],
    ["Bình thể lực nhỏ", 1, 20],
    ["Huyết liên đan", 0, 55],
    ["Tụ lực đan", 1, 55],
  ];
  remedies.forEach(([name, k, n], i) =>
    goods.push([
      name,
      "Hồi " + n + (k ? " thể lực" : "% máu săn quái"),
      i < 2 ? 5 : 0,
      k ? "bolt" : "orb",
      "tonic",
      i,
    ]),
  );
  const honors =
    "Lưu Vân|Nguyệt Ảnh|Kim Ô|Hổ Phách|Bích Hải|Kiếm Tâm|Tuyết Vũ|Hồng Liên|Huyết Nguyệt|Nham Tâm|Tiên Ấn|Hải Thần|Sa Hoàng|Thiên Mệnh|Tinh Quang|Vô Cực|Long Uy|Lôi Đình|Cửu Tiêu|Liên Tâm|Dạ Hành|Hàn Quang|Phượng Hoàng|Long Đế|Ngọc Lưu Ly|Nhật Miện|Thăng Tiên|Hắc Đế|Ngân Hà|Chí Tôn".split(
      "|",
    );
  lands.forEach((name, i) =>
    goods.push([
      honors[i],
      "Viền tên · Hạ đủ 4 loại quái tại " + name,
      0,
      "",
      "title",
      26 + i,
    ]),
  );
  const basic = [0, 1, 2, 39, 172, 173];
  function position(p, t) {
    const trip = p.trip;
    return trip && t < trip.end
      ? {
          zone: trip.from,
          to: trip.to,
          left: Math.ceil((trip.end - t) / 1000),
          duration: trip.duration,
        }
      : { zone: trip?.to ?? 0, left: 0 };
  }
  function seconds(from, to) {
    return 30 + Math.round((30 * Math.max(0, Math.abs(from - to) - 1)) / 28);
  }
  function vital(p, t) {
    const s = p.survival || { hp: 100, energy: 100, at: t };
    const ticks = Math.max(0, Math.floor((t - s.at) / 30000));
    return {
      hp: Math.min(100, s.hp + ticks * 3),
      energy: Math.min(100, s.energy + ticks * 2),
      at: s.at + ticks * 30000,
    };
  }
  const encounterRates = [55, 28, 13, 4];
  const huntCost = 5;
  function encounter(roll) {
    let threshold = 0;
    for (let k = 0; k < encounterRates.length; k++) {
      threshold += encounterRates[k];
      if (roll < threshold / 100) return k;
    }
    throw Error("Tỷ lệ gặp quái không hợp lệ");
  }
  function foe(zone, k) {
    const art = (zone * 5 + k * 2) % 9;
    const tier = stages.filter((x) => gates[zone] >= x).length - 1;
    return {
      art,
      name:
        spirits[art] +
        " · " +
        ["Du đãng", "Canh giữ", "Tinh anh", "Thủ lĩnh"][k],
      cost: huntCost,
      chance: encounterRates[k],
      herbRate: [65, 75, 90, 100][k],
      mineralRate: [75, 85, 95, 100][k],
      oreRate: [12, 25, 55, 95][k],
      tier,
      herbs: [
        [2, 1],
        [1, 2],
        [3, 2],
        [3, 3],
      ][k],
    };
  }
  function recipe(code) {
    const slot = code % 6,
      tier = Math.floor(code / 6);
    return {
      slot,
      tier,
      name: sets[tier] + " · " + slots[slot],
      lv: stages[tier],
      grade: 5 + tier,
      ore: 3 + 2 * tier,
      base: 12 + tier * 6,
    };
  }
  function rareNeed(n) {
    return n >= 4 && n < 8 ? n - 4 : -1;
  }
  const slots = [
    "Pháp bảo",
    "Đạo bào",
    "Nhẫn",
    "Dây chuyền",
    "Ngọc bội",
    "Giày",
  ];
  const grades = [
    "Chưa tạo",
    "Phàm",
    "Hạ",
    "Trung",
    "Thượng",
    "Cực",
    "Tiên",
    "Thần",
    "Hỗn Độn",
  ];
  const minerals = ["Tinh thiết", "Ngọc thạch", "Linh sa"];
  function season(now) {
    return Math.floor((now + 7 * 3600000) / 28800000);
  }
  function raid(players, now) {
    const key = season(now);
    const ranks = players
      .filter((o) => o.raid?.key === key)
      .map((o) => ({ name: o.name, dmg: o.raid.dmg }))
      .sort((a, b) => b.dmg - a.dmg);
    return {
      key,
      ranks,
      hp: Math.max(0, 3000 - ranks.reduce((s, o) => s + o.dmg, 0)),
    };
  }
  function upgrade(p, i) {
    const current = p.enhance?.[i] || 0;
    return {
      current,
      limit: Math.min(12, 2 * (p.relic?.[i] || 0)),
      gold: 100 + 50 * current * current,
      ore: 1 + Math.floor(current / 2),
    };
  }
  function hunt(p, v, now, kind = 0) {
    const s = info(p),
      day = daily(p, now).day;
    const bonus = Math.max(0, 6 - (p.travel?.day === day ? p.travel.runs : 0));
    const lv = gates[v];
    const rate = [
      160, 580, 1400, 3100, 5400, 9000, 13800, 20000, 30000, 41500, 56000,
      66000,
    ][lv];
    const factor = (bonus ? 1.5 : 1) * [1, 1.25, 1.5, 2][kind];
    const coinUnits =
      (4 + lv + Math.floor(p.gear[2] / 3)) * factor * 2 * (100 + s.bonus) +
      (p.huntCarry || 0);
    return {
      lv,
      bonus,
      carry: coinUnits % 200,
      gold: Math.floor(coinUnits / 200),
      xp: Math.round(
        rate *
          factor *
          (1 + p.gear[2] * 0.015) *
          (1 + (petBonus[p.pet] || 0) / 100) *
          (bank(p, now).boosted < (p.boost || 0) ? 1.5 : 1),
      ),
      amount: 1 + Math.floor(lv / 3) + (bonus ? 1 : 0),
    };
  }
  function journey(p, a, v, now, players, rng, check, spend) {
    const day = Math.floor((now + 7 * 3600000) / 86400000);
    const today = p.travel?.day === day ? p.travel : { day, runs: 0 };
    const mats = (p.mats ??= [0, 0, 0]),
      relic = (p.relic ??= Array(6).fill(0)),
      talent = (p.talent ??= [0, 0, 0]);
    const index = (n) =>
      check(Number.isInteger(v) && v >= 0 && v < n, "Mục không tồn tại");
    function pay(i, c) {
      check(mats[i] >= c, "Thiếu " + minerals[i]);
      mats[i] -= c;
    }
    const loc = position(p, now);
    if (a === "move") {
      index(lands.length);
      check(gates[v] <= p.lv, "Chưa đủ cảnh giới");
      check(!loc.left && loc.zone !== v, "Đã ở đây hoặc đang di chuyển");
      const duration = seconds(loc.zone, v);
      p.trip = { from: loc.zone, to: v, duration, end: now + duration * 1000 };
      return { msg: "Đang đến " + lands[v] };
    }
    if (a === "brew") {
      index(2);
      const costs = v ? [1, 4] : [4, 1];
      check(
        costs.every((n, i) => (p.herbs?.[i] || 0) >= n),
        "Thiếu dược liệu",
      );
      costs.forEach((n, i) => (p.herbs[i] -= n));
      p.bag ??= [];
      p.bag[174 + v] = (p.bag[174 + v] || 0) + 1;
      return { msg: "Đã luyện " + remedies[2 + v][0] };
    }
    if (a === "smith" || a === "wearSet") {
      index(24);
      const r = recipe(v);
      p.patterns ??= [];
      p.sets ??= Array(6).fill(0);
      if (a === "smith") {
        check(!p.patterns[v], "Đã chế tạo");
        check(
          p.lv >= r.lv && relic[r.slot] >= r.grade,
          "Chưa đủ cảnh giới hoặc phẩm",
        );
        check((p.ores?.[r.tier] || 0) >= r.ore, "Thiếu " + ores[r.tier]);
        pay(r.slot % 3, r.base);
        p.ores[r.tier] -= r.ore;
        p.patterns[v] = true;
      }
      check(
        p.patterns[v] && relic[r.slot] >= r.grade,
        "Thiếu trang bị hoặc phẩm",
      );
      p.sets[r.slot] = p.sets[r.slot] === r.tier + 1 ? 0 : r.tier + 1;
      return { msg: p.sets[r.slot] ? "Đã mặc " + r.name : "Đã tháo " + r.name };
    }
    if (a === "explore") {
      index(lands.length);
      check(p.lv >= gates[v], "Chưa đủ cảnh giới");
      check(!loc.left && loc.zone === v, "Hãy đến đúng bản đồ trước khi săn");
      check(
        !p.lastHunt || now - p.lastHunt >= 8000,
        "Chờ 8 giây giữa hai trận",
      );
      const state = vital(p, now);
      check(
        state.energy >= huntCost && state.hp >= 15,
        "Hãy dùng bình hoặc nghỉ hồi phục",
      );
      const kind = encounter(rng()),
        mob = foe(loc.zone, kind);
      const loot = hunt(p, v, now, kind);
      const enemy = {
        ...fresh(mob.name, mob.art % 6, now),
        lv: loot.lv,
        gear: Array(4).fill(Math.max(0, loot.lv * 2 - 1)),
        wild: true,
        rank: kind,
      };
      const replay = fight(p, enemy, rng, state.hp);
      replay.land = v;
      replay.monster = mob.art;
      replay.kind = kind;
      const life = replay.turns.at(-1).life[0],
        lost = Math.max(0, replay.initial[0] - life);
      state.hp = Math.max(
        0,
        state.hp - Math.max(1, Math.ceil((lost * 30) / replay.max[0])),
      );
      state.energy -= mob.cost;
      p.survival = state;
      p.lastHunt = now;
      if (!replay.win) {
        replay.reward = "Chưa hạ được quái. Bạn giữ lượt thưởng.";
        return { replay };
      }
      const key = keys[v];
      p.cleared ??= [];
      p.cleared[key] = (p.cleared[key] || 0) + 1;
      p.tracks ??= [];
      p.tracks[v] = (p.tracks[v] || 0) | (1 << kind);
      p.herbs ??= [0, 0];
      const drops = [];
      const rollDrop = (percent) => rng() < percent / 100;
      mob.herbs.forEach((n, i) => {
        if (rollDrop(mob.herbRate)) {
          p.herbs[i] += n;
          drops.push("+" + n + " " + herbs[i]);
        }
      });
      if (rollDrop(mob.mineralRate)) {
        mats[v % 3] += loot.amount;
        drops.push("+" + loot.amount + " " + minerals[v % 3]);
      }
      if (mob.tier >= 0 && rollDrop(mob.oreRate)) {
        p.ores ??= [0, 0, 0, 0];
        const tier = mob.tier;
        p.ores[tier]++;
        drops.push("+1 " + ores[tier]);
      }
      p.bag ??= [];
      if (p.tracks[v] === 15 && !p.bag[176 + v]) {
        p.bag[176 + v] = 1;
        drops.push("Viền tên " + honors[v]);
      }
      p.huntCarry = loot.carry;
      p.g += loot.gold;
      p.xp += loot.xp;
      p.tasks = daily(p, now);
      p.tasks.counts[1] += loot.gold;
      p.tasks.counts[4] += loot.xp;
      if (p.restUntil > now && loot.lv >= p.lv - 1)
        p.restUntil = Math.max(now, p.restUntil - 600000);

      today.runs++;
      p.travel = today;
      const fame = loot.bonus ? 2 + loot.lv : 0;
      p.fame = (p.fame || 0) + fame;
      replay.reward = [
        "+" + loot.gold + " ♦",
        "+" + loot.xp.toLocaleString("vi-VN") + " tu vi",

        ...drops,
        ...(fame ? ["+" + fame + " danh vọng"] : []),
      ].join(" · ");
      return { replay };
    }
    if (a === "enhance") {
      index(6);
      const { current, limit, gold, ore } = upgrade(p, v);
      check(relic[v] > 0, "Cần chế tạo trước");
      check(current < limit, "Đã đạt giới hạn cường hóa");
      check(mats[v % 3] >= ore, "Thiếu " + minerals[v % 3]);
      spend(gold);
      mats[v % 3] -= ore;
      p.enhance ??= Array(6).fill(0);
      p.enhance[v]++;
      return { msg: slots[v] + " đã cường hóa +" + (current + 1) };
    }
    if (a === "forge") {
      index(6);
      const n = relic[v];
      check(n < 8, "Đã đạt Hỗn Độn");
      const tier = rareNeed(n);
      if (tier >= 0)
        check(
          p.lv >= stages[tier] && (p.ores?.[tier] || 0) >= tier + 1,
          "Cần " +
            (tier + 1) +
            " " +
            ores[tier] +
            " từ " +
            realms[stages[tier]],
        );
      pay(v % 3, 4 * (n + 1));
      if (tier >= 0) p.ores[tier] -= tier + 1;
      relic[v]++;
      return { msg: slots[v] + " · " + grades[n + 1] + " phẩm" };
    }
    if (a === "salvage") {
      index(6);
      check(relic[v] > 0, "Chưa chế tạo");
      check(
        (p.enhance?.[v] || 0) <= 2 * (relic[v] - 1),
        "Cấp cường hóa cao hơn giới hạn phẩm dưới",
      );
      check(!p.sets?.[v], "Tháo đồ bộ trước khi phân giải");
      mats[v % 3] += 2 * relic[v]--;
      if (relic[v] < 2 && p.socket) p.socket[v] = 0;
      return { msg: "Hạ một phẩm, thu hồi nửa nguyên liệu" };
    }
    if (a === "socket") {
      index(18);
      const slot = Math.floor(v / 3),
        stone = v % 3;
      check(relic[slot] >= 2, "Cần trang bị từ Hạ phẩm");
      check(p.socket?.[slot] !== stone + 1, "Đã khảm loại này");
      pay(stone, 10);
      p.socket ??= Array(6).fill(0);
      p.socket[slot] = stone + 1;
      return { msg: "Đã khảm " + slots[slot] };
    }
    if (a === "ward") {
      check(!p.ward && p.lv < 11, "Không thể lập thêm trận");
      pay(0, 8);
      p.ward = true;
      return { msg: "Hộ trận tăng 5 điểm phần trăm cho lần độ kiếp tới" };
    }
    if (a === "school") {
      index(6);
      check(p.path !== v, "Đang tu hệ này");
      spend(4500);
      p.path = v;
      return { msg: "Đã nhập " + paths[v] };
    }
    if (a === "study") {
      index(3);
      check(
        talent[v] < 5 && talent.reduce((s, n) => s + n, 0) < 10,
        "Đã đủ điểm",
      );
      check((p.fame || 0) >= 15, "Thiếu danh vọng");
      p.fame -= 15;
      talent[v]++;
      return { msg: "Đã lĩnh ngộ" };
    }
    if (a === "commission") {
      index(lands.length);
      const key = keys[v];
      check(
        p.lv >= gates[v] && p.cleared?.[key] >= 3 && !p.completed?.[key],
        "Cần thắng 3 lần và chưa nhận thưởng",
      );
      p.completed ??= [];
      p.completed[key] = true;
      p.fame = (p.fame || 0) + 15;
      mats[v % 3] += 6;
      return { msg: "+15 danh vọng · +6 " + minerals[v % 3] };
    }
    if (a === "raid") {
      const boss = raid(players, now);
      check(v === boss.key, "Boss đã đổi, hãy làm mới");
      check(boss.hp > 0, "Boss đã bị đánh bại");
      const run =
        p.raid?.key === boss.key ? p.raid : { key: boss.key, dmg: 0, hits: 0 };
      check(run.hits < 3, "Hết lượt trong đợt này");
      const wrath = boss.hp <= 1500;
      const monster = {
        ...fresh(
          wrath ? "Huyết Ma · Cuồng nộ" : "Huyết Ma Vương",
          wrath ? 0 : 3,
          now,
        ),
        lv: p.lv,
        gear: [...p.gear],
        skin: wrath ? 15 : 1,
      };
      const replay = fight(p, monster, rng);
      replay.land = 8;
      replay.boss = true;
      const dmg = Math.min(
        boss.hp,
        Math.round(
          (80 + p.lv * 12 + Math.log2(info(p).power) * 5) *
            (replay.win ? 1.5 : 1),
        ),
      );
      run.hits++;
      run.dmg += dmg;
      p.raid = run;
      const n = 1 + Math.floor(dmg / 100);
      mats[boss.key % 3] += n;
      p.fame = (p.fame || 0) + 3;
      replay.reward =
        dmg +
        " sát thương · +" +
        n +
        " " +
        minerals[boss.key % 3] +
        " · +3 danh vọng";
      return { replay };
    }
    if (a === "raidGift") {
      const boss = raid(players, now);
      check(
        v === boss.key && !boss.hp && p.raid?.key === v && !p.raid.taken,
        "Không có quà để nhận",
      );
      p.raid.taken = true;
      const gift = 10 + Math.floor(p.raid.dmg / 50);
      p.fame = (p.fame || 0) + gift;
      return { msg: "+" + gift + " danh vọng" };
    }
    if (a === "found" || a === "join") {
      check(!p.sect, "Bạn đã có tông môn");
      const leader = players.find((o) => o.name === v && o.sect === o.name);
      if (a === "found") {
        spend(2000);
        p.sect = p.name;
      } else {
        check(leader, "Tông môn không tồn tại");
        p.sect = leader.name;
      }
      p.merit = 0;
      return { msg: "Đã gia nhập " + p.sect + " Các" };
    }
    check(p.sect, "Chưa gia nhập tông môn");
    const group = players.filter((o) => o.sect === p.sect);
    const leader = group.find((o) => o.name === p.sect);
    const week = Math.floor((day + 3) / 7);
    if (a === "war") {
      const opponent = players.find(
        (o) => o.name === v && o.sect && o.sect !== p.sect,
      );
      check(opponent && leader, "Đối thủ không hợp lệ");
      check(p.warDay !== day, "Đã tham chiến hôm nay");
      const replay = fight(p, opponent, rng);
      if (leader.campaign?.week !== week) leader.campaign = { week, score: 0 };
      const points = replay.win ? 3 : 1;
      leader.campaign.score += points;
      p.warDay = day;
      replay.war = true;
      replay.reward = "+" + points + " điểm tông chiến";
      return { replay };
    }
    if (a === "manual") {
      check(leader?.vault >= 12, "Kho cần 12 nguyên liệu");
      check(p.manualWeek !== week, "Đã học tuần này");
      leader.vault -= 12;
      p.manualWeek = week;
      p.fame = (p.fame || 0) + 25;
      return { msg: "Học Tâm pháp · +25 danh vọng" };
    }
    if (a === "leave") {
      check(
        p.sect !== p.name || group.length === 1,
        "Tông chủ chỉ được rời khi không còn thành viên",
      );
      p.sect = null;
      p.merit = 0;
      p.vault = 0;
      return { msg: "Đã rời tông môn" };
    }
    if (a === "donate") {
      index(3);
      check(p.gave !== day, "Hôm nay đã cống hiến");
      check(leader, "Thiếu tông chủ");
      pay(v, 3);
      leader.vault = (leader.vault || 0) + 3;
      p.gave = day;
      p.merit = (p.merit || 0) + 3;
      p.credit = (p.credit || 0) + 3;
      return { msg: "+3 cống hiến" };
    }
    if (a === "teach") {
      check((p.credit || 0) >= 6, "Cần 6 cống hiến");
      p.credit -= 6;
      p.fame = (p.fame || 0) + 12;
      return { msg: "+12 danh vọng" };
    }
    throw Error("Thao tác không hợp lệ");
  }
  const journeys = [
    "move",
    "smith",
    "wearSet",
    "brew",
    "enhance",
    "commission",
    "socket",
    "manual",
    "war",
    "explore",
    "raid",
    "raidGift",
    "forge",
    "salvage",
    "school",
    "study",
    "ward",
    "found",
    "join",
    "leave",
    "donate",
    "teach",
  ];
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

    if (journeys.includes(a))
      return journey(p, a, val, now, players, rng, check, spend);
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
      p.at = b.t === idleCap ? now : p.at + b.t * 1000;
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
        check(basic.includes(val), "Chỉ bán vật phẩm cơ bản");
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
      if (kind === "tonic") {
        const state = vital(p, now),
          key = code % 2 ? "energy" : "hp";
        check(state[key] < 100, "Đã hồi đầy");
        state[key] = Math.min(100, state[key] + remedies[code][2]);
        p.survival = state;
      } else if (kind === "path") {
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
      p.ward = false;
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
        p.fame = (p.fame || 0) + 3;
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
    prey,
    ultimates,
    lands,
    keys,
    vital,
    position,
    seconds,
    foe,
    huntCost,
    encounter,
    ores,
    herbs,
    stages,
    sets,
    recipe,
    rareNeed,
    basic,
    remedies,
    gates,
    spirits,
    slots,
    grades,
    upgrade,
    minerals,
    journeys,
    hunt,
    idleCap,
    raid,
  };
})();
if (typeof module !== "undefined") module.exports = Dao;
