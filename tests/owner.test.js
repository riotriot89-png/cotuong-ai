import game from "../api/game.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import owner from "../api/owner.js";

test("Admin onboarding, read-only report, logout and login in an isolated local store", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "cnv-owner-test-"));
  const base = process.cwd();
  t.after(async () => {
    process.chdir(base);
    await rm(dir, { force: true, recursive: true });
  });
  process.chdir(dir);
  delete process.env.VERCEL;
  process.env.CNV_LOCAL = "1";
  process.env.CNV_STORAGE = "blob";
  process.env.CNV_ADMIN_SETUP = randomUUID();
  const credentials = { user: "LocalTest", password: randomUUID() };
  let cookie = "";
  async function request(op, fields = {}, statusCode = 200) {
    const headers = {
      host: "localhost",
      origin: "http://localhost",
      "content-type": "application/json",
      cookie,
    };
    const res = {
      setHeader(key, value) {
        if (key === "Set-Cookie") {
          assert.match(value, /HttpOnly; SameSite=Strict/);
          cookie = value.split(";")[0];
        }
      },
      end(s) {
        this.body = JSON.parse(s);
      },
    };
    await owner({ method: "POST", headers, body: { op, ...fields } }, res);
    assert.equal(res.statusCode, statusCode);
    return res.body;
  }
  assert.equal((await request("status")).setup, true);
  await request("setup", { ...credentials, code: process.env.CNV_ADMIN_SETUP });
  assert.equal((await request("status")).setup, false);
  assert.deepEqual(await request("report"), {
    players: [],
    ledger: [],
    offers: 0,
  });
  const catalog = await request("catalog");
  assert.equal(catalog.items.find((o) => o.key === "outfit-8").mode, "hidden");
  await request("publish", {
    key: "outfit-8",
    mode: "sale",
    value: 5000,
    revision: catalog.revision,
  });
  assert.equal(
    (await request("catalog")).items.find((o) => o.key === "outfit-8").value,
    5000,
  );
  let farmCookie = "";
  const account = { name: "Kiểm thử", password: randomUUID() };
  async function farm(action) {
    const res = {
      setHeader(k, v) {
        if (k === "Set-Cookie") farmCookie = v[0].split(";")[0];
      },
      end(s) {
        this.data = JSON.parse(s);
      },
    };
    await game(
      {
        method: "POST",
        headers: { "content-type": "application/json", cookie: farmCookie },
        body: { action, ...account },
      },
      res,
    );
    return res.data;
  }
  const { p } = await farm("register");
  const manage = (task, version, amount, status) =>
    request("manage", { id: p.id, task, version, amount }, status);
  await manage("grant", 0, -1, 400);
  await manage("grant", 0, 1250);
  await manage("grant", 0, 1250, 400);
  const updated = (await farm("state")).p;
  assert.equal(updated.money, p.money + 1250);
  assert.equal(updated.sales, p.sales);
  assert.equal(updated.history[0].delta, 1250);
  await manage("kick", 1);
  assert.equal((await farm("state")).p, null);
  assert.ok((await farm("login")).p);
  await manage("ban", 2);
  assert.equal((await farm("state")).p, null);
  assert.match((await farm("login")).error, /khóa/);
  assert.equal((await request("report")).players[0].banned, true);
  await manage("unban", 3);
  assert.ok((await farm("login")).p);
  assert.deepEqual(
    (await request("report")).ledger.map((o) => o.action),
    ["unban", "ban", "kick", "grant"],
  );
  await request("logout");
  await manage("grant", 4, 10, 401);
  assert.equal((await request("status")).valid, false);
  await request("login", credentials);
  const status = await request("status");
  assert.ok(
    status.valid && status.remaining > 0 && status.remaining <= 1800000,
  );
});
