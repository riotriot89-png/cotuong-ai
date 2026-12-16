import pg from "pg";
import { isDeepStrictEqual } from "node:util";
import { Rule } from "./economy.js";

// Dedicated server-side connection through Supavisor in transaction mode.
// Never use a VITE_ variable or a public Supabase API schema for game data.
let pool;
export function database() {
  if (pool) return pool;
  const url = new URL(process.env.CNV_DATABASE_URL);
  const local =
    !process.env.VERCEL &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (
    !local &&
    !url.hostname.endsWith(".supabase.com") &&
    !url.hostname.endsWith(".supabase.co")
  )
    throw new Error("Expected a Supabase pooler URL");
  if (process.env.VERCEL && process.env.VERCEL_ENV !== "production")
    throw new Error("Use a separate local test database");
  for (const param of ["sslmode", "sslcert", "sslkey", "sslrootcert", "ssl"])
    url.searchParams.delete(param);
  pool = new pg.Pool({
    connectionString: url.href,
    ssl: local ? false : { rejectUnauthorized: true },
    max: 3,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 5000,
    allowExitOnIdle: true,
  });
  pool.on("error", (e) => console.error("Database connection", e.code));
  return pool;
}

async function atomic(db, run, mode = "") {
  const client = await db.connect();
  try {
    await client.query("BEGIN " + mode);
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    if (error.code === "23505")
      throw new Rule("Tên hoặc tài khoản đã được sử dụng");
    throw error;
  } finally {
    client.release();
  }
}

const schema = `
CREATE SCHEMA cnv;
REVOKE ALL ON SCHEMA cnv FROM PUBLIC;
CREATE TABLE cnv.farms (
 id uuid PRIMARY KEY,
 handle text UNIQUE NOT NULL,
 doc jsonb NOT NULL,
 google_id text GENERATED ALWAYS AS (doc->>'google') STORED UNIQUE,
 CHECK (id = (doc->'p'->>'id')::uuid)
);
CREATE INDEX cnv_session ON cnv.farms USING gin ((doc->'sessions') jsonb_path_ops);
CREATE TABLE cnv.market (id int PRIMARY KEY CHECK(id=1), supply bigint NOT NULL, last_ms bigint NOT NULL, shop jsonb NOT NULL);
CREATE TABLE cnv.offers (id uuid PRIMARY KEY, owner uuid UNIQUE REFERENCES cnv.farms(id), lot jsonb NOT NULL);
CREATE TABLE cnv.ledger (seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, entry jsonb NOT NULL);
`;
const json = JSON.stringify;
async function insertFarm(client, u) {
  await client.query("INSERT INTO cnv.farms(id,handle,doc) VALUES($1,$2,$3)", [
    u.p.id,
    u.p.name.toLowerCase(),
    json(u),
  ]);
}
async function insertOffer(client, o) {
  await client.query("INSERT INTO cnv.offers(id,owner,lot) VALUES($1,$2,$3)", [
    o.id,
    o.owner,
    json(o),
  ]);
}
async function record(client, entries) {
  if (!entries.length) return;
  const { rows } = await client.query(
    "INSERT INTO cnv.ledger(entry) SELECT value FROM jsonb_array_elements($1::jsonb) RETURNING seq",
    [json(entries)],
  );
  // Prune in batches so unrelated farm actions do not share a hot row.
  const last = Number(rows.at(-1).seq);
  if (last % 256 < entries.length)
    await client.query("DELETE FROM cnv.ledger WHERE seq <= $1", [last - 1000]);
}

// This is a one-time, offline import. No overwrite, even on a second execution.
export async function importWorld(db, world) {
  const w = JSON.parse(json(world));
  if (!w.users?.length || !Array.isArray(w.offers) || !Array.isArray(w.ledger))
    throw Error("No valid source world");
  return atomic(db, async (client) => {
    await client.query(schema);
    for (const user of w.users) await insertFarm(client, user);
    for (const o of w.offers) await insertOffer(client, o);
    await client.query("INSERT INTO cnv.market VALUES(1,$1,$2,$3)", [
      w.supply,
      w.last,
      json({ items: w.shop ?? {}, revision: w.shopRevision ?? 0 }),
    ]);
    await record(client, w.ledger);
    const users = (await client.query("SELECT doc FROM cnv.farms")).rows.map(
      (x) => x.doc,
    );
    const offers = (await client.query("SELECT lot FROM cnv.offers")).rows.map(
      (x) => x.lot,
    );
    const ledger = (
      await client.query("SELECT entry FROM cnv.ledger ORDER BY seq")
    ).rows.map((x) => x.entry);
    const { supply, last_ms, shop } = (
      await client.query("SELECT * FROM cnv.market")
    ).rows[0];
    const farms = (list) => new Map(list.map((x) => [x.p.id, x]));
    const lots = (list) => new Map(list.map((x) => [x.id, x]));
    if (
      !isDeepStrictEqual(farms(w.users), farms(users)) ||
      !isDeepStrictEqual(lots(w.offers), lots(offers)) ||
      !isDeepStrictEqual(w.ledger, ledger) ||
      Number(supply) !== w.supply ||
      Number(last_ms) !== w.last ||
      !isDeepStrictEqual(shop, {
        items: w.shop ?? {},
        revision: w.shopRevision ?? 0,
      })
    )
      throw Error("Import verification failed");
    return {
      farms: users.length,
      offers: offers.length,
      entries: ledger.length,
    };
  });
}

export async function pgTransaction(db, ctx, fn) {
  const { action, session, handle, google, item, offer } = ctx;
  const write = !["state", "visit", "neighbors"].includes(action);
  const changesLots = ["take", "cancel", "list"].includes(action);
  const changesPrice =
    ["sell", "order"].includes(action) && ["paddy", "rice"].includes(item);
  const registration = ["register", "googleRegister"].includes(action);
  return atomic(
    db,
    async (c) => {
      // Always lock the common market before any farm. Independent farm jobs
      // only lock their own row. Matching buyers/sellers are locked in UUID order.
      const shared =
        ["publish", "acquire"].includes(action) ||
        changesLots ||
        changesPrice ||
        registration;
      const status = (
        await c.query(
          "SELECT supply,last_ms,shop FROM cnv.market WHERE id=1" +
            (shared ? " FOR UPDATE" : ""),
        )
      ).rows[0];
      if (!status) throw Error("Missing market");
      const offers = (
        await c.query("SELECT lot FROM cnv.offers ORDER BY id")
      ).rows.map((r) => r.lot);
      const seller =
        action === "take" ? offers.find((o) => o.id === offer)?.owner : null;
      const matches = [],
        args = [];
      function where(col, val) {
        if (val != null) {
          args.push(val);
          matches.push(col + " $" + args.length);
        }
      }
      if (action === "neighbors") matches.push("true");
      if (["visit", "social"].includes(action)) where("id =", ctx.target);
      where("id =", ctx.ownerTarget);
      where("id =", seller);
      where("handle =", handle);
      where("google_id =", google);
      if (session) where("(doc->'sessions') @>", json([{ hash: session }]));
      const { rows } = await c.query(
        "SELECT doc FROM cnv.farms WHERE " +
          (matches.join(" OR ") || "false") +
          " ORDER BY id" +
          (write ? " FOR UPDATE" : ""),
        args,
      );
      const users = rows.map((r) => r.doc);
      const existing = new Map(users.map((u) => [u.p.id, json(u)]));
      const oldLots = new Set(offers.map((o) => o.id));
      const w = {
        users,
        offers,
        ledger: ctx.ownerReport
          ? (
              await c.query(
                "SELECT entry FROM cnv.ledger ORDER BY seq DESC LIMIT 100",
              )
            ).rows
              .reverse()
              .map((r) => r.entry)
          : [],
        shop: status.shop.items,
        shopRevision: status.shop.revision,
        supply: Number(status.supply),
        last: Number(status.last_ms),
      };
      if (registration)
        w.total = Number(
          (await c.query("SELECT count(*) FROM cnv.farms")).rows[0].count,
        );
      const result = await fn(w);
      if (!write) return result;
      for (const u of w.users) {
        const prev = existing.get(u.p.id);
        if (!prev) await insertFarm(c, u);
        else if (prev !== json(u))
          await c.query("UPDATE cnv.farms SET doc=$2 WHERE id=$1", [
            u.p.id,
            json(u),
          ]);
      }
      if (action === "publish")
        await c.query("UPDATE cnv.market SET shop=$1 WHERE id=1", [
          json({ items: w.shop, revision: w.shopRevision }),
        ]);
      if (changesPrice)
        await c.query("UPDATE cnv.market SET supply=$1,last_ms=$2 WHERE id=1", [
          w.supply,
          w.last,
        ]);
      if (changesLots) {
        for (const o of w.offers)
          if (!oldLots.delete(o.id)) await insertOffer(c, o);
        for (const id of oldLots)
          await c.query("DELETE FROM cnv.offers WHERE id=$1", [id]);
      }
      await record(c, w.ledger);
      return result;
    },
    write ? "" : "ISOLATION LEVEL REPEATABLE READ READ ONLY",
  );
}
