const { get, head, put, BlobPreconditionFailedError } = require("@vercel/blob"),
  crypto = require("node:crypto"),
  derive = require("node:util").promisify(crypto.scrypt),
  D = require("../rules");
const hash = (v) => crypto.createHash("sha256").update(v).digest("hex");
// GET exposes an HTTP entity tag. Blob metadata supplies the storage token.
function revision(tag) {
  if (typeof tag !== "string") return "";
  const value = tag
    .trim()
    .replace(/^W\//, "")
    .replace(/^"([^"]+)"$/, "$1");
  return value === "*" || value.includes('"') ? "" : value;
}
class RevisionChanged extends Error {}
const file = "world-v1.json";
// Serialize local mutations. Other instances still coordinate through ifMatch.
let writes = Promise.resolve();
function enqueue(run) {
  const task = writes.then(run);
  writes = task.then(
    () => {},
    () => {},
  );
  return task;
}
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
    const verifier = process.env.TD_ADMIN_VERIFIER;
    if (!verifier || !/^[a-f0-9]{32}\.[a-f0-9]{128}$/.test(verifier))
      return fail("Máy chủ chưa cấu hình tài khoản quản trị", 503);
    const sign = (expiry) =>
      crypto
        .createHmac("sha256", verifier)
        .update("admin:" + expiry)
        .digest("hex");
    if (val === "signin") {
      if (
        name !== "ADMIN" ||
        typeof password !== "string" ||
        password.length > 128
      )
        return fail("Sai tài khoản hoặc mật khẩu", 403);
      const [salt, stored] = verifier.split(".");
      const key = await derive(password, salt, 64);
      if (!crypto.timingSafeEqual(key, Buffer.from(stored, "hex")))
        return fail("Sai tài khoản hoặc mật khẩu", 403);
      const expiry = String(Date.now() + 1800000);
      return res.json({ access: expiry + "." + sign(expiry) });
    }
    const [expiry, mac] = (req.headers["x-td-session"] || "").split(".");
    if (
      !/^\d{13}$/.test(expiry) ||
      Date.now() >= Number(expiry) ||
      !/^[a-f0-9]{64}$/.test(mac || "") ||
      !crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(sign(expiry)))
    )
      return fail("Vui lòng đăng nhập quản trị", 403);
  }
  if (
    !admin &&
    !["register", "login"].includes(a) &&
    !req.headers.cookie?.includes("dao=")
  )
    return fail("Hãy đăng nhập", 401);
  const start = Date.now();
  let stage, rejected, tagFormat;
  async function transact() {
    stage = "read";
    const doc = await get(file, {
      access: "private",
      useCache: false,
      headers: { "accept-encoding": "identity" },
    });
    stage = "decode";
    const raw = doc ? await new Response(doc.stream).json() : [];
    const world = Array.isArray(raw)
      ? { users: raw, offers: {}, audit: [] }
      : raw;
    world.offers ??= {};
    world.audit ??= [];
    const { users, offers, audit } = world;
    stage = "apply";
    async function save() {
      const httpTag = doc?.blob?.etag;
      let match = revision(httpTag);
      if (doc && !match) throw new Error("missing revision");
      tagFormat = !doc
        ? "initial"
        : httpTag.startsWith("W/")
          ? "weak"
          : httpTag === match
            ? "plain"
            : "quoted";
      if (doc && (httpTag !== match || rejected === match)) {
        stage = "read";
        const metadata = await head(file);
        // Never attach a newer revision to an older body.
        if (revision(metadata.etag) !== match) throw new RevisionChanged();
        match = metadata.etag;
        if (rejected === match) {
          const bare = revision(match);
          match = bare === match ? '"' + bare + '"' : bare;
        }
      }
      rejected = match;
      stage = "encode";
      const body = JSON.stringify(world);
      stage = "write";
      await put(file, body, {
        access: "private",
        addRandomSuffix: false,
        contentType: "application/json",
        ...(doc
          ? { allowOverwrite: true, ifMatch: match }
          : { allowOverwrite: false }),
      });
      stage = "respond";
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
            !D.basic.includes(id) ||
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
          xp: o.xp,
          need: D.info(o).need,
          qi: D.info(o).qi,
          boost: o.boost || 0,
          mount: o.mount,
          pet: o.pet,
          used: D.bank(o, now).boosted,
          pending: D.bank(o, now).xp,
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
        if (!Number.isInteger(path) || path < 0 || path >= D.paths.length)
          return fail("Chọn hệ tu luyện");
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
    if (a === "chat" || a === "messages") {
      const messages = (world.messages ??= []);
      if (a === "chat") {
        const text =
          typeof val === "string"
            ? val
                .normalize("NFC")
                .replace(/[\p{Cc}\p{Cf}\s]+/gu, " ")
                .trim()
            : "";
        if (!text || text.length > 160)
          return fail("Tin nhắn cần từ 1 đến 160 ký tự");
        if (now - (u.lastChat || 0) < 4000)
          return fail("Chờ 4 giây giữa hai tin nhắn", 429);
        u.lastChat = now;
        const hero = u.p;
        messages.push({
          at: now,
          name: hero.name,
          title: hero.title || 0,
          frame: hero.frame || 0,
          skin: hero.skin || 0,
          realm: D.realms[hero.lv] + " · " + D.info(hero).stage,
          text,
        });
        if (messages.length > 40) messages.splice(0, messages.length - 40);
        await save();
      }
      return res.json({ messages });
    }
    // A lost HTTP response must not turn one purchase into two.
    const op =
      /^[a-f0-9-]{36}$/.test(String(req.body.op)) &&
      typeof req.body.op === "string" &&
      !["state", "login", "register"].includes(a)
        ? req.body.op
        : null;
    const seen = op && u.receipts?.includes(op);
    let result = seen ? { msg: "Thao tác đã được lưu. Đã đồng bộ lại." } : {};
    if (!seen && !["state", "login", "register"].includes(a)) {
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
    if (!seen && a !== "state") {
      if (op) u.receipts = [...(u.receipts || []), op].slice(-16);
      await save();
      if (["register", "login"].includes(a)) cookie(token);
    }
    return res.json({
      p: u.p,
      offers,
      now,
      all: all.map(
        ({
          name,
          path,
          lv,
          gear,
          relic,
          enhance,
          sets,
          talent,
          sect,
          merit,
          raid,
          socket,
          campaign,
          vault,
          score,
          wins,
          g,
          xp,
          mount,
          pet,
          skin,
          title,
          frame,
          aura,
          goldAura,
        }) => ({
          name,
          path,
          lv,
          gear,
          relic,
          enhance,
          sets,
          talent,
          sect,
          merit,
          raid,
          socket,
          campaign,
          vault,
          mount,
          pet,
          skin,
          title,
          frame,
          aura,
          goldAura,
          score,
          wins,
          g,
          xp,
        }),
      ),
      result,
    });
  }
  // Only replay confirmed rejected writes. An ambiguous write could have committed.
  for (let attempt = 0; ; attempt++) {
    try {
      if (a === "state" || a === "messages") return await transact();
      return await enqueue(() =>
        Date.now() - start > 8000
          ? fail(
              "Đang có nhiều lượt lưu. Thao tác chưa được thực hiện, hãy thử lại.",
              503,
            )
          : transact(),
      );
    } catch (e) {
      const kind = e?.constructor?.name || "Unknown";
      const conflict =
        e instanceof RevisionChanged ||
        (stage === "write" &&
          ((BlobPreconditionFailedError &&
            e instanceof BlobPreconditionFailedError) ||
            kind === "BlobPreconditionFailedError"));
      const status =
        Number(/Failed to fetch blob: (\d{3})/.exec(e.message)?.[1]) ||
        undefined;
      const limited = kind === "BlobServiceRateLimited" || status === 429;
      const temporaryRead =
        stage === "read" && !limited && (!status || status >= 500);
      if (
        (conflict || temporaryRead) &&
        attempt < (conflict ? 6 : 2) &&
        Date.now() - start < 6500
      ) {
        await new Promise((resolve) =>
          setTimeout(
            resolve,
            Math.min(1200, 100 * 2 ** attempt) * (0.6 + Math.random()),
          ),
        );
        continue;
      }
      const operation = [
        ...D.journeys,
        "admin",
        "register",
        "login",
        "state",
        "chat",
        "messages",
        "order",
        "consume",
        "claim",
        "daily",
        "trial",
        "mission",
        "buy",
        "pk",
      ].includes(a)
        ? a
        : "other";
      console.error("world", {
        operation,
        stage,
        kind,
        status,
        attempt,
        tagFormat,
      });
      if (conflict)
        return fail(
          "Có lượt lưu khác cùng lúc. Thao tác này chưa được lưu, hãy thử lại.",
          409,
        );
      if (limited)
        return fail(
          "Kho dữ liệu đang giới hạn lượt truy cập. Hãy chờ một phút.",
          429,
        );
      if (stage === "write")
        return fail(
          "Chưa xác nhận được lần lưu. Hãy tải lại để kiểm tra trước khi thử lại.",
          503,
        );
      return fail("Chưa tải được dữ liệu game. Vui lòng thử lại sau.", 503);
    }
  }
};
