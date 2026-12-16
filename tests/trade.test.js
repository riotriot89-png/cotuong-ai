import test from "node:test";
import assert from "node:assert/strict";
import { act, player, newWorld, prices } from "../server/economy.js";
import { market, receive, consume } from "../server/trade.js";
import { items, period } from "../shared/trade.js";

function setup(turn = 3) {
  const p = player("Lúa", 0, 0),
    w = newWorld(),
    t = turn * period + 5000;
  receive(p, "paddy", 6, 9000);
  const quote = (time = t) => market(p, prices(w, time), time);
  function deal(time = t, buyer = 0, item = "paddy") {
    const { turn, quotes } = quote(time);
    return {
      action: "sell",
      item,
      buyer,
      quantity: 2,
      turn,
      unit: quotes[item][buyer].unit,
      version: p.version,
    };
  }
  return { w, p, t, quote, deal };
}

test("a lean session needs loss consent, waiting can earn a profit", () => {
  const { p, w, t, deal } = setup();
  const bad = deal();
  assert.ok(bad.unit < 1500);
  assert.throws(() => act(w, p, bad, t), /dưới giá vốn/);
  assert.equal(p.money, 35000);
  assert.equal(p.items.paddy, 6);
  assert.equal(p.basis.paddy, 9000);
  assert.match(act(w, p, { ...bad, acceptLoss: true }, t), /lỗ/);
  assert.throws(
    () => act(w, p, { ...bad, acceptLoss: true }, t + 500),
    /đã đổi/,
  );
  const good = deal(t + period);
  assert.match(act(w, p, good, t + period), /lãi/);
  assert.equal(p.items.paddy, 2);
  assert.equal(p.basis.paddy, 3000);
  assert.equal(p.money, 35000 + 2 * (bad.unit + good.unit));
  assert.equal(w.ledger.length, 2);
});

test("reject changed bids, wrong buyer, expired session and invalid quantities", () => {
  const { p, w, t, deal } = setup(1);
  const b = deal();
  for (const extra of [
    { unit: b.unit + 1 },
    { buyer: -1 },
    { buyer: 3 },
    { buyer: "1" },
    { quantity: 0 },
    { quantity: 1.4 },
    { quantity: 7 },
    { quantity: "2" },
    { item: "seed" },
    { item: "constructor" },
  ]) {
    assert.throws(() => act(w, p, { ...b, ...extra }, t));
  }
  assert.throws(() => act(w, p, b, t + period), /Giá đã đổi/);
  w.supply = 40;
  w.last = t;
  assert.throws(() => act(w, p, b, t), /Giá đã đổi/);
  assert.equal(p.version, 0);
  assert.equal(p.money, 35000);
  assert.equal(p.items.paddy, 6);
});

test("individual buyer limits reset at session boundary, prices are shared", () => {
  const { w, p, t, quote, deal } = setup();
  receive(p, "tomato", 40, 0);
  const before = quote();
  assert.equal(Object.keys(before.quotes).length, items.length);
  for (const k of items) {
    assert.equal(before.quotes[k].length, 3);
    assert.ok(before.quotes[k].every((q) => q.unit > 0 && q.remaining > 0));
  }
  const quantity = before.quotes.tomato[2].remaining;
  act(w, p, { ...deal(t, 2, "tomato"), quantity }, t);
  assert.equal(quote().quotes.tomato[2].remaining, 0);
  assert.deepEqual(quote().quotes.tomato[0], before.quotes.tomato[0]);
  assert.deepEqual(market({}, prices(w, t), t).quotes, before.quotes);
  assert.throws(
    () => act(w, p, deal(t + 500, 2, "tomato"), t + 500),
    /vượt mức/,
  );
  assert.equal(quote(before.until - 1).quotes.tomato[2].remaining, 0);
  assert.ok(quote(before.until).quotes.tomato[2].remaining > 0);
});

test("mixed costs preserve all Xu and legacy lots stay unknown until empty", () => {
  const p = player("Sen", 0, 0);
  p.items.corn = 2;
  receive(p, "corn", 5, 7000);
  assert.equal(consume(p, "corn", 7), null);
  receive(p, "corn", 5, 7000);
  receive(p, "corn", 2, 0);
  assert.equal(consume(p, "corn", 1), 1000);
  receive(p, "corn", 1, 127);
  let total = 0;
  for (let i = 0; i < 7; i++) total += consume(p, "corn", 1);
  assert.equal(total, 6127);
  assert.equal(p.basis.corn, 0);
});

test("cancel restores the exact cost of consigned goods", () => {
  const { w, p, t } = setup();
  w.offers.push({ id: "old", owner: p.id, basis: consume(p, "paddy", 6) });
  p.version = 1;
  assert.equal(p.basis.paddy, 0);
  act(w, p, { action: "cancel", version: 1, id: w.offers[0].id }, t + 1000);
  assert.equal(p.basis.paddy, 9000);
  assert.equal(p.items.paddy, 6);
});
