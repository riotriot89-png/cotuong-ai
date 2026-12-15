import { widen, initialLand } from "../shared/land.js";
import { market } from "../server/trade.js";
import { promisify } from "node:util";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { transaction } from "../server/store.js";
import { act, check, player, prices, Rule } from "../server/economy.js";
const derive = promisify(scrypt),
  nonce = () => randomBytes(32).toString("hex"),
  hash = (s) => createHash("sha256").update(s).digest("hex");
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
          new URL(req.headers.origin).host === req.headers.host) &&
        b &&
        JSON.stringify(b).length < 1024,
      "Yêu cầu không hợp lệ",
    );
    const a = b.action,
      auth = ["login", "register"].includes(a);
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
    if (!token && !auth) return send(200, { p: null });
    const fresh = nonce(),
      age = 30 * 86400;
    const result = await transaction(a !== "state", async (w) => {
      const t = Date.now();
      let u = w.users.find((x) =>
          x.sessions.some((s) => s.hash === hash(token || "") && s.exp > t),
        ),
        msg = "";
      if (auth) {
        const name =
          typeof b.name === "string" ? b.name.trim().normalize("NFC") : "";
        check(
          /^[\p{L}\d _]{3,20}$/u.test(name) &&
            typeof b.password === "string" &&
            b.password.length >= 10 &&
            b.password.length <= 100,
          "Tên 3–20 ký tự, mật khẩu 10–100 ký tự",
        );
        u = w.users.find((x) => x.p.name.toLowerCase() === name.toLowerCase());
        const salt = u?.salt || nonce(),
          key = await derive(b.password, salt, 64);
        if (a === "register") {
          check(!u, "Tên đã có người dùng");
          check(w.users.length < 300, "Làng đã đầy");
          u = {
            salt,
            key: key.toString("hex"),
            sessions: [],
            p: player(
              name,
              [0, 1, 2, 3].includes(b.coat) ? b.coat : 0,
              t,
              b.model,
            ),
          };
          // Welcome harvests live only on newly registered farms.
          u.p.charm = [0, 1, 2].includes(b.charm) ? b.charm : 1;
          u.p.plots[1] = { stage: 3, crop: "corn", ready: t, cost: 0 };
          u.p.plots[4] = {
            stage: 3,
            crop: "tomato",
            ready: t + 16000,
            cost: 0,
          };
          u.p.plots[3] = {
            stage: 3,
            crop: "carrot",
            ready: t + 21000,
            cost: 0,
          };
          u.p.plots[5] = { stage: 3, crop: "wheat", ready: t + 30000, cost: 0 };
          w.users.push(u);
        } else
          check(
            u && timingSafeEqual(key, Buffer.from(u.key, "hex")),
            "Sai tên hoặc mật khẩu",
          );
        u.sessions = [
          ...u.sessions.slice(-3),
          { hash: hash(fresh), exp: t + age * 1000 },
        ];
      } else if (!u) return { p: null };
      else if (a === "logout") {
        u.sessions = u.sessions.filter((s) => s.hash !== hash(token));
        return { p: null };
      }
      u.p.land = widen(u.p.land ?? initialLand());
      if (!auth && a !== "state") msg = act(w, u.p, b, t);
      const rates = prices(w, t);
      return {
        p: u.p,
        prices: rates,
        market: market(u.p, rates, t),
        offers: w.offers.map(({ basis, ...listing }) => listing),
        t,
        msg,
      };
    });
    if (auth || a === "logout")
      res.setHeader(
        "Set-Cookie",
        "cnv=" +
          fresh +
          "; Path=/; HttpOnly; SameSite=Lax; Max-Age=" +
          (auth ? age : 0) +
          (process.env.VERCEL ? "; Secure" : ""),
      );
    send(200, result);
  } catch (e) {
    if (e instanceof Rule) return send(400, { error: e.message });
    console.error("game", e.name, e.code);
    send(503, { error: "Không truy cập được kho dữ liệu" });
  }
}
