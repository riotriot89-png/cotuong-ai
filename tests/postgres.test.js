import { safeguard } from "../server/funds.js";
import { social } from "../server/life.js";
import assert from "node:assert/strict";
import { test } from "node:test";
import pg from "pg";
import { randomUUID } from "node:crypto";
import { importWorld, pgTransaction } from "../server/postgres.js";
import { newWorld, player, act } from "../server/economy.js";

import { digest } from "../server/google.js";

const endpoint = process.env.CNV_TEST_POSTGRES;
test(
  "PostgreSQL import, 100 independent farms, simultaneous legacy refunds and rollback",
  { skip: !endpoint },
  async (t) => {
    const url = new URL(endpoint);
    assert.ok(["127.0.0.1", "localhost"].includes(url.hostname));
    const admin = new pg.Pool({ connectionString: url.href });
    const name = "cnv_test_" + randomUUID().replaceAll("-", "");
    await admin.query("CREATE DATABASE " + name);
    url.pathname = "/" + name;
    const db = new pg.Pool({ connectionString: url.href, max: 10 });
    t.after(async () => {
      await db.end();
      await admin.query("DROP DATABASE " + name);
      await admin.end();
    });
    const world = newWorld();
    for (let i = 0; i < 100; i++) {
      const p = player("Nhà " + i, 0, 1000);
      world.users.push({
        p,
        sessions: [{ hash: digest(String(i)), exp: 999999 }],
      });
    }
    const seller = world.users[0].p;
    world.offers.push({
      owner: seller.id,
      id: randomUUID(),
      basis: 7000,
      price: 20000,
    });
    seller.version = 1;
    world.ledger.push([4000, seller.id, "list", 0]);
    const offer = world.offers[0].id;
    assert.deepEqual(await importWorld(db, world), {
      farms: 100,
      offers: 1,
      entries: 1,
    });
    await assert.rejects(importWorld(db, world));
    const load = (action, fn) =>
      pgTransaction(
        db,
        { action, session: digest("8"), target: world.users[9].p.id },
        fn,
      );
    await load("publish", (w) => {
      w.shop = { "hat-8": { mode: "sale", value: 3000 } };
      w.shopRevision = 1;
    });
    await load("state", (w) => {
      assert.equal(w.shopRevision, 1);
      assert.equal(w.shop["hat-8"].value, 3000);
    });
    const count = await load("neighbors", async (w) => w.users.length);
    assert.equal(count, 100);
    const between = async (w) => {
      assert.equal(w.users.length, 2);
      const p = w.users.find((u) => u.p.id === world.users[8].p.id).p;
      const q = w.users.find((u) => u.p.id === world.users[9].p.id).p;
      return social(w, p, q, { op: "heart", version: 0 }, 4000);
    };
    await load("visit", between);
    const perform = (i, action, version, extra = {}) =>
      pgTransaction(
        db,
        { session: digest(String(i)), action, offer, item: extra.item },
        async (w) => {
          assert.ok(w.users.length < 3);
          const p = w.users.find(
            (u) => u.sessions[0].hash === digest(String(i)),
          ).p;
          if (action === "state") return p;
          const b = { version, action, ...extra };
          return safeguard(w, p, b, () => act(w, p, b, 10000 + version * 2000));
        },
      );
    const players = Array.from({ length: 100 }, (_, i) => i);
    const before = performance.now();
    await Promise.all(players.map((i) => perform(i, "hoe", i === 0 ? 1 : 0)));
    t.diagnostic(
      "100 independent hoe transactions, local PG, 10 connections: " +
        Math.round(performance.now() - before) +
        " ms",
    );
    const batch = await Promise.allSettled([
      perform(0, "cancel", 2, { id: offer }),
      perform(0, "cancel", 2, { id: offer }),
    ]);
    assert.equal(batch.filter((x) => x.status === "fulfilled").length, 1);
    const [owner, a, b] = await Promise.all(
      [0, 1, 2].map((i) => perform(i, "state")),
    );
    assert.equal(owner.money, 35000);
    assert.equal(a.money + b.money, 70000);
    assert.equal(owner.items.paddy, 6);
    assert.equal((await db.query("SELECT * FROM cnv.offers")).rowCount, 0);
    assert.equal((await db.query("SELECT * FROM cnv.ledger")).rowCount, 102);
    await assert.rejects(perform(3, "hoe", 0));
    assert.equal((await perform(3, "state")).version, 1);
    const replay = await Promise.allSettled([
      perform(4, "sow", 1),
      perform(4, "sow", 1),
    ]);
    assert.equal(replay.filter((o) => o.status === "fulfilled").length, 1);
    assert.equal((await perform(4, "state")).version, 2);
    await load("social", (w) => {
      const p = w.users.find((u) => u.p.id === world.users[8].p.id).p;
      const q = w.users.find((u) => u.p.id === world.users[9].p.id).p;
      return social(w, p, q, { op: "heart", version: p.version }, 11000);
    });
    assert.deepEqual((await perform(9, "state")).hearts, [world.users[8].p.id]);
  },
);
