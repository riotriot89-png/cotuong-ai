import test from "node:test";
import assert from "node:assert/strict";
import { newWorld, player, act, prices } from "../server/economy.js";
import { progressXP, threshold, fruit, crops } from "../shared/rice.js";
import { market } from "../server/trade.js";
import { period, buyers } from "../shared/trade.js";
import { safeguard } from "../server/funds.js";
function fixture() {
  const w = newWorld(),
    p = player("Nắng", 0, 0);
  let t = 3000;
  function run(action, extra = {}) {
    const b = { version: p.version, action, ...extra };
    t += 2000;
    return safeguard(w, p, b, () => act(w, p, b, t));
  }
  return { p, w, run };
}
test("Farm level uses EXP only, including old farms, every fruit locks on single and batch sow", () => {
  for (const [crop, c] of Object.entries(fruit)) {
    const { p, run } = fixture();
    delete p.xp;
    p.seasons = 9000;
    p.harvests = 8000;
    assert.equal(progressXP(p).level, 1);
    p.money = 900000;
    p.seasons = 0;
    run("sweep", { task: "hoe", cells: [0, 1] });
    p.xp = threshold(c.level) - 1;
    const snapshot = structuredClone(p);
    assert.throws(() => run("sow", { crop, xp: 100000, level: 17 }), /Cần cấp/);
    assert.throws(
      () => run("sweep", { task: "sow", cells: [0, 1], crop }),
      /Cần cấp/,
    );
    assert.deepEqual(p, snapshot);
    p.xp++;
    run("sweep", { task: "sow", cells: [0, 1], crop });
    assert.equal(p.money, 900000 - 2 * c.cost);
    assert.equal(p.xp, threshold(c.level));
  }
});
test("Mixed harvest grants each crop once and rolls back EXP when storage fills", () => {
  const { p, run } = fixture();
  p.xp = 280;
  p.items.eggs = 40;
  for (const [cell, crop] of ["corn", "tomato"].entries())
    p.plots[cell] = { crop, stage: 3, ready: 1000, cost: 0 };
  const before = structuredClone(p),
    batch = { task: "harvest", cells: [0, 1] };
  assert.throws(() => run("sweep", batch), /Kho thiếu/);
  assert.deepEqual(p, before);
  p.items.eggs = 0;
  assert.match(run("sweep", batch), /Lên cấp 2/);
  assert.equal(p.xp, 280 + crops.corn.xp + crops.tomato.xp);
  assert.throws(() => run("sweep", batch));
  assert.equal(p.xp, 309);
});
test("Fruit progression rewards longer waits and merchant prices stay ordered across 120 turns", () => {
  const { p, w } = fixture();
  let last = 0;
  for (const c of Object.values(fruit)) {
    const perMinute = ((c.yield * c.price - c.cost) * 60000) / c.ms;
    assert.ok(perMinute > last && perMinute < 9500);
    last = perMinute;
  }
  for (let t = 0; t < 120 * period; t += period) {
    const { quotes, orders } = market(p, prices(w, t), t);
    assert.ok(orders.every((o) => buyers[o.customer]?.likes.includes(o.item)));
    for (let id = 0; id < buyers.length; id++) {
      let prior = 0;
      for (const k of Object.keys(fruit)) {
        const { unit } = quotes[k][id];
        assert.ok(unit > prior);
        prior = unit;
      }
    }
  }
});
test("Orchard EXP arrives only on pickup and cannot be repeated", () => {
  const { p, run } = fixture();
  for (const kind of ["mango", "palm"]) {
    const tree = p.land.pieces.find((o) => o.kind === kind);
    tree.until = 1;
    tree.cost = 0;
    run("pickup", { id: tree.id });
    assert.throws(() => run("pickup", { id: tree.id }));
  }
  assert.equal(p.xp, 54);
});
