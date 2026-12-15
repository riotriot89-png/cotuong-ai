import { market } from "../server/trade.js";
import test from "node:test";
import assert from "node:assert/strict";
import { newWorld, player, act, prices } from "../server/economy.js";
const w = newWorld(),
  p = player("Lan", 0, 0),
  q = player("Linh", 1, 0);
w.users.push({ p }, { p: q });
let t = 0;
function run(action, extra = {}, user = p, elapsed = 2000) {
  const copy = structuredClone(w);
  const msg = act(
    copy,
    copy.users.find((u) => u.p.id === user.id).p,
    { action, version: user.version, ...extra },
    (t += elapsed),
  );
  Object.assign(p, copy.users[0].p);
  Object.assign(q, copy.users[1].p);
  Object.assign(w, {
    offers: copy.offers,
    supply: copy.supply,
    last: copy.last,
  });
  return msg;
}
test("Grow with server clock and consume supplies", () => {
  run("hoe");
  run("sow");
  run("water");
  assert.throws(() => run("harvest"));
  run("harvest", {}, p, 45000);
  assert.equal(p.items.paddy, 6);
  assert.equal(p.items.seed, 0);
  assert.throws(() => run("sell", { version: 0, item: "paddy" }));
});
test("Reserve a lot, settle once and credit seller", () => {
  run("list", { price: 23000 });
  const id = w.offers[0].id;
  assert.throws(() => run("take", { id }));
  assert.throws(() => run("cancel", { id }, q));
  run("take", { id }, q);
  assert.equal(q.items.paddy, 6);
  assert.equal(p.money, 58000);
  assert.equal(q.money, 12000);
  assert.throws(() => run("take", { id }, q));
});
test("Delivery, ownership, milling and staff costs", () => {
  assert.throws(() => run("open", {}, q));
  for (let j = 0; j < 16; j++) {
    if (j) run("sleep", {}, q);
    run("shift", {}, q);
    assert.throws(() => run("deliver", {}, q));
    run("deliver", {}, q, 9000);
  }
  run("open", {}, q);
  run("hire", {}, q);
  run("mill", {}, q);
  assert.equal(q.money, 13000);
  assert.equal(q.items.paddy, 0);
  assert.throws(() => run("collect", {}, q));
  run("collect", {}, q, 12500);
  assert.equal(q.items.rice, 4);
  assert.equal(q.basis.rice, 32000);
  const { turn, quotes } = market(q, prices(w, t + 2000), t + 2000);
  run(
    "sell",
    {
      item: "rice",
      turn,
      unit: quotes.rice[0].unit,
      buyer: 0,
      quantity: 4,
      acceptLoss: true,
    },
    q,
  );
  assert.equal(q.items.rice, 0);
});
test("appearance persists independently of land and balance, with validation", () => {
  const u = player("Nam", 2, 0, "m"),
    world = newWorld();
  assert.equal(u.model, "m");
  const before = structuredClone(u);
  const change = { action: "appearance", version: 0, model: "f", coat: 1 };
  assert.throws(() => act(world, u, { ...change, coat: 5 }, 100));
  assert.throws(() => act(world, u, { ...change, model: "unknown" }, 100));
  assert.deepEqual(u, before);
  act(world, u, change, 100);
  assert.deepEqual(u, { ...before, coat: 1, model: "f", version: 1 });
  assert.throws(() => act(world, u, change, 200));
});
