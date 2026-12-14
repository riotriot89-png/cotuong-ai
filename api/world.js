const { get, put } = require("@vercel/blob"),
  crypto = require("node:crypto"),
  derive = require("node:util").promisify(crypto.scrypt),
  D = require("../rules");
const hash = (v) => crypto.createHash("sha256").update(v).digest("hex");
const file = "world-v1.json";
module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(405).end();
  const { a, val, name, password, path } = req.body || {};
  const fail = (error, status = 400) => res.status(status).json({ error });
  const cookie = (v) =>
    res.setHeader(
      "Set-Cookie",
      "dao=" +
        v +
        "; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=" +
        (v ? 2592000 : 0),
    );
  if (a === "logout") {
    cookie("");
    return res.json({});
  }

  const admin = a === "admin";
  if (admin) {
    const expected = process.env.TD_ADMIN_KEY;
    if (!expected || expected.length < 32)
      return fail("Chưa cấu hình khóa quản trị trên máy chủ", 503);
    const supplied = req.headers["x-admin-key"];
    if (
      typeof supplied !== "string" ||
      !crypto.timingSafeEqual(
        Buffer.from(hash(supplied)),
        Buffer.from(hash(expected)),
      )
    )
      return fail("Khóa quản trị không hợp lệ", 403);
  }
  try {
    const doc = await get(file, { access: "private", useCache: false });
    const raw = doc ? await new Response(doc.stream).json() : [];
    const world = Array.isArray(raw)
      ? { users: raw, offers: {}, audit: [] }
      : raw;
    const { users, offers, audit } = world;
    async function save() {
      await put(file, JSON.stringify(world), {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/json",
        ...(doc
          ? { allowOverwrite: true, ifMatch: doc.blob.etag }
          : { allowOverwrite: false }),
      });
    }

    const now = Date.now(),
      all = users.map((x) => x.p);

    if (admin) {
      if (val !== "view") {
        const { amount, id, reason, previous } = req.body;
        if (
          !Number.isSafeInteger(amount) ||
          amount < 0 ||
          amount > 1000000 ||
          typeof reason !== "string" ||
          reason.trim().length < 2 ||
          reason.length > 120
        )
          return fail("Kiểm tra số lượng và lý do");
        let entry;
        if (val === "grant") {
          const target = all.find((o) => o.name === name);
          if (!target || !amount || target.g !== previous)
            return fail("Số dư đã thay đổi, hãy tải lại");
          target.g += amount;
          entry = "Cấp " + amount + " ♦ cho " + target.name;
        } else if (val === "offer") {
          if (
            !Number.isInteger(id) ||
            !D.goods[id] ||
            (offers[id] ?? D.goods[id][2]) !== previous
          )
            return fail("Tải lại bảng giá");
          offers[id] = amount;
          entry = D.goods[id][0] + " · " + previous + " → " + amount + " ♦";
        } else return fail("Thao tác không hợp lệ");
        audit.unshift({ at: now, entry, reason });
        audit.splice(100);
        await save();
      }
      return res.json({
        players: all.map((o) => ({
          name: o.name,
          g: o.g,
          lv: o.lv,
          score: o.score,
          power: D.info(o).power,
        })),
        offers,
        audit,
      });
    }
    let token = req.headers.cookie?.match(/(?:^|; *)dao=([a-f0-9]{64})/i)?.[1];
    let u =
      token && users.find((x) => x.session === hash(token) && now < x.until);
    if (a === "login" || a === "register") {
      if (
        typeof name !== "string" ||
        !/^([\p{L}\p{N}] ?){2,18}$/u.test(name) ||
        name.length > 18 ||
        typeof password !== "string" ||
        password.length < 8 ||
        password.length > 100
      )
        return fail("Đạo danh 2–18 chữ hoặc số, mật khẩu 8–100 ký tự");
      u = users.find((x) => x.p.name.toLowerCase() === name.toLowerCase());
      if (a === "register") {
        if (u) return fail("Đạo danh đã tồn tại");
        if (![0, 1, 2].includes(path)) return fail("Chọn hệ tu luyện");
        u = { p: D.fresh(name, path, now), salt: crypto.randomUUID() };
        users.push(u);
        all.push(u.p);
      }
      let key = await derive(password, u?.salt || "unregistered", 64);
      if (
        a === "login" &&
        (!u || !crypto.timingSafeEqual(key, Buffer.from(u.key, "hex")))
      )
        return fail("Sai đạo danh hoặc mật khẩu");
      u.key = key.toString("hex");
      token = crypto.randomBytes(32).toString("hex");
      u.session = hash(token);
      u.until = now + 2592000000;
    }
    if (!u) return fail("Hãy đăng nhập", 401);
    let result = {};
    if (!["state", "login", "register"].includes(a)) {
      try {
        result = D.act(
          u.p,
          a,
          val,
          now,
          all,
          () => crypto.randomInt(1000000) / 1000000,
          offers,
          req.body.quote,
        );
      } catch (e) {
        return fail(e.message);
      }
    }
    if (a !== "state") {
      await save();
      if (["register", "login"].includes(a)) cookie(token);
    }
    return res.json({
      p: u.p,
      offers,
      now,
      all: all.map(({ name, path, lv, gear, score, wins, g, xp }) => ({
        name,
        path,
        lv,
        gear,
        score,
        wins,
        g,
        xp,
      })),
      result,
    });
  } catch (e) {
    console.error(e.name);
    return fail("Máy chủ đang bận, hãy thử lại.", 503);
  }
};
