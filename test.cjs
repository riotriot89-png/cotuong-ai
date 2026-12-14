const assert = require("node:assert/strict"),
  D = require("./rules"),
  t = Date.now(),
  p = D.fresh("Mây", 0, t);
assert.equal(D.bank(p, t + 1e9).t, 86400);
assert.throws(() => D.act(p, "trial", false, t, []));
D.act(p, "claim", null, t + 60000, []);
assert.equal(p.xp, 60);
assert.throws(() => D.act(p, "claim", null, t + 60000, []));
D.act(p, "trial", false, t + 60000, [], () => 0.99);
assert.equal(p.lv, 0);
assert.equal(p.xp, 54);
D.act(p, "claim", null, t + 67000, []);
D.act(p, "trial", false, t + 67000, [], () => 0.5);
assert.equal(p.lv, 1);
assert.equal(p.xp, 1);
const power = D.info(p).power;
D.act(p, "buy", 0, t + 67000, []);
assert(D.info(p).power > power);
D.act(p, "daily", null, t, []);
assert.throws(() => D.act(p, "daily", null, t, []));
const q = D.fresh("Hạ", 1, t);
for (let k = 0; k < 10; k++)
  D.act(p, "pk", q.name, Date.UTC(2026, 1, 1, 1) + k * 31000, [p, q]);
assert.equal(p.log.length, 3);
assert.throws(() => D.act(p, "pk", q.name, Date.UTC(2026, 1, 1, 2), [p, q]));
let data,
  version = 0;
require.cache[require.resolve("@vercel/blob")] = {
  exports: {
    get: async () =>
      data ? { stream: data, blob: { etag: String(version) } } : null,
    put: async (_, value, options) => {
      if (version) assert.equal(options.ifMatch, String(version));
      data = value;
      version++;
    },
  },
};
const api = require("./api/world");
async function call(body, cookie = "", adminKey = "") {
  let r = {
    setHeader(name, value) {
      if (name === "Set-Cookie") this.cookie = value.split(";")[0];
    },
    status(code) {
      this.code = code;
      return this;
    },
    json(v) {
      this.value = v;
    },
  };
  await api(
    {
      body,
      method: "POST",
      headers: {
        "x-admin-key": adminKey,
        cookie,
        "content-type": "application/json",
      },
    },
    r,
  );
  return r;
}
(async () => {
  const reg = {
    a: "register",
    name: "Cửu Thiên",
    password: "test-password",
    path: 2,
  };
  let one = await call(reg),
    two = await call({ ...reg, name: "Tiểu Vân" });
  assert.equal(two.value.all.length, 2);
  assert.equal((await call({ a: "state" })).code, 401);
  assert.equal(
    (await call({ ...reg, a: "login", password: "wrongpassword" })).code,
    400,
  );
  let duel = await call({ a: "pk", val: "Tiểu Vân" }, one.cookie);
  assert(duel.value.result.replay.turns.length > 0);
  assert.equal(
    (await call({ a: "pk", val: "Tiểu Vân" }, one.cookie)).code,
    400,
  );
  assert.equal((await call({ ...reg, a: "login" })).value.p.log.length, 1);
  assert(!JSON.stringify(two.value).includes("salt"));
  const admin = { a: "admin", val: "view" };
  delete process.env.TD_ADMIN_KEY;
  assert.equal((await call(admin)).code, 503);
  const key = (process.env.TD_ADMIN_KEY = require("crypto")
    .randomBytes(32)
    .toString("hex"));
  assert.equal((await call(admin)).code, 403);
  let dash = (await call(admin, "", key)).value;
  assert.equal(dash.players.length, 2);
  assert(!JSON.stringify(dash).includes("salt"));
  let grant = {
    a: "admin",
    val: "grant",
    name: "Tiểu Vân",
    amount: 500,
    reason: "Test",
    previous: 300,
  };
  assert.equal((await call(grant, "", key)).value.players[1].g, 800);
  assert.equal((await call(grant, "", key)).code, 400);
  let price = {
    a: "admin",
    val: "offer",
    id: 0,
    previous: 300,
    amount: 140,
    reason: "Test",
  };
  assert.equal((await call(price, "", key)).value.audit.length, 2);
  assert.equal(
    (await call({ a: "order", val: 0, quote: 300 }, two.cookie)).code,
    400,
  );
  assert.equal(
    (await call({ a: "order", val: 0, quote: 140 }, two.cookie)).value.p.g,
    660,
  );
  assert.equal(
    (await call({ a: "consume", val: 0 }, two.cookie)).value.p.xp,
    60,
  );
  assert.equal((await call({ a: "consume", val: 0 }, two.cookie)).code, 400);
  await call({ a: "daily" }, two.cookie);
  assert((await call({ a: "mission", val: 0 }, two.cookie)).value.result.msg);
  assert.equal((await call({ a: "mission", val: 0 }, two.cookie)).code, 400);
  console.log("Admin, market, inventory and task tests passed");
  console.log("Passed progression, ranked duels and two-account API tests");
})();
