import { test } from "node:test";
import assert from "node:assert/strict";
import { access } from "node:fs/promises";
import { player, newWorld, act } from "../server/economy.js";
import { safeguard } from "../server/funds.js";
import { social } from "../server/life.js";
import { inventory, storefront, configure } from "../server/shop.js";
import { catalog } from "../shared/land.js";
function fixture() {
  const w = newWorld(),
    p = player("Lan", 0, 1000);
  let time = 5000;
  function run(data) {
    const b = { version: p.version, ...data };
    time += 3000;
    return safeguard(w, p, b, () =>
      b.action === "social" ? social(w, p, null, b, time) : act(w, p, b, time),
    );
  }
  return {
    w,
    p,
    run,
    buy: (key, opts) =>
      run({ action: "acquire", key, ...storefront(w)[key], ...opts }),
  };
}
test("Every listing has art and the public shop only lists released items", async () => {
  const w = newWorld();
  for (const o of inventory(w)) {
    await access(new URL("../public/life/" + o.art + ".webp", import.meta.url));
    assert.equal(!!storefront(w)[o.key], o.mode !== "hidden");
  }
});
test("Shop honors price changes, unlocks, one-time ownership and balance", () => {
  const { w, p, buy } = fixture();
  const cash = p.money;
  assert.throws(() => buy("ride-16"), /Không đủ/);
  assert.throws(() => buy("hat-8"), /thay đổi/);
  const change = { key: "hat-8", mode: "sale", value: 5000, revision: 0 };
  assert.equal(configure(w, change).revision, 1);
  assert.ok(configure(w, change).error);
  assert.throws(() => buy("hat-8", { value: 3000 }), /thay đổi/);
  buy("hat-8");
  assert.throws(() => buy("hat-8"), /sở hữu/);
  assert.throws(() => buy("outfit-2"), /điều kiện/);
  p.casts = 10;
  buy("outfit-2");
  buy("plate-1");
  assert.equal(p.money, cash - 5000);
});
test("An owner keeps a retired item and can dismount and remount", () => {
  const { w, p, buy, run } = fixture();
  const style = {
    action: "social",
    op: "style",
    bio: "",
    petName: "",
    pet: 0,
    title: 0,
    avatar: 0,
    frame: 0,
    ride: 1,
    hat: 1,
    pants: 1,
    hair: 1,
    glasses: 1,
    shoes: 1,
    outfit: 1,
  };
  assert.throws(() => run(style), /sở hữu/);
  for (const type of [
    "ride",
    "hat",
    "pants",
    "hair",
    "glasses",
    "shoes",
    "outfit",
  ])
    buy(type + "-1");
  configure(w, { key: "hat-1", mode: "hidden", value: 0, revision: 0 });
  run(style);
  assert.equal(p.hat, 1);
  for (const id of [0, 1]) {
    run({ action: "social", op: "mount" });
    assert.equal(p.ride, id);
  }
});
test("Bulk decorations charge once and stored pieces can be placed independently", () => {
  const { p, run } = fixture(),
    cash = p.money;
  const build = {
    action: "build",
    kind: "fence",
    count: 10,
    x: 37,
    y: 37,
    turn: 0,
  };
  assert.throws(() => run({ ...build, count: 51 }), /Số lượng/);
  assert.throws(() => run({ ...build, kind: "bed" }), /Số lượng/);
  run(build);
  const pieces = p.land.pieces.filter((o) => o.stored && o.kind === "fence");
  assert.equal(pieces.length, 9);
  assert.equal(new Set(pieces.map((o) => o.id)).size, 9);
  run({ ...build, action: "relocate", id: pieces[0].id, x: 38 });
  assert.equal(p.money, cash - 10 * catalog.fence[3]);
  assert.equal(
    p.land.pieces.filter((o) => o.stored && o.kind === "fence").length,
    8,
  );
});
test("Modern pieces stay unpublished and profile saves preserve wardrobe", () => {
  const { w, p, run } = fixture();
  const items = inventory(w).filter(
    (o) =>
      ["hat", "hair", "outfit", "pants", "glasses", "shoes"].includes(o.type) &&
      o.id >= 9,
  );
  assert.equal(items.length, 120);
  assert.ok(items.every((o) => o.mode === "hidden"));
  p.owned = items.map((o) => o.key);
  const base = {
    action: "social",
    op: "style",
    ride: 0,
    pet: 0,
    avatar: 1,
    title: 0,
    frame: 0,
    bio: "Lúa xanh",
    petName: "",
  };
  run({ ...base, section: "profile" });
  run({
    ...base,
    section: "closet",
    bio: "",
    outfit: 20,
    pants: 16,
    shoes: 16,
    hat: 12,
    hair: 12,
    glasses: 12,
  });
  assert.equal(p.bio, "Lúa xanh");
  run({ ...base, section: "profile", avatar: 2 });
  assert.equal(p.outfit, 20);
  assert.equal(p.avatar, 2);
});
test("Each storefront omits purchased, claimed and equipped legacy items", () => {
  const { p, w, buy } = fixture();
  p.hat = 1;
  assert.ok(storefront(w, p)["outfit-1"]);
  buy("outfit-1");
  buy("plate-1");
  for (const key of ["outfit-1", "plate-1", "hat-1"]) {
    assert.equal(storefront(w, p)[key], undefined);
    assert.ok(storefront(w, {})[key]);
  }
});
