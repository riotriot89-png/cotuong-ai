const assert = require("node:assert/strict"),
  D = require("./rules"),
  t = Date.now(),
  p = D.fresh("Mây", 0, t);
assert.equal(D.bank(p, t + 1e9).t, 14400);
assert.throws(() => D.act(p, "trial", false, t, []));
D.act(p, "claim", null, t + 2400000, []);
assert.equal(p.xp, 120);
p.xp = 2400;
assert.throws(() => D.act(p, "claim", null, t + 2400000, []));
D.act(p, "trial", false, t + 2400000, [], () => 0.99);
assert.equal(p.lv, 0);
assert.equal(p.xp, 2112);
D.act(p, "claim", null, t + 2700000, []);
assert.equal(p.xp, 2127);
p.xp = 2412;
D.act(p, "trial", false, t + 2700000, [], () => 0.5);
assert.equal(p.lv, 1);
assert.equal(p.xp, 12);
const fast = { ...p, xp: 100000 };
assert.throws(() => D.act(fast, "trial", false, t + 2700001, []));
D.act(fast, "trial", false, t + 4500000, [], () => 0);
assert.equal(fast.lv, 2);
const power = D.info(p).power;
D.act(p, "buy", 0, t + 2700000, []);
assert(D.info(p).power > power);
D.act(p, "daily", null, t, []);
assert.throws(() => D.act(p, "daily", null, t, []));
const q = D.fresh("Hạ", 1, t);
for (let k = 0; k < 10; k++)
  D.act(p, "pk", q.name, Date.UTC(2026, 1, 1, 1) + k * 31000, [p, q]);
assert.equal(p.log.length, 3);
assert.throws(() => D.act(p, "pk", q.name, Date.UTC(2026, 1, 1, 2), [p, q]));
const { BlobPreconditionFailedError } = require("@vercel/blob");
let staleMetadata = false,
  quotedRead = false,
  uncertain = false,
  conflicts = 0,
  readsFailed = 0,
  writes = 0;
let data,
  version = 0;
require.cache[require.resolve("@vercel/blob")] = {
  exports: {
    BlobPreconditionFailedError,
    head: async () => {
      if (staleMetadata) {
        staleMetadata = false;
        return { etag: String(version + 1) };
      }
      return { etag: String(version) };
    },
    get: async () => {
      if (readsFailed > 0) {
        readsFailed--;
        throw new Error("temporary read failure");
      }
      return data
        ? {
            stream: data,
            blob: { etag: quotedRead ? `W/"${version}"` : String(version) },
          }
        : null;
    },
    put: async (_, value, options) => {
      writes++;
      if (conflicts > 0) {
        conflicts--;
        const current = JSON.parse(data);
        current.users[0].p.g += 11;
        data = JSON.stringify(current);
        version++;
        throw new BlobPreconditionFailedError();
      }
      if (version && options.ifMatch !== String(version))
        throw new BlobPreconditionFailedError();
      data = value;
      version++;
      if (uncertain) throw new Error("lost response");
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
        "x-td-session": adminKey,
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
  conflicts = 1;
  const before = writes;
  const retry = await call({ a: "daily" }, one.cookie);
  assert.equal(retry.value.p?.g, 141, "concurrent grant plus one daily reward");
  assert.equal(writes - before, 2);
  assert.equal((await call({ a: "daily" }, one.cookie)).code, 400);
  readsFailed = 1;
  assert.equal((await call({ a: "state" }, one.cookie)).value.p.g, 141);
  const beforeBoth = writes;
  const both = await Promise.all([
    call({ a: "mission", val: 0 }, one.cookie),
    call({ ...reg, name: "Đạo Nhân" }),
  ]);
  assert.equal(
    writes - beforeBoth,
    2,
    "parallel local actions each write once",
  );
  assert.equal(both[0].value.p.g, 151);
  assert.equal(both[1].value.all.length, 3);
  assert.equal((await call({ a: "state" }, one.cookie)).value.p.g, 151);
  const callsBefore = writes;
  uncertain = true;
  const report = console.error;
  try {
    console.error = () => {};
    assert.equal(
      (await call({ a: "chat", val: "Thử lưu" }, both[1].cookie)).code,
      503,
    );
  } finally {
    uncertain = false;
    console.error = report;
  }
  assert.equal(writes, callsBefore + 1);
  assert.equal(
    (await call({ a: "messages" }, one.cookie)).value.messages.length,
    1,
  );
  console.log("Concurrent saves and read recovery passed");
  assert.equal(two.value.all.length, 2);
  assert.equal((await call({ a: "state" })).code, 401);
  assert.equal(
    (await call({ ...reg, a: "login", password: "wrongpassword" })).code,
    400,
  );
  assert.equal((await call({ a: "messages" })).code, 401);
  await call({ a: "chat", val: "Chào đạo hữu", name: "Khác" }, one.cookie);
  const feed = (await call({ a: "messages" }, two.cookie)).value.messages;
  assert.equal(feed.at(-1).name, reg.name);
  assert.equal(feed.at(-1).frame, 0);
  assert.equal(feed.at(-1).realm, "Phàm Nhân · Sơ kỳ");
  assert.equal(feed.at(-1).text, "Chào đạo hữu");
  assert.equal((await call({ a: "chat", val: "Lại" }, one.cookie)).code, 429);
  let duel = await call({ a: "pk", val: "Tiểu Vân" }, one.cookie);
  assert(duel.value.result.replay.turns.length > 0);
  assert.equal(
    (await call({ a: "pk", val: "Tiểu Vân" }, one.cookie)).code,
    400,
  );
  assert.equal((await call({ ...reg, a: "login" })).value.p.log.length, 1);
  assert(!JSON.stringify(two.value).includes("salt"));
  const admin = { a: "admin", val: "view" };
  delete process.env.TD_ADMIN_VERIFIER;
  assert.equal((await call(admin)).code, 503);
  const crypto = require("crypto"),
    salt = crypto.randomBytes(16).toString("hex"),
    pw = crypto.randomUUID();
  process.env.TD_ADMIN_VERIFIER =
    salt + "." + crypto.scryptSync(pw, salt, 64).toString("hex");
  const login = { a: "admin", val: "signin", name: "ADMIN", password: pw };
  assert.equal((await call(admin)).code, 403);
  assert.equal(
    (await call({ ...login, password: "not-a-password" })).code,
    403,
  );
  assert.equal((await call({ ...login, name: "guest" })).code, 403);
  const key = (await call(login)).value.access;
  let dash = (await call(admin, "", key)).value;
  assert.equal(dash.players.length, 3);
  assert(!JSON.stringify(dash).includes("salt"));
  let grant = {
    a: "admin",
    val: "grant",
    name: "Tiểu Vân",
    amount: 500,
    reason: "Test",
    previous: 100,
  };
  assert.equal((await call(grant, "", key)).value.players[1].g, 600);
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
    460,
  );
  // One player, no competing write. HTTP and storage encode the same revision differently.
  quotedRead = true;
  const beforeConsume = writes;
  assert.equal(
    (await call({ a: "consume", val: 0 }, two.cookie)).value.p.xp,
    60,
  );
  quotedRead = false;
  assert.equal(writes - beforeConsume, 1);
  assert.equal((await call({ a: "consume", val: 0 }, two.cookie)).code, 400);
  quotedRead = staleMetadata = true;
  const dailyStart = writes;
  assert.ok((await call({ a: "daily" }, two.cookie)).value.p);
  assert.equal(writes - dailyStart, 1, "discard stale body before put");
  quotedRead = false;
  assert((await call({ a: "mission", val: 0 }, two.cookie)).value.result.msg);
  assert.equal((await call({ a: "mission", val: 0 }, two.cookie)).code, 400);
  const appearance = await call({ a: "state" }, two.cookie);
  await call(
    { ...grant, previous: appearance.value.p.g, amount: 30000 },
    "",
    key,
  );
  for (const id of [100, 115, 127, 147]) {
    const bought = await call(
      { a: "order", val: id, quote: D.goods[id][2] },
      two.cookie,
    );
    assert.equal(bought.code, 400);
    const db = JSON.parse(data),
      old = db.users.find((x) => x.p.name === "Tiểu Vân").p;
    old.bag ??= [];
    old.bag[id] = 1;
    data = JSON.stringify(db);
    const equipped = await call({ a: "consume", val: id }, two.cookie);
    assert.equal(equipped.value.p[D.goods[id][4]], D.goods[id][5]);
  }
  const line = (
    await call({ a: "chat", val: "Truyền âm" }, two.cookie)
  ).value.messages.at(-1);
  assert.deepEqual([line.skin, line.frame, line.title], [1, 29, 1]);
  assert.equal((await call({ a: "messages" }, one.cookie)).code, 401);
  console.log(
    "Admin, market, inventory, chat appearance and task tests passed",
  );
  const request = {
    a: "explore",
    val: 0,
    op: require("node:crypto").randomUUID(),
  };
  const count = writes;
  uncertain = true;
  const log = console.error;
  try {
    console.error = () => {};
    assert.equal((await call(request, two.cookie)).code, 503);
  } finally {
    uncertain = false;
    console.error = log;
  }
  const recovered = await call(request, two.cookie);
  assert(recovered.value.p.lastHunt);
  assert((recovered.value.p.travel?.runs ?? 0) <= 1);
  assert.equal(writes, count + 1);
  console.log("Single execution after lost response passed");
  const event = D.raid([], recovered.value.now).key;
  const attack = await call({ a: "raid", val: event }, two.cookie);
  assert(attack.value.result.replay.boss);
  const observer = await call({ a: "state" }, both[1].cookie);
  assert.equal(
    D.raid(observer.value.all, observer.value.now).hp,
    3000 - attack.value.p.raid.dmg,
  );
  const school = await call({ ...reg, name: "Vân Mộng", path: 5 });
  assert.equal(school.value.p.path, 5);
  console.log("Shared raid state and sixth school registration passed");
  console.log("Passed progression, ranked duels and two-account API tests");
})();

const collector = D.fresh("Lưu", 0, t);
collector.g = 30000000;
collector.lv = 10;
for (const [i, item] of D.goods.entries()) {
  const [, , price, , kind, code] = item;
  if (kind === "tonic") continue;
  const buy = () => D.act(collector, "order", i, t, [], Math.random, {}, price);
  if (D.basic.includes(i)) buy();
  else {
    assert.throws(buy);
    collector.bag[i] = 1;
    if (["aura", "frame", "mount", "pet", "skin", "title"].includes(kind))
      D.act(collector, "consume", i, t, []);
  }
  assert.equal(collector.bag[i], 1);
  if (["aura", "frame", "mount", "pet", "skin", "title"].includes(kind)) {
    assert.equal(collector[kind], code);
    assert.throws(() =>
      D.act(collector, "order", i, t, [], Math.random, {}, price),
    );
    D.act(collector, "consume", i, t, []);
    assert.equal(collector[kind], 0);
    D.act(collector, "consume", i, t, []);
    assert.equal(collector[kind], code);
  } else {
    if (kind === "path") collector.path = (code + 1) % 3;
    D.act(collector, "consume", i, t, []);
    assert.equal(collector.bag[i], 0);
    if (kind === "path") assert.equal(collector.path, code);
  }
}
assert.equal(collector.aura, 29);
assert.equal(collector.frame, 48);
console.log("Shop passed", D.goods.length, "items");

const idle = D.fresh("Gió", 0, t);
assert.equal(D.bank(idle, t + 29999).xp, 0);
D.act(idle, "claim", null, t + 29999, []);
assert.equal(idle.g, 100);
assert.equal(idle.xp, 0);
D.act(idle, "claim", null, t + 30000, []);
assert.equal(idle.xp, 1);
assert.equal(D.bank(idle, t + 59999).xp, 0);
assert.equal(D.bank(idle, t + 60000).xp, 2);
assert.equal(D.bank(idle, t + 1e9).xp, 720);
idle.g = 1e6;
const order = (i, seconds) =>
  D.act(
    idle,
    "order",
    i,
    t + seconds * 1000,
    [],
    Math.random,
    {},
    D.goods[i][2],
  );
assert.throws(() => order(34, 60), /cơ bản/);
idle.bag[36] = 1;
D.act(idle, "consume", 36, t + 89000, []);
assert.equal(idle.xp, 3);
assert.equal(D.bank(idle, t + 90000).xp, 1);
order(39, 90);
D.act(idle, "consume", 39, t + 90000, []);
assert.equal(idle.xp, 4);
assert.equal(D.bank(idle, t + 90000 + 630000).xp, 50);
idle.bag[33] = 1;
D.act(idle, "consume", 33, t + 90000, []);
const oldGold = idle.g;
for (let j = 1; j <= 30; j++)
  D.act(idle, "claim", null, t + (90 + j) * 1000, []);
assert.equal(idle.g - oldGold, 0);
assert.equal(idle.boost, 19);
assert.equal(idle.xp, 7);
console.log(
  "30s ticks, offline cap, unlocks, companion and boost transitions passed",
);

const economy = D.fresh("Sen", 0, t);
assert.equal(D.bank(economy, t + 3600000).g, 3);
assert.equal(D.bank(economy, t + 90000000).g, 12);
assert.equal(D.bank({ ...economy, dust: 50 }, t + 600000).g, 1);
for (const mount of [0, 1, 2, 3]) {
  const a = { ...economy, mount, lv: 3, gear: [0, 0, 4, 0] };
  const b = { ...a };
  for (let j = 1; j <= 3600; j++) D.act(a, "claim", null, t + j * 1000, []);
  D.act(b, "claim", null, t + 3600000, []);
  assert.deepEqual([a.g, a.goldCarry, a.xp], [b.g, b.goldCarry, b.xp]);
  assert.equal(a.g, 100 + Math.floor((126 * (100 + 5 * mount)) / 2000));
}
assert.equal(D.bank({ ...economy, mount: 3 }, t + 3600000).g, 3);
D.act(economy, "daily", null, t, []);
D.act(economy, "mission", 0, t, []);
assert.equal(economy.g, 140);
console.log("Hourly economy, carry, bonuses, daily and offline cap passed");
const veteran = { ...economy, lv: 11, gear: [30, 30, 30, 30], mount: 3 };
assert.equal(D.bank(veteran, t + 86400000).g, 111);
assert(
  D.info({ ...veteran, gear: [29, 29, 29, 29] }).cost.every((x) => x < 40000),
);
const ascender = D.fresh("Mai", 0, t);
ascender.xp = 2400;
ascender.g = 250;
D.act(ascender, "trial", true, t, [], () => 0);
assert.equal(ascender.g, 0);
assert.equal(ascender.lv, 1);

let priorChance = 101,
  priorPenalty = 0;
for (let lv = 0; lv < 11; lv++) {
  const hero = { ...D.fresh("Vân", 0, t), lv, g: 5000 };
  const st = D.info(hero);
  assert(st.chance < priorChance && st.lossPercent > priorPenalty);
  priorChance = st.chance;
  priorPenalty = st.lossPercent;
  for (const [xp, stage] of [
    [0, "Sơ kỳ"],
    [st.need / 2 - 1, "Sơ kỳ"],
    [st.need / 2, "Trung kỳ"],
    [st.need - 1, "Trung kỳ"],
  ]) {
    hero.xp = xp;
    assert.equal(D.info(hero).stage, stage);
    assert.throws(() => D.act(hero, "trial", true, t, []), /Viên mãn/);
    assert.equal(hero.g, 5000);
  }
  hero.xp = st.need;
  assert.equal(D.info(hero).stage, "Viên mãn");
  if (lv >= 6)
    assert.throws(() => D.act(hero, "trial", false, t, []), /Lôi Ấn/);
  const sealed = { ...hero, bag: [0, 1] };
  D.act(sealed, "consume", 1, t, []);
  assert.equal(D.info(sealed).chance, Math.min(100, st.chance + 15));
  const success = D.act(sealed, "trial", false, t, [], () => 0);
  assert.equal(sealed.lv, lv + 1);
  assert(!sealed.seal);
  assert.deepEqual(success.storm, st.storm);
  assert.equal(sealed.xp, 0);
  const failed = D.act(hero, "trial", true, t, [], () => 0.9999);
  assert(!failed.trial);
  assert.equal(hero.xp, st.need - st.penalty);
  assert.equal(hero.g, 5000 - st.trialCost);
  assert.equal(D.info(hero).chance, st.chance + 8);
  assert.equal(D.info(hero).stage, "Trung kỳ");
}
assert.throws(
  () =>
    D.act({ ...D.fresh("Thiên", 0, t), lv: 11, xp: 2e7 }, "trial", true, t, []),
  /phi thăng/,
);
console.log("11 tribulations, stages, aid, penalties and final realm passed");

const streak = D.fresh("An", 0, t);
for (let i = 0; i < 7; i++) {
  D.act(streak, "daily", null, t + i * 86400000, []);
  assert.throws(() => D.act(streak, "daily", null, t + i * 86400000, []));
}
assert.equal(streak.bag[0], 1);
assert.equal(streak.bag[1], 1);
assert.equal(streak.bag[60], 1);
assert.equal(streak.bag[61], 1);
assert.equal(streak.bag[39], 1);
assert.equal(streak.bag[2], 1);
assert.equal(D.goods.filter((x) => x[4] === "mount").length, 18);
assert.equal(D.info({ ...streak, mount: 18 }).bonus, 22);

assert.equal(collector.skin, 15);
assert.equal(collector.title, 55);
assert.equal(collector.pet, 20);
assert.equal(D.goods.length, 206);
const starters = Array.from({ length: 10 }, (_, i) =>
  D.fresh("Đạo nhân " + i, i % 6, t),
);
const [chief, member, rival] = starters;
const doIt = (o, a, v) => D.act(o, a, v, t, starters, () => 0.45);
for (const user of starters) {
  user.g = 20000;
  user.mats = [500, 500, 500];
}
assert.throws(() => doIt(chief, "explore", 1));
assert.throws(() => doIt(chief, "explore", -1));
for (let i = 0; i < 7; i++) {
  const now = t + i * 8000;
  chief.survival = { hp: 100, energy: 100, at: now };
  const before = { g: chief.g, xp: chief.xp };
  const result = D.act(chief, "explore", 0, now, starters, () => 0.45);
  assert(result.replay.win);
  assert.equal(chief.g - before.g, i < 6 ? 6 : 4);
  assert.equal(chief.xp - before.xp, i < 6 ? 240 : 160);
}
assert.equal(chief.travel.runs, 7);
assert.equal(chief.tasks.counts[1], 40);
assert.equal(chief.tasks.counts[4], 1600);
assert(chief.xp > D.bank(chief, t + 14400000).xp);
assert.throws(() => doIt(chief, "explore", 0));
const basePower = D.info(chief).power;
for (let i = 0; i < 6; i++) {
  doIt(chief, "forge", i);
  doIt(chief, "forge", i);
  doIt(chief, "socket", i * 3);
  doIt(chief, "salvage", i);
  assert.equal(chief.socket[i], 0);
}
assert(D.info(chief).power > basePower);
doIt(chief, "ward", 0);
assert.throws(() => doIt(chief, "ward", 0));
doIt(chief, "school", 5);
assert.equal(chief.path, 5);
doIt(chief, "found", 0);
doIt(rival, "found", 0);
for (const u of starters.slice(3, 7)) {
  doIt(u, "join", chief.name);
  doIt(u, "donate", 1);
  assert.throws(() => doIt(u, "donate", 1));
}
assert.equal(chief.vault, 12);
doIt(chief, "manual", 0);
assert.equal(chief.vault, 0);
doIt(chief, "study", 1);
doIt(member, "join", chief.name);
assert.throws(() => doIt(chief, "leave", 0));
assert.throws(() => doIt(member, "war", chief.name));
doIt(member, "war", rival.name);
assert.throws(() => doIt(member, "war", rival.name));
assert(chief.campaign.score > 0);
const raidKey = D.raid(starters, t).key;
for (const o of starters)
  for (let i = 0; i < 3 && D.raid(starters, t).hp; i++)
    doIt(o, "raid", raidKey);
assert.equal(D.raid(starters, t).hp, 0);
doIt(chief, "raidGift", raidKey);
assert.throws(() => doIt(chief, "raidGift", raidKey));
assert.equal(D.raid(starters, t + 28800000).hp, 3000);
console.log(
  "Exploration, crafting, sockets, schools, guilds, war and shared boss passed",
);
const smith = D.fresh("Thợ", 0, t);
smith.mats = [500, 500, 500];
smith.lv = 11;
smith.ores = [100, 100, 100, 100];
smith.g = 100000;
const forge = (a, i) => D.act(smith, a, i, t, [smith]);
assert.throws(() => forge("enhance", 0));
assert.throws(() => forge("enhance", 6));
for (let i = 0; i < 6; i++) {
  forge("forge", i);
  const before = D.info(smith);
  forge("enhance", i);
  assert(D.info(smith).power > before.power);
  forge("enhance", i);
  assert.throws(() => forge("enhance", i));
  assert.throws(() => forge("salvage", i));
}
for (let j = 1; j < 6; j++) forge("forge", 0);
for (let j = 2; j < 12; j++) forge("enhance", 0);
assert.throws(() => forge("enhance", 0));
forge("forge", 1);
smith.g = 0;
const stock = smith.mats[1];
assert.throws(() => forge("enhance", 1));
assert.equal(smith.mats[1], stock);
console.log("Enhancement, caps, cost checks and stat gains passed");
{
  let clock = t;
  const x = { ...D.fresh("Lữ khách", 0, t), gear: Array(4).fill(40), g: 10000 };
  const act = (a, v) => D.act(x, a, v, clock, [x], () => 0.45);
  assert.equal(D.lands.length, 30);
  assert.equal(new Set(D.keys).size, 30);
  assert.throws(() => act("move", 3));
  assert.throws(() => act("explore", 30));
  const distribution = [0, 0, 0, 0];
  for (let n = 0; n < 10000; n++) distribution[D.encounter(n / 10000)]++;
  assert.deepEqual(distribution, [5500, 2800, 1300, 400]);
  const dry = {
    ...D.fresh("Dry", 0, t),
    lv: 11,
    gear: [40, 40, 40, 40],
    trip: { to: 8, end: t },
  };
  const result = D.act(dry, "explore", 8, t, [dry], () => 0.82).replay;
  assert(result.win);
  assert.deepEqual(dry.herbs, [0, 0]);
  assert.equal(dry.ores, undefined);
  assert(dry.mats[2] > 0);
  assert.throws(() => act("explore", 120));
  assert.throws(() => act("brew", 1));
  x.lv = 11;
  for (let i = 0; i < 30; i++) {
    if (i) {
      act("move", i);
      const duration = D.position(x, clock).left;
      assert(duration >= 30 && duration <= 60);
      clock += duration * 1000 - 1;
      assert.throws(() => act("explore", i));
      assert.throws(() => act("move", 0));
      clock++;
    }
    assert.equal(D.position(JSON.parse(JSON.stringify(x)), clock).zone, i);
    for (let k = 0; k < 4; k++) {
      x.survival = { hp: 100, energy: 100, at: clock };
      let first = true;
      const z = D.act(x, "explore", i, clock, [x], () =>
        first ? ((first = false), [0, 0.55, 0.83, 0.96][k]) : 0.45,
      ).replay;
      assert(z.win, "lost " + i + "/" + k);
      assert.equal(z.kind, k);
      assert.equal(z.land, i);
      assert.equal(z.monster, D.foe(i, k).art);
      assert.equal(x.survival.energy, 100 - D.foe(i, k).cost);
      assert.equal(x.tracks[i], (2 << k) - 1);
      clock += 8000;
    }
    assert.equal(x.bag[176 + i], 1);
    act("consume", 176 + i);
    assert.equal(x.title, 26 + i);
    act("commission", i);
    assert.throws(() => act("commission", i));
  }
  assert.deepEqual(x.herbs, [270, 240]);
  assert(x.ores.every((n) => n > 0));
  for (let j = 0; j < 2; j++) {
    x.survival = { hp: 10, energy: 10, at: clock };
    D.act(x, "order", 172 + j, clock, [x], Math.random, {}, 5);
    act("consume", 172 + j);
    const key = j ? "energy" : "hp";
    assert.equal(x.survival[key], 30);
    act("brew", j);
    act("consume", 174 + j);
    assert.equal(x.survival[key], 85);
  }
  x.mats = [999, 999, 999];
  x.ores = [0, 0, 0, 0];
  for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) act("forge", i);
  assert.throws(() => act("forge", 0));
  assert.throws(() => act("smith", 0));
  x.ores.fill(200);
  for (let i = 0; i < 24; i++) {
    act("forge", i % 6);
    act("smith", i);
    assert.throws(() => act("smith", i));
    assert.throws(() => act("salvage", i % 6));
    act("wearSet", i);
    assert.equal(x.sets[i % 6], 0);
    act("wearSet", i);
  }
  assert.deepEqual(x.sets, [4, 4, 4, 4, 4, 4]);
  console.log(
    "30 zones, 120 encounters, personal titles, potions and 24 set items passed",
  );
}
