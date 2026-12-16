import { test } from "node:test";
import assert from "node:assert/strict";
import { safeguard } from "../server/funds.js";
import { act, newWorld, player, prices, Rule } from "../server/economy.js";
import { market, receive } from "../server/trade.js";
import { report } from "../api/owner.js";
function fixture() {
  const w = newWorld(),
    p = player("Hạ", 0, 1000),
    q = player("Thu", 1, 1000);
  w.users = [{ p }, { p: q }];
  function perform(who, action, t, b = {}) {
    const body = { action, version: who.version, ...b };
    return safeguard(w, who, body, () => act(w, who, body, t));
  }
  return { w, p, q, perform };
}
test("Seed refund uses basis, batch sowing reconciles every plot and sales match inventory", () => {
  const { w, p, perform } = fixture();
  perform(p, "seed", 3000);
  perform(p, "returnSeed", 5000);
  assert.equal(p.money, 30500);
  const cells = [0, 1];
  perform(p, "sweep", 8000, { task: "hoe", cells });
  perform(p, "sweep", 10000, { task: "sow", cells, crop: "corn" });
  assert.equal(p.money, 30500 - p.plots[0].cost * 2);
  receive(p, "corn", 2, 0);
  const { turn, quotes } = market(p, prices(w, 13000), 13000);
  const unit = quotes.corn[0].unit;
  perform(p, "sell", 13000, {
    turn,
    buyer: 0,
    unit,
    quantity: 2,
    item: "corn",
  });
  assert.equal(p.sales, unit * 2);
  assert.equal(p.items.corn, 0);
});
test("A market transfer balances both ledger entries and consumes the listing", () => {
  const { w, p, q, perform } = fixture();
  receive(p, "paddy", 6, 9000);
  perform(p, "list", 5000, { price: 19000 });
  perform(q, "take", 8000, { id: w.offers[0].id });
  assert.equal(w.offers.length, 0);
  assert.equal(p.money + q.money, 70000);
  assert.deepEqual(
    report(w)
      .ledger.slice(0, 2)
      .map((row) => row.delta),
    [-19000, 19000],
  );
});
test("Only a completed delivery credits the wallet once", () => {
  const { w, p, perform } = fixture();
  p.shift = { type: "shift", end: 8000 };
  perform(p, "deliver", 8200);
  assert.equal(p.money, 47500);
  assert.throws(() => perform(p, "deliver", 11000, { version: 0 }), Rule);
  assert.throws(() => perform(p, "deliver", 11000), Rule);
  assert.equal(w.ledger.length, 1);
});
test("Inconsistent balances, inventory and unaccounted credits abort before commit", () => {
  for (const update of [
    { money: -1 },
    { money: 10.5 },
    { money: 35001 },
    { items: { seed: -1 } },
    { sales: 1 },
  ]) {
    const { p, w } = fixture();
    assert.throws(
      () =>
        safeguard(w, p, { action: "appearance", version: 0 }, () =>
          Object.assign(p, update, { version: 1 }),
        ),
      Rule,
    );
  }
});
test("Owner report limits the ledger and exposes only summary fields", () => {
  const { w, p } = fixture();
  w.ledger = Array.from({ length: 110 }, (_, t) => [
    t,
    p.id,
    "seed",
    -9000,
    "omitted",
  ]);
  const data = report(w);
  assert.equal(data.ledger.length, 100);
  assert.deepEqual(data.ledger[0], {
    at: 109,
    name: p.name,
    action: "seed",
    delta: -9000,
  });
  assert.deepEqual(Object.keys(data.players[0]).sort(), [
    "banned",
    "catches",
    "days",
    "id",
    "land",
    "money",
    "name",
    "sales",
    "version",
  ]);
});
