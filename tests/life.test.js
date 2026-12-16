import { test } from "node:test";
import assert from "node:assert/strict";
import { player, newWorld, act, prices } from "../server/economy.js";
import { social, profile, tour } from "../server/life.js";
import { stats, tree, ranking } from "../shared/life.js";
import { receive, market } from "../server/trade.js";
function pair() {
  const w = newWorld(),
    p = player("Mai", 0, 1000),
    q = player("Sen", 1, 1000);
  const run = (op, extra = {}, t = 2500) =>
    social(w, p, q, { op, version: p.version, ...extra }, t);
  return { w, p, q, run };
}
test("Only public fields leave a farm. A heart is reversible, favorites are private", () => {
  const { p, q, run } = pair();
  q.plots[1].cost = 4567;
  q.letters = [{ text: "Private" }];
  q.land.pieces[0].cost = 5432;
  run("favorite");
  run("heart");
  const card = profile(q, 2500),
    guest = tour(q, 2500);
  assert.equal(card.hearts, 1);
  for (const k of [
    "money",
    "letters",
    "history",
    "items",
    "liked",
    "favorites",
    "version",
    "basis",
    "daily",
  ])
    assert.ok(!(k in guest));
  assert.ok(!("cost" in guest.plots[1]) && !("cost" in guest.pieces[0]));
  run("heart");
  assert.equal(profile(q, 2500).hearts, 0);
  assert.deepEqual(p.favorites, [q.id]);
  assert.throws(() => run("heart", { version: 0 }));
  assert.throws(() =>
    social({}, p, p, { op: "heart", version: p.version }, 2500),
  );
});
test("Daily neighbor help respects Vietnam midnight and keeps owner inventory intact", () => {
  const { q, p, run } = pair();
  const before = structuredClone(q.items);
  q.plots[0].stage = 2;
  run("water");
  assert.equal(q.plots[0].ready, 47500);
  assert.throws(() => run("water"));
  run("feed");
  assert.equal(q.land.pieces.find((o) => o.kind === "coop").until, 62500);
  assert.throws(() => run("feed"));
  assert.deepEqual(q.items, before);
  assert.equal(p.helps, 2);
  q.plots[0].ready = 61213000;
  run("water", {}, 61200000);
  assert.equal(q.plots[0].ready, 61200000);
});
test("A gift debits once and remains claimable even if storage is full", () => {
  const { p, q, w, run } = pair();
  receive(p, "corn", 2, 4000);
  assert.throws(() => run("send", { gift: true, text: "<b>bad</b>" }));
  run("send", { gift: true, text: "Mến chào!" });
  assert.equal(p.items.corn, 1);
  assert.equal(p.basis.corn, 2000);
  assert.throws(() => run("send", { gift: true, text: "Lần hai" }));
  const claim = (op = "claim") =>
    social(w, q, null, { op, id: q.letters[0].id, version: q.version }, 2700);
  receive(q, "paddy", 47, 0);
  assert.throws(() => claim("discard"));
  assert.throws(() => claim(), /Kho đầy/);
  assert.equal(q.letters[0].gift, true);
  q.items.paddy--;
  claim();
  assert.throws(() => claim());
  assert.equal(q.items.corn, 1);
  claim("discard");
  assert.equal(q.letters.length, 0);
});
test("Profile respects locked badges, appearance choices and time-based tree growth", () => {
  const { p, run } = pair();
  p.owned = ["outfit-4", "frame-9", "plate-6", "ride-16"];
  const style = {
    pet: 1,
    ride: 6,
    outfit: 4,
    avatar: 2,
    frame: 3,
    bio: "Mùa vàng",
    title: 1,
    petName: "Mít",
  };
  assert.throws(() => run("style", style));
  assert.throws(() => run("style", { ...style, title: 0, ride: 25 }));
  assert.throws(() => run("style", { ...style, title: 0, plate: 21 }));
  run("style", { ...style, title: 0, plate: 6, frame: 9, ride: 16 });
  assert.equal(profile(p, 2700).plate, 6);
  assert.equal(profile(p, 2700).ride, 16);
  assert.equal(profile(p, 2700).frame, 9);
  assert.equal(profile(p, 2700).petName, "Mít");
  assert.deepEqual(
    [0, 2, 6, 29].map((i) => tree(p, p.born + i * 86400000)),
    [0, 1, 2, 3],
  );
});
test("Ranks share ties and exclude empty scores. Assets include building upgrades", () => {
  const { p } = pair();
  assert.deepEqual(
    ranking(
      [1, 4, 4, 0, 2].map((n, i) => ({ name: String(i), fish: n })),
      "fish",
    ).map((o) => o.rank),
    [1, 1, 3, 4],
  );
  const base = stats(p, 0).worth;
  p.land.pieces.push(
    { kind: "warehouse", level: 2 },
    { kind: "cottage", upgraded: true },
  );
  assert.equal(stats(p, 0).worth - base, 22000 + 48000 + 38000 + 85000);
});
test("Rare collection and sales are awarded on successful transactions only", () => {
  const { p, w } = pair();
  const doAct = (action, t, more = {}) =>
    act(w, p, { action, version: p.version, ...more }, t);
  doAct("fish", 5000);
  assert.throws(() => doAct("catch", 5500));
  assert.equal(p.album, undefined);
  doAct("catch", 24000);
  assert.equal(p.items.fish, 2);
  assert.equal(stats(p, 24000).fish, 1);
  const { turn, quotes } = market(p, prices(w, 27000), 27000);
  const unit = quotes.fish[0].unit;
  doAct("sell", 27000, { buyer: 0, item: "fish", quantity: 1, unit, turn });
  assert.equal(p.sales, unit);
});

test("All ride choices keep a finite speed and both character models have art", async () => {
  const { rides, rideSpeed, rideArt, frames, plates } =
    await import("../shared/life.js");
  const { access } = await import("node:fs/promises");
  const exists = (k) =>
    access(new URL("../public/life/" + k + ".webp", import.meta.url));
  assert.equal(rideSpeed.length, rides.length);
  for (const [i] of rides.entries()) {
    assert.ok(Number.isFinite(rideSpeed[i]) && rideSpeed[i] > 0);
    if (i) for (const m of ["m", "f"]) await exists(rideArt(i, m));
  }
  assert.equal(plates.length, 21);
  for (let i = 1; i <= 20; i++) await exists("banner" + i);
  assert.deepEqual(plates.slice(1), frames.slice(4, 24));
  for (let i = 4; i < frames.length; i++) await exists("ring" + i);
});
