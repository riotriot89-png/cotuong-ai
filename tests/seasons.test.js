import test from "node:test";
import assert from "node:assert/strict";
import { newWorld, player, act, prices } from "../server/economy.js";
import {
  storage,
  season,
  risk,
  capacity,
  fees,
  cycle,
  duration,
  warning,
  guardCost,
  villaPrice,
} from "../shared/seasons.js";
import { market, receive } from "../server/trade.js";
function start() {
  const p = player("Mây", 0, 0),
    w = newWorld();
  w.users = [{ p }];
  let now = 2000;
  const run = (action, extra = {}, time = now + 2000) => {
    now = time;
    return act(w, p, { action, version: p.version, ...extra }, now);
  };
  return { p, w, run };
}
const ready = () => ({ stage: 3, ready: 1000, crop: "corn", cost: 7000 });
test("warehouse costs and placement, cap cannot be reduced or stacked", () => {
  const { p, w, run } = start();
  assert.equal(storage(p).limit, 48);
  assert.equal(storage(p).used, 1);
  run("build", { kind: "warehouse", x: 51, y: 51 });
  const id = p.land.pieces.at(-1).id;
  assert.equal(p.money, 35000 - fees[0]);
  assert.equal(storage(p).limit, 96);
  assert.throws(() => run("upgrade", { id }), /Không đủ Xu/);
  p.money = 1000000;
  assert.throws(() => run("store", { id }));
  assert.throws(() => run("build", { kind: "warehouse", x: 52, y: 54 }));
  for (let level = 1; level < fees.length; level++) {
    const money = p.money;
    run("upgrade", { id });
    assert.equal(p.money, money - fees[level]);
    assert.equal(storage(p).limit, capacity[level + 1]);
  }
  assert.throws(() => run("upgrade", { id }));
  run("relocate", { id, x: 52, y: 53, turn: 1 });
  assert.equal(storage(p, w.offers).limit, 576);
});
test("full store leaves all sources and stamina untouched, including both combined outputs", () => {
  for (const [action, prepare, params] of [
    ["seed", () => {}],
    ["serve", (p) => (p.cooking = { until: 1, item: "bread", cost: 3000 })],
    ["collect", (p) => (p.batch = 1)],
    ["catch", (p) => (p.shift = { type: "fish", end: 1 })],
    [
      "pickup",
      (p) => (p.land.pieces.find((o) => o.kind === "coop").until = 1),
      { id: 8 },
    ],
    ["harvest", (p) => (p.plots[0] = ready())],
    ["gather", (p) => (p.fed = 1)],
    [
      "sweep",
      (p) => p.plots.splice(0, 2, ready(), ready()),
      { cells: [0, 1], task: "harvest" },
    ],
  ]) {
    const { p, w, run } = start();
    prepare(p);
    receive(
      p,
      "tomato",
      action === "gather" ? 44 : action === "sweep" ? 42 : 47,
      0,
    );
    const prior = structuredClone(p);
    assert.throws(() => run(action, params), /Kho thiếu/);
    assert.deepEqual(p, prior, action);
    assert.equal(w.ledger.length, 0);
  }
});
test("a legacy overfull farm can sell, then retry harvest without duplicate payment", () => {
  const { p, w, run } = start();
  receive(p, "tomato", 50, 0);
  p.plots[0] = ready();
  assert.throws(() => run("harvest"), /Kho thiếu/);
  const { turn, quotes } = market(p, prices(w, 6000), 6000);
  run("sell", {
    item: "tomato",
    buyer: 2,
    turn,
    unit: quotes.tomato[2].unit,
    quantity: 8,
  });
  run("harvest");
  assert.equal(storage(p).used, 48);
  assert.equal(p.basis.corn, 7000);
  assert.throws(() => run("harvest"));
});
test("listing reserves space and a buyer cannot exceed capacity", () => {
  const { w, p, run } = start();
  receive(p, "paddy", 6, 9000);
  receive(p, "eggs", 41, 0);
  run("list", { price: 21000 });
  const id = w.offers[0].id;
  assert.equal(storage(p, w.offers).free, 0);
  assert.throws(() => run("seed"), /Kho thiếu/);
  const q = player("Sen", 1, 0);
  w.users.push({ p: q });
  receive(q, "eggs", 42, 0);
  assert.throws(
    () => act(w, q, { action: "take", id, version: 0 }, 5000),
    /Kho thiếu/,
  );
  assert.equal(q.money, 35000);
  assert.equal(p.money, 35000);
  assert.equal(w.offers.length, 1);
  run("cancel", { id });
  assert.equal(p.items.paddy, 6);
  assert.equal(storage(p, w.offers).used, 48);
});
test("fish feed, species, old ponds, saved timers and costs", () => {
  for (const [species, food, qty, seconds] of [
    ["carp", "wheat", 5, 155],
    ["tilapia", "corn", 4, 85],
  ]) {
    const { p, run } = start();
    run("build", { kind: "pond", x: 51, y: 51 });
    const pond = () => p.land.pieces.find((o) => o.kind === "pond");
    const id = pond().id;
    assert.throws(() => run("tend", { id, species: "unknown" }));
    assert.throws(() => run("tend", { id, species }));
    const n = species === "carp" ? 2 : 1;
    receive(p, food, n, 1850);
    run("tend", { id, species }, 12000);
    assert.equal(pond().until, 12000 + seconds * 1000);
    assert.equal(p.items[food], 0);
    assert.throws(() => run("pickup", { id }, pond().until - 1));
    run("pickup", { id }, pond().until);
    assert.equal(p.items[species], qty);
    assert.equal(p.basis[species], 1850);
    assert.throws(() => run("pickup", { id }));
    pond().until = 100;
    run("pickup", { id });
    assert.equal(p.items.fish, 3);
  }
});
test("forecast has exact phase boundaries, grace, one paid protection and expiry", () => {
  for (let turn = 0; turn < 4; turn++) {
    const { p, run } = start();
    const end = (turn + 1) * cycle,
      startTime = end - duration;
    assert.equal(season(startTime - warning - 1).phase, "calm");
    assert.equal(season(startTime - warning).phase, "warning");
    assert.equal(season(startTime).phase, "active");
    assert.equal(risk(p, startTime), "");
    assert.throws(() => run("guard", { turn }, startTime - warning), /bảo vệ/);
    p.seasons = 4;
    assert.equal(risk(p, startTime), season(startTime).event.id);
    run("guard", { turn }, startTime - warning + 2000);
    assert.equal(p.energy, 100 - guardCost);
    assert.equal(risk(p, end - 1), "");
    assert.throws(() => run("guard", { turn }, startTime));
    assert.equal(season(end).phase, "calm");
    assert.notEqual(risk(p, end + cycle - 1), "");
  }
});
test("storm delays growing, flood and drought cost energy, nothing is removed offline", () => {
  for (const [turn, action, spent] of [
    [0, "water", 6],
    [1, "hoe", 12],
    [2, "water", 11],
  ]) {
    const { p, run } = start();
    p.seasons = 4;
    const t = (turn + 1) * cycle - 5000;
    if (action === "water") p.plots[0] = { stage: 2, crop: "corn" };
    assert.throws(() => run(action, {}, t), /Thời tiết/);
    run(action, { ack: turn }, t);
    assert.equal(p.energy, 100 - spent);
    if (action === "water")
      assert.equal(p.plots[0].ready, t + 35000 + (turn === 0 ? 20000 : 0));
  }
  const { p, run } = start();
  p.seasons = 4;
  p.plots[0] = ready();
  p.plots[1] = ready();
  p.plots[2] = ready();
  run("sweep", { task: "harvest", cells: [0, 1], ack: 3 }, cycle * 4 - 5000);
  assert.equal(p.items.corn, 8);
  assert.equal(p.basis.corn, 14000);
  run("harvest", { cell: 2 }, cycle * 10);
  assert.equal(p.items.corn, 13);
});
test("house, villa and well automatically protect the right events", () => {
  const { p, run } = start();
  p.money = 200000;
  p.seasons = 4;
  run("build", { kind: "cottage", x: 51, y: 51 });
  const id = p.land.pieces.at(-1).id;
  assert.equal(risk(p, cycle - 1), "");
  assert.equal(risk(p, cycle * 2 - 1), "flood");
  assert.throws(() => run("build", { kind: "cottage", x: 38, y: 38 }));
  assert.throws(() => run("store", { id }));
  const money = p.money;
  run("upgrade", { id });
  assert.equal(p.money, money - villaPrice);
  assert.equal(risk(p, cycle * 2 - 1), "");
  assert.equal(risk(p, cycle * 3 - 1), "drought");
  run("build", { kind: "well", x: 48, y: 41 });
  assert.equal(risk(p, cycle * 3 - 1), "");
  assert.equal(risk(p, cycle * 4 - 1), "pests");
});
