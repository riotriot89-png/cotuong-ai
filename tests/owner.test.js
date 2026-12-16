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
  async function request(op, fields = {}) {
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
    assert.equal(res.statusCode, 200);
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
  await request("logout");
  assert.equal((await request("status")).valid, false);
  await request("login", credentials);
  const status = await request("status");
  assert.ok(
    status.valid && status.remaining > 0 && status.remaining <= 1800000,
  );
});
