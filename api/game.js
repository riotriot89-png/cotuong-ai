import { storefront } from "../server/shop.js";
import { safeguard } from "../server/funds.js";
import { social, profile, tour } from "../server/life.js";
import { widen, initialLand } from "../shared/land.js";
import { market } from "../server/trade.js";
import { transaction } from "../server/store.js";
import { act, check, prices, Rule } from "../server/economy.js";
import {
  authenticate,
  authActions,
  googleActions,
} from "../server/accounts.js";
import {
  googleClient,
  identity,
  digest as hash,
  random as nonce,
} from "../server/google.js";
const cookie = (name, value, seconds) =>
  name +
  "=" +
  value +
  "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
  seconds +
  (process.env.VERCEL ? "; Secure" : "");
const rates = new Map();
export default async function game(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const send = (status, data) => {
    res.statusCode = status;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify(data));
  };
  try {
    const b = req.body;
    check(
      req.method === "POST" &&
        req.headers["content-type"]?.startsWith("application/json") &&
        (!req.headers.origin ||
          req.headers.origin ===
            (process.env.VERCEL ? "https://" : "http://") + req.headers.host) &&
        b &&
        typeof b.action === "string" &&
        JSON.stringify(b).length <
          (googleActions.includes(b.action) ? 8192 : 1024),
      "Yêu cầu không hợp lệ",
    );
    const a = b.action,
      auth = authActions.includes(a);
    if (process.env.CNV_STORAGE === "maintenance") {
      return send(400, {
        maintenance: true,
        error: "Làng đang chuyển dữ liệu. Vui lòng quay lại sau.",
      });
    }
    const bucket =
      (req.headers["x-forwarded-for"] || req.socket?.remoteAddress) +
      ":" +
      auth;
    let rate = rates.get(bucket);
    if (!rate || Date.now() > rate.until) {
      rate = { n: 0, until: Date.now() + 60000 };
      if (rates.size > 5000) rates.clear();
      rates.set(bucket, rate);
    }
    check(++rate.n <= (auth ? 12 : 110), "Thử lại sau một phút");
    const token = req.headers.cookie?.match(/(?:^|; *)cnv=([a-f0-9]{64})/)?.[1];
    const clientId = googleClient();
    if (a === "googleInit") {
      check(clientId, "Google chưa được bật");
      const value = nonce();
      res.setHeader("Set-Cookie", cookie("cnv_challenge", value, 600));
      return send(200, { clientId, nonce: hash(value) });
    }
    if (!token && !auth) return send(200, { p: null, googleClient: clientId });
    const challenge = req.headers.cookie?.match(
      /(?:^|; *)cnv_challenge=([a-f0-9]{64})/,
    )?.[1];
    const google = googleActions.includes(a)
      ? await identity(b.credential, challenge, clientId)
      : null;
    const name =
      typeof b.name === "string" ? b.name.trim().normalize("NFC") : "";
    const ctx = {
      // Foreground state checks can renew the authenticated session's presence.
      action: a === "state" ? "heartbeat" : a,
      target:
        ["visit", "social"].includes(a) &&
        typeof b.target === "string" &&
        /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(b.target)
          ? b.target
          : null,
      google,
      session: token ? hash(token) : null,
      name,
      handle: ["register", "login", "googleRegister"].includes(a)
        ? name.toLowerCase()
        : null,

      item: b.item,
    };
    const fresh = nonce(),
      age = 30 * 86400;
    const result = await transaction(ctx, async (w) => {
      const t = Date.now();
      let u = w.users.find(
          (x) =>
            !x.banned &&
            x.sessions.some((s) => s.hash === ctx.session && s.exp > t),
        ),
        msg = "";
      if (auth) {
        u = await authenticate(w, ctx, b, t, u);
        if (!u) return { newGoogle: true };
        check(!u.banned, "Tài khoản đã bị khóa");
        u.sessions = [
          ...u.sessions.slice(-3),
          { hash: hash(fresh), exp: t + age * 1000, seen: t },
        ];
      } else if (!u) return { p: null, skipWrite: true };
      else if (a === "logout") {
        u.sessions = u.sessions.filter((s) => s.hash !== hash(token));
        return { p: null };
      }
      let skipWrite = false;
      if (!auth && a !== "visit" && a !== "neighbors") {
        const session = u.sessions.find((s) => s.hash === ctx.session);
        // Poll every 30s, but avoid rewriting the village on every poll.
        skipWrite = a === "state" && t - (session.seen ?? 0) < 55000;
        if (!skipWrite) session.seen = t;
        if (a === "state") {
          if (b.poll === true)
            return { id: u.p.id, version: u.p.version, skipWrite };
          // Never persist changes made while preparing a read-only farm view.
          u = { ...u, p: structuredClone(u.p) };
        }
      }
      u.p.land = widen(u.p.land ?? initialLand());
      u.p.born ??= u.p.history?.at(-1)?.t ?? t;
      const q = ctx.target
        ? w.users.find((o) => o.p.id === ctx.target)?.p
        : null;
      let guest, community;
      if (a === "social")
        msg = safeguard(w, u.p, b, () => social(w, u.p, q, b, t));
      if (a === "visit" || (a === "social" && q)) guest = tour(q, t);
      if (a === "neighbors") community = w.users.map((o) => profile(o.p, t));
      if (!auth && !["state", "social", "visit", "neighbors"].includes(a))
        msg = safeguard(w, u.p, b, () => act(w, u.p, b, t));
      const rates = prices(w, t);
      return {
        skipWrite,
        p: u.p,
        shop: storefront(w, u.p),
        guest,
        community,
        googleLinked: !!u.google,
        prices: rates,
        market: market(u.p, rates, t),
        offers: w.offers
          .filter((o) => o.owner === u.p.id)
          .map(({ id, owner }) => ({ id, owner })),
        t,
        msg,
      };
    });
    if (result.newGoogle) return send(200, result);
    if (auth || a === "logout") {
      const cookies = [cookie("cnv", auth ? fresh : "", auth ? age : 0)];
      if (google || a === "logout")
        cookies.push(cookie("cnv_challenge", "", 0));
      res.setHeader("Set-Cookie", cookies);
    }
    delete result.skipWrite;
    send(200, { ...result, googleClient: clientId });
  } catch (e) {
    if (e instanceof Rule) return send(400, { error: e.message });
    console.error("game", e.name, e.code);
    send(503, { error: "Không truy cập được kho dữ liệu" });
  }
}
