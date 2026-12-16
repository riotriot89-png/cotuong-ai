import test from "node:test";
import assert from "node:assert/strict";
import { player, act, newWorld, prices } from "../server/economy.js";
import { market } from "../server/trade.js";
import {
  initialLand,
  placementError,
  grid,
  gate,
  expansion,
} from "../shared/land.js";
function fixture() {
  const p = player("Hoa", 0, 0),
    world = newWorld();
  let t = 5000;
  function run(action, body = {}, delay = 2000) {
    const draft = structuredClone(p);
    const result = act(
      world,
      draft,
      { action, version: p.version, ...body },
      (t += delay),
    );
    Object.assign(p, draft);
    return result;
  }
  return { p, world, run, time: () => t };
}
test("initial layout fits, every piece reachable and account state isolated", () => {
  const a = fixture(),
    b = fixture();
  for (const piece of a.p.land.pieces)
    assert.equal(placementError(a.p.land, piece), "");
  assert.equal(grid(a.p.land)[gate].kind, "path");
  a.run("build", { kind: "pond", x: 51, y: 51, turn: 1 });
  assert.equal(a.p.money, 21000);
  assert.deepEqual(b.p.land, initialLand());
  const id = a.p.land.pieces.at(-1).id;
  a.run("relocate", { id, x: 52, y: 52, turn: 0 });
  a.run("store", { id });
  assert.equal(grid(a.p.land)[52 * 96 + 52], null);
  a.run("relocate", { id, x: 52, y: 52, turn: 1 });
  assert.equal(a.p.money, 21000);
});
test("reject overlap, blocked gate, out of bounds, forged kind/rotation and replay", () => {
  const { p, run } = fixture();
  for (const args of [
    { x: 47, y: 48 },
    { x: 42, y: 49 },
    { x: 35, y: 41 },
    { x: 52, y: 52, turn: 3 },
    { x: 52, y: 52, kind: "house" },
    { x: 52, y: 52, kind: "__proto__" },
    { x: 52.2, y: 51 },
    { x: 52, y: 51, version: 1 },
  ])
    assert.throws(() => run("build", { kind: "barn", ...args }));
  assert.throws(() => run("store", { id: 1 }));
  const path = p.land.pieces.find((o) => o.x === 48 && o.y === 48);
  run("store", { id: path.id });
  assert.throws(() => run("build", { kind: "well", x: 48, y: 47 }));
  assert.equal(p.money, 35000);
});
test("each expansion charges server price, final boundary is exactly 96", () => {
  const { p, run } = fixture();
  run("expand");
  assert.equal(p.money, 20000);
  p.money = 12000;
  assert.throws(() => run("expand"));
  p.money = 50000000;
  while (p.land.size < 96) {
    const before = p.money,
      price = expansion(p.land.size);
    run("expand");
    assert.equal(before - p.money, price);
  }
  assert.throws(() => run("expand"));
  run("build", { kind: "palm", x: 95, y: 95 });
  assert.throws(() => run("build", { kind: "palm", x: 95, y: 96 }));
});
test("legacy fields survive layout changes, added plot and sweep settle together", () => {
  const { p, run } = fixture();
  delete p.land;
  run("hoe", { cell: 0 });
  run("sow", { cell: 0 });
  run("water", { cell: 0 });
  const ready = p.plots[0].ready;
  run("build", { kind: "bed", x: 52, y: 51 });
  run("relocate", { id: 1, x: 52, y: 53, turn: 1 });
  assert.equal(p.plots[0].ready, ready);
  run("sweep", { cells: [1, 6], task: "hoe" });
  assert.throws(() =>
    run("sweep", { cells: [1, 1], task: "sow", crop: "corn" }),
  );
  assert.throws(() =>
    run("sweep", { cells: [1, 6], task: "sow", crop: "paddy" }),
  );
  run("sweep", { cells: [1, 6], task: "sow", crop: "corn" });
  assert.equal(p.money, 9000);
  run("sweep", { cells: [1, 6], task: "water" });
  assert.throws(() => run("sweep", { cells: [1, 6], task: "harvest" }));
  run("sweep", { cells: [1, 6], task: "harvest" }, 71000);
  assert.equal(p.items.corn, 10);
});
test("production requires ownership, food and time; upgrade and pickup exactly once", () => {
  const { p, run, world, time } = fixture(),
    id = p.land.pieces.find((o) => o.kind === "coop").id;
  assert.throws(() => run("tend", { id }));
  p.items.corn = 1;
  run("upgrade", { id });
  run("tend", { id });
  assert.equal(p.items.corn, 0);
  assert.throws(() => run("store", { id }));
  assert.throws(() => run("pickup", { id }));
  run("pickup", { id }, 60000);
  assert.equal(p.items.eggs, 8);
  assert.throws(() => run("pickup", { id }));
  const t = time() + 2000;
  const { turn, quotes } = market(p, prices(world, t), t);
  const unit = quotes.eggs[1].unit;
  const start = p.money;
  const msg = run("sell", { item: "eggs", buyer: 1, quantity: 8, unit, turn });
  assert.match(msg, /chưa rõ vốn/);
  assert.equal(p.money, start + 8 * unit);
});
