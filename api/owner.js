import { inventory, configure } from "../server/shop.js";
import { goals } from "../shared/shop.js";
import { randomBytes, createHash, timingSafeEqual, scrypt } from "node:crypto";
import { promisify } from "node:util";
import { transaction } from "../server/store.js";
import { age } from "../shared/life.js";
const derive = promisify(scrypt);
const hash = (s) => createHash("sha256").update(s).digest("hex");
const nonce = () => randomBytes(32).toString("hex");
const same = (a, b) =>
  timingSafeEqual(Buffer.from(hash(a)), Buffer.from(hash(b)));
const ttl = 1800;
const rate = new Map();
export function report(w) {
  const t = Date.now();
  const players = w.users
    .map(({ p, banned, ownerRevision, sessions = [] }) => ({
      online: !banned && sessions.some((s) => s.exp > t && s.seen > t - 95000),
      id: p.id,
      version: ownerRevision ?? 0,
      banned: !!banned,
      name: p.name,
      money: p.money,
      days: age(p, t),
      land: p.land?.size ?? 24,
      sales: p.sales ?? 0,
      catches: p.casts ?? 0,
    }))
    .sort((a, b) => Number(b.online) - Number(a.online) || b.money - a.money);
  const names = new Map(w.users.map(({ p }) => [p.id, p.name]));
  const ledger = w.ledger
    .slice(-100)
    .reverse()
    .map(([at, id, action, delta]) => ({
      at,
      name: names.get(id) || "—",
      action,
      delta,
    }));
  return { players, ledger, offers: w.offers.length };
}
export default async function owner(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("Content-Type", "application/json");
  const send = (code, data) => {
    res.statusCode = code;
    res.end(JSON.stringify(data));
  };
  const fail = (code = 401) =>
    send(code, { error: "Đăng nhập không thành công" });
  const live = !!process.env.VERCEL;
  const cookie = live ? "__Host-cnv-owner" : "cnv-owner";
  const issue = (value, age) =>
    res.setHeader(
      "Set-Cookie",
      cookie +
        "=" +
        value +
        "; Path=/; HttpOnly; SameSite=Strict; Max-Age=" +
        age +
        (live ? "; Secure" : ""),
    );
  const b = req.body;
  if (live && process.env.VERCEL_ENV !== "production") return fail(403);
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json") ||
    !req.headers.host ||
    req.headers.origin !== (live ? "https://" : "http://") + req.headers.host ||
    !b ||
    JSON.stringify(b).length > 1500
  )
    return fail(403);
  const op = b.op,
    auth = op === "setup" || op === "login";
  if (
    ![
      "setup",
      "login",
      "status",
      "logout",
      "report",
      "catalog",
      "publish",
      "manage",
    ].includes(op)
  )
    return fail(400);
  const token = req.headers.cookie
    ?.split(/; */)
    .find((v) => v.startsWith(cookie + "="))
    ?.slice(cookie.length + 1);
  const now = Date.now();
  const init = process.env.CNV_ADMIN_SETUP;
  if (auth) {
    const ip = req.headers["x-real-ip"] || req.socket?.remoteAddress || "local";
    if (rate.size > 5000)
      for (const [key, val] of rate) if (val.until < now) rate.delete(key);
    let limit = rate.get(ip);
    if (!limit || limit.until < now) {
      limit = { count: 0, until: now + 300000 };
      rate.set(ip, limit);
    }
    if (++limit.count > 6) return send(429, { error: "Thử lại sau 5 phút" });
    if (
      typeof b.user !== "string" ||
      typeof b.password !== "string" ||
      !/^[-a-zA-Z0-9_]{4,32}$/.test(b.user) ||
      b.password.length < 14 ||
      b.password.length > 128
    )
      return fail();
  }
  try {
    const result = await transaction(
      { action: auth || op === "logout" ? "ownerWrite" : "state" },
      async (a) => {
        const valid = !!(
          token &&
          a.session &&
          a.expires > now &&
          same(a.session, hash(token))
        );
        if (op === "status")
          return {
            setup: !a.key && init?.length >= 32,
            valid,
            remaining: valid ? a.expires - now : 0,
          };
        if (op === "logout") {
          if (valid) {
            delete a.session;
            delete a.expires;
          }
          return { logout: true, skipWrite: !valid };
        }
        if (!auth) return { valid };
        if (a.blockedUntil > now) return { blocked: true, skipWrite: true };
        if (op === "setup") {
          if (
            a.key ||
            !init ||
            init.length < 32 ||
            typeof b.code !== "string" ||
            !same(b.code.trim(), init)
          )
            return { valid: false, skipWrite: true };
          a.salt = nonce();
          a.user = b.user;
          a.key = (
            await derive(b.password, a.salt, 64, { N: 32768, maxmem: 67108864 })
          ).toString("hex");
        } else {
          if (!a.key) return { valid: false, skipWrite: true };
          const guess = await derive(b.password, a.salt, 64, {
            N: 32768,
            maxmem: 67108864,
          });
          if (
            !timingSafeEqual(guess, Buffer.from(a.key, "hex")) ||
            !same(b.user, a.user)
          ) {
            a.failed = (a.failed || 0) + 1;
            if (a.failed >= 6) {
              a.blockedUntil = now + 300000;
              a.failed = 0;
            }
            return { valid: false };
          }
        }
        a.failed = 0;
        const fresh = nonce();
        a.session = hash(fresh);
        a.expires = now + ttl * 1000;
        return { valid: true, fresh };
      },
      true,
    );
    if (op === "status") return send(200, result);
    if (result.logout) {
      issue("", 0);
      return send(200, { valid: false });
    }
    if (result.blocked) return send(429, { error: "Thử lại sau 5 phút" });
    if (!result.valid) return fail();
    if (auth) {
      issue(result.fresh, ttl);
      return send(200, { valid: true });
    }
    if (op === "manage") {
      if (
        !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(b.id) ||
        !["kick", "ban", "unban", "grant"].includes(b.task)
      )
        return fail(400);
      const result = await transaction(
        { action: "manage", ownerTarget: b.id },
        (w) => {
          const u = w.users.find((x) => x.p.id === b.id);
          if (
            !u ||
            !Number.isSafeInteger(b.version) ||
            (u.ownerRevision ?? 0) !== b.version
          )
            return {
              skipWrite: true,
              error: "Dữ liệu đã đổi. Tải lại danh sách.",
            };
          const p = u.p,
            delta = b.task === "grant" ? b.amount : 0;
          if (b.task === "grant") {
            if (
              !Number.isSafeInteger(delta) ||
              delta <= 0 ||
              !Number.isSafeInteger(p.money + delta)
            )
              return {
                skipWrite: true,
                error: "Nhập số Xu nguyên dương hợp lệ",
              };
            p.money += delta;
            p.history.unshift({ t: now, msg: "Quản trị tặng Xu", delta });
            p.history = p.history.slice(0, 20);
          } else {
            u.sessions = [];
            if (b.task !== "kick") u.banned = b.task === "ban";
          }
          u.ownerRevision = b.version + 1;
          p.version++;
          w.ledger.push([now, p.id, b.task, delta]);
          w.ledger = w.ledger.slice(-1000);
          return { ok: true };
        },
      );
      return send(result.error ? 400 : 200, result);
    }
    if (op === "catalog")
      return send(
        200,
        await transaction({ action: "state" }, (w) => ({
          items: inventory(w),
          revision: w.shopRevision ?? 0,
          goals,
        })),
      );
    if (op === "publish") {
      const saved = await transaction({ action: "publish" }, (w) =>
        configure(w, b),
      );
      return send(saved.error ? 400 : 200, saved);
    }
    return send(
      200,
      await transaction({ action: "neighbors", ownerReport: true }, report),
    );
  } catch {
    return send(503, { error: "Chưa đọc được dữ liệu quản trị" });
  }
}
