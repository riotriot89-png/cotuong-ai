import { market } from "../server/trade.js";
import test from "node:test";
import assert from "node:assert/strict";
import { player, act, newWorld, prices } from "../server/economy.js";
import { growth, priority, plots } from "../shared/rice.js";
test("legacy harvest, independent planting, maturity and invalid indices", () => {
  const p = player("Sen", 1, 0),
    w = newWorld();
  delete p.plots;
  p.plot = 3;
  p.ready = 50000;
  let t = 3000;
  function run(action, cell) {
    act(w, p, { action, cell, version: p.version }, (t += 1000));
  }
  assert.equal(plots(p)[0].ready, 50000);
  for (const i of [-1, 6, 1.1, "1", null]) assert.throws(() => run("hoe", i));
  for (const a of ["hoe", "sow", "water"]) run(a, 4);
  assert.equal(p.plots[0].ready, 50000);
  assert.equal(p.items.seed, 0);
  assert.equal(growth(p.plots[4], t + 45000), 0.5);
  assert.throws(() => run("harvest", 4));
  t = 50000;
  assert.equal(priority(p, t), 0);
  run("harvest", 0);
  assert.equal(p.plots[4].stage, 3);
  assert.throws(() => run("harvest", 0));
  t = p.plots[4].ready;
  run("harvest", 4);
  assert.equal(p.items.paddy, 12);
});
test("corn feeds livestock, products can be sold only once", () => {
  const p = player("Hoa", 0, 0),
    w = newWorld();
  let t = 2000;
  function run(action, b = {}) {
    act(w, p, { action, version: p.version, cell: 5, ...b }, (t += 2000));
  }
  run("hoe");
  run("sow", { crop: "corn" });
  run("water");
  t += 70000;
  run("harvest");
  assert.equal(p.items.corn, 5);
  run("feed");
  assert.equal(p.items.corn, 3);
  assert.throws(() => run("gather"));
  t += 60000;
  run("gather");
  assert.equal(p.items.eggs, 4);
  assert.equal(p.items.milk, 2);
  assert.equal(p.basis.milk, 1400);
  assert.equal(p.basis.eggs, 1400);
  const { turn, quotes } = market(p, prices(w, t + 2000), t + 2000);
  const unit = quotes.milk[1].unit;
  const offer = { item: "milk", quantity: 2, buyer: 1, unit, turn };
  run("sell", offer);
  assert.equal(p.money, 28000 + 2 * unit);
  assert.throws(() => run("sell", offer), /Không đủ hàng/);
});
