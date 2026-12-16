import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { newWorld, player, act, prices } from "../server/economy.js";
import { market, receive } from "../server/trade.js";
import { crops } from "../shared/rice.js";
import { items, dishes } from "../shared/trade.js";
import {
  widen,
  placementError,
  expansion,
  production,
  edge,
} from "../shared/land.js";

function setup() {
  const p = player("Nếp", 1, 0),
    w = newWorld();
  let t = 10000;
  function run(action, body = {}, dt = 2000) {
    const draft = structuredClone(p);
    const result = act(
      w,
      draft,
      { action, version: p.version, ...body },
      (t += dt),
    );
    for (const key of Object.keys(p)) if (!(key in draft)) delete p[key];
    Object.assign(p, draft);
    return result;
  }
  return { p, w, run, now: () => t };
}

test("resize exactly once for every legacy tier, keep current batches and stored objects", () => {
  for (let size = 16; size <= 40; size += 4) {
    const land = {
      size,
      next: 4,
      pieces: [
        {
          id: 1,
          kind: "coop",
          x: 21,
          y: 15,
          turn: 1,
          until: 50000,
          cost: 1400,
        },
        { id: 2, kind: "well", x: 12, y: 12, turn: 0, stored: true },
        { id: 3, kind: "bed", cell: 5, x: 18, y: 22, turn: 0 },
      ],
    };
    const prev = structuredClone(land);
    widen(land);
    assert.equal(land.size, size);
    assert.equal(land.edge, edge);
    assert.equal(
      expansion(land.size),
      [7500, 12500, 15000, 60000, 135000, 240000, 375000][(size - 16) / 4],
    );
    assert.deepEqual(
      land.pieces.slice(0, 3),
      prev.pieces.map((o) => ({ ...o, x: o.x + 28, y: o.y + 28 })),
    );
    for (const o of land.pieces.filter((o) => !o.stored))
      assert.equal(placementError(land, o), "");
    assert.equal(land.next, 4);
    const copy = structuredClone(land);
    assert.deepEqual(widen(land), copy);
  }
});

test("all crops use timed harvests, tracked cost and illustrations", () => {
  for (const [crop, c] of Object.entries(crops)) {
    const { p, run } = setup();
    p.money = 500000;
    p.xp = 80000;
    run("hoe");
    run("sow", { crop });
    run("water");
    assert.throws(() => run("harvest", {}, c.ms - 1));
    run("harvest", {}, 1);
    assert.equal(p.items[crop], c.yield);
    assert.equal(p.xp, 80000 + c.xp);
    assert.equal(p.basis[crop], crop === "paddy" ? 0 : c.cost);
    if (crop !== "paddy") assert.ok(existsSync("public/" + crop + ".webp"));
  }
});

test("each new animal consumes the right fodder and gives one priced lot", () => {
  for (const kind of ["goatpen", "duckpond", "hutch", "hive"]) {
    const { p, run } = setup();
    if (kind === "goatpen") run("build", { kind, x: 52, y: 52 });
    const { id } = p.land.pieces.find((o) => o.kind === kind);
    const [item, amount, sec, n, k] = production[kind];
    if (n) {
      assert.throws(() => run("tend", { id }));
      receive(p, k, n, n * 1500);
    }
    run("tend", { id });
    if (n) assert.equal(p.items[k], 0);
    assert.throws(() => run("pickup", { id }, sec * 1000 - 1));
    run("pickup", { id }, 1);
    assert.equal(p.items[item], amount);
    assert.equal(p.basis[item], n * 1500);
    assert.throws(() => run("pickup", { id }));
  }
});

test("cooking persists, debits ingredients once, carries costs and supports eating and selling", () => {
  for (const [item, dish] of Object.entries(dishes)) {
    const { p, w, run, now } = setup();
    assert.throws(() => run("cook", { item }));
    assert.throws(() => run("cook", { item: "banana" }));
    let total = 0;
    for (const [key, n] of Object.entries(dish.inputs)) {
      receive(p, key, n, n * 1000);
      total += n * 1000;
    }
    run("cook", { item });
    assert.equal(p.cooking.cost, total);
    for (const k of Object.keys(dish.inputs)) assert.equal(p.items[k], 0);
    Object.assign(p, JSON.parse(JSON.stringify(p)));
    assert.throws(() => run("cook", { item }));
    assert.throws(() => run("serve", {}, dish.seconds * 1000 - 2001));
    run("serve", {}, 1);
    assert.throws(() => run("serve"));
    assert.equal(p.basis[item], total);
    assert.equal(p.items[item], dish.qty);
    p.energy = 20;
    p.rest = now();
    run("eat", { item });
    assert.equal(p.energy, 20 + dish.energy);
    const t = now() + 2000,
      { turn, quotes } = market(p, prices(w, t), t);
    run("sell", {
      item,
      buyer: 0,
      turn,
      unit: quotes[item][0].unit,
      quantity: dish.qty - 1,
      acceptLoss: true,
    });
    assert.equal(p.items[item], 0);
    assert.equal(p.basis[item], 0);
    assert.throws(() => run("eat", { item }));
  }
});
test("all trade goods have assets and finite quotes", () => {
  const { w, p } = setup(),
    t = 1000;
  const { quotes } = market(p, prices(w, t), t);
  for (const k of items) {
    assert.ok(existsSync("public/goods/" + k + ".webp"));
    assert.ok(quotes[k].every((q) => Number.isFinite(q.unit) && q.unit > 0));
  }
});
