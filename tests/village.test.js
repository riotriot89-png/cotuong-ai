import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { newWorld, player, act, prices } from "../server/economy.js";
import { market, receive } from "../server/trade.js";
import { widen, inside, edge } from "../shared/land.js";
import { fishStock, decor } from "../shared/orchard.js";
import {
  workers,
  contract,
  timing,
  present,
  slots,
} from "../shared/workers.js";
import { period } from "../shared/trade.js";

function farm() {
  const p = player("Nắng", 0, 0),
    w = newWorld();
  w.users.push({ p });
  let t = 0;
  const run = (action, extra = {}, time = t + 2000) =>
    act(w, p, { action, version: p.version, ...extra }, (t = time));
  return { p, w, run };
}

test("new farm starts at 24 with room for 576 tiles, existing 64-grid lots keep their size", () => {
  const { p, run } = farm();
  assert.equal(p.land.size, 24);
  assert.equal(edge, 96);
  for (const [n, valid] of [
    [35, false],
    [36, true],
    [59, true],
    [60, false],
  ])
    assert.equal(inside(p.land.size, n, n), valid);
  run("expand");
  assert.equal(p.land.size, 28);
  for (const size of [24, 40, 64]) {
    const o = {
      id: 7,
      kind: "pond",
      x: 30,
      y: 28,
      turn: 1,
      until: 43000,
      stored: false,
    };
    const land = { edge: 64, size, pieces: [{ ...o }], next: 8 };
    widen(land);
    widen(land);
    assert.deepEqual(land, {
      edge: 96,
      size,
      pieces: [{ ...o, x: 46, y: 44 }],
      next: 8,
    });
  }
});

test("every ornamental plant and decoration can be placed, stored and rotated for free after purchase", () => {
  assert.equal(Object.keys(decor).length, 16);
  for (const [kind, [, , , fee]] of Object.entries(decor)) {
    const { p, run } = farm();
    assert.ok(existsSync("public/" + kind + ".webp"));
    run("build", { kind, x: 36, y: 36 });
    const obj = p.land.pieces.at(-1),
      id = obj.id;
    assert.throws(() => run("build", { kind, x: 36, y: 36 }), /đã có/);
    run("store", { id });
    assert.ok(obj.stored);
    run("relocate", { id, turn: 1, x: 54, y: 53 });
    assert.equal(obj.stored, false);
    assert.equal(obj.turn, 1);
    assert.equal(p.money, 35000 - fee);
  }
});

test("every aquaculture stock has distinct feed, time, yield and sale value", () => {
  assert.equal(Object.keys(fishStock).length, 10);
  for (const [species, [, n, s, feed, food, value]] of Object.entries(
    fishStock,
  )) {
    const { p, w, run } = farm();
    run("build", { kind: "pond", x: 51, y: 51 });
    const id = p.land.pieces.at(-1).id;
    receive(p, food, feed, 1700);
    run("tend", { id, species });
    const end = 4000 + s * 1000;
    assert.equal(p.land.pieces.at(-1).until, end);
    assert.equal(p.items[food], 0);
    assert.throws(() => run("pickup", { id }, end - 1));
    run("pickup", { id }, end);
    assert.equal(p.items[species], n);
    assert.equal(p.basis[species], 1700);
    assert.equal(prices(w, end)[species], value);
  }
});

test("each farmhand charges one shift with a specialty, tradeoff and fixed expiry", () => {
  assert.equal(workers.length, 8);
  for (const [worker, [, job, pct, weak, fee]] of workers.entries()) {
    for (const path of ["walk", "face"])
      assert.ok(existsSync("public/staff/" + path + worker + ".webp"));
    const { p, run } = farm();
    run("recruit", { worker });
    const end = contract + 2000;
    assert.equal(p.money, 35000 - fee);
    assert.equal(timing(p, end - 1, 100000, job), (100 - pct) * 1000);
    assert.equal(timing(p, 4000, 100000, weak), 110000);
    assert.throws(() => run("recruit", { worker }), /Đang trong ca/);
    assert.throws(
      () => run("recruit", { worker: (worker + 1) % 8 }),
      /đủ người/,
    );
    assert.equal(timing(p, end, 100000, job), 100000);
    assert.deepEqual(present(p, end), []);
    run("recruit", { worker }, end);
    assert.equal(p.money, 35000 - fee * 2);
  }
});

test("housing enables extra help, combined timing reductions cap at 50 percent and current batches persist", () => {
  const { p, run } = farm();
  p.money = 300000;
  assert.equal(slots(p), 1);
  run("build", { kind: "cottage", x: 51, y: 51 });
  const id = p.land.pieces.at(-1).id;
  assert.equal(slots(p), 2);
  run("recruit", { worker: 0 });
  run("recruit", { worker: 2 });
  assert.equal(timing(p, 8000, 100000, "water", "grain"), 50000);
  run("upgrade", { id });
  assert.equal(slots(p), 3);
  run("recruit", { worker: 1 });
  run("build", { kind: "pond", x: 36, y: 36 });
  const pond = p.land.pieces.at(-1);
  receive(p, "corn", 1, 1200);
  run("tend", { id: pond.id, species: "tilapia" }, contract + 9500);
  assert.equal(pond.duration, 55000);
  run("pickup", { id: pond.id }, pond.until);
  assert.equal(p.items.tilapia, 4);
});

test("six distinct orders per farm stay stable until rollover, with a premium on most quotes", () => {
  const { p, w } = farm();
  p.id = "a";
  const offers = (t) => market(p, prices(w, t), t).orders;
  const initial = offers(0);
  receive(p, "corn", 3, 0);
  assert.deepEqual(offers(period - 1), initial);
  assert.notDeepEqual(offers(period), initial);
  p.id = "b";
  assert.notDeepEqual(offers(0), initial);
  let premium = 0;
  for (let i = 0; i < 100; i++) {
    const list = offers(period * i);
    assert.equal(list.length, 6);
    assert.equal(new Set(list.map((x) => x.item)).size, 6);
    for (const { unit, bonus, ref } of list) {
      assert.equal(unit, Math.round((ref * (100 + bonus)) / 100));
      if (bonus) {
        assert.ok(bonus >= 6 && bonus <= 15);
        premium++;
      }
    }
  }
  assert.ok(premium > 420 && premium < 540);
});

test("delivery checks the exact offer, loss consent, version, available stock and duplicate payment", () => {
  const { w, p, run } = farm();
  const { turn, orders, until } = market(p, prices(w, 2000), 2000);
  const { index, quantity, item, unit } = orders[0];
  const req = { turn, index, quantity, item, unit };
  assert.throws(() => run("order", req), /đủ hàng/);
  receive(p, item, quantity, unit * quantity + 9);
  for (const err of [
    { version: 1 },
    { index: 6 },
    { quantity: quantity + 1 },
    { unit: unit + 1 },
    { item: "koi" },
  ])
    assert.throws(() => run("order", { ...req, ...err, acceptLoss: true }));
  assert.throws(() => run("order", req), /bán lỗ/);
  assert.equal(p.money, 35000);
  run("order", { ...req, acceptLoss: true });
  assert.equal(p.money, 35000 + unit * quantity);
  assert.equal(p.items[item], 0);
  assert.equal(p.history[0].delta, unit * quantity);
  assert.match(p.history[0].msg, /lỗ 9 Xu/);
  assert.throws(() => run("order", req), /đã giao/);
  assert.throws(() => run("order", req, until), /đã đổi/);
  assert.equal(w.ledger.length, 1);
  const rates = prices(w, 30000);
  rates[item] *= 2;
  const updated = market(p, rates, 30000).orders[index];
  assert.equal(updated.done, true);
  assert.equal(updated.unit, unit);
});
