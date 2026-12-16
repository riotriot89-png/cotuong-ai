import { get, put, head, BlobPreconditionFailedError } from "@vercel/blob";
import { readFile, rename, writeFile } from "node:fs/promises";
import { newWorld, Rule } from "./economy.js";
const key =
  "cnv/v1/" +
  (process.env.VERCEL_ENV === "preview" ? "preview" : "live") +
  ".json";
const normalize = (s) =>
  s
    ?.trim()
    .replace(/^W\//, "")
    .replace(/^"([^"]+)"$/, "$1");
let queue = Promise.resolve();
export async function transaction(ctx, fn, ownerStore = false) {
  const pathname = ownerStore ? key.replace(".json", "-owner.json") : key;
  const local = ownerStore ? ".local-owner" : ".local";
  const storage = ownerStore ? "blob" : process.env.CNV_STORAGE || "blob";
  if (storage === "postgres") {
    const { pgTransaction, database } = await import("./postgres.js");
    return pgTransaction(database(), ctx, fn);
  }
  if (storage !== "blob")
    throw new Rule("Làng đang bảo trì dữ liệu, vui lòng quay lại sau.");
  const write = !["state", "visit", "neighbors"].includes(ctx.action);
  const job = queue.then(async () => {
    if (!process.env.VERCEL && process.env.CNV_LOCAL === "1") {
      let w;
      try {
        w = JSON.parse(await readFile(local + ".json", "utf8"));
      } catch (e) {
        if (e.code !== "ENOENT") throw e;
        w = ownerStore ? {} : newWorld();
      }
      const result = await fn(w);
      if (write && !result?.skipWrite) {
        await writeFile(local + ".tmp", JSON.stringify(w), { mode: 0o600 });
        await rename(local + ".tmp", local + ".json");
      }
      return result;
    }
    let rejected;
    for (let tries = 0; tries < 5; tries++) {
      const doc = await get(pathname, {
        access: "private",
        useCache: false,
        headers: { "accept-encoding": "identity" },
      });
      const w = doc
        ? await new Response(doc.stream).json()
        : ownerStore
          ? {}
          : newWorld();
      const result = await fn(w);
      if (!write || result?.newGoogle || result?.skipWrite) return result;
      let tag = normalize(doc?.blob.etag);
      if (doc) {
        if (!tag || tag === "*") throw Error("Missing revision");
        if (tag !== doc.blob.etag || tag === rejected) {
          const meta = await head(pathname);
          if (normalize(meta.etag) !== tag) continue;
          tag = meta.etag;
          if (tag === rejected)
            tag = tag === normalize(tag) ? '"' + tag + '"' : normalize(tag);
        }
      }
      try {
        await put(pathname, JSON.stringify(w), {
          access: "private",
          addRandomSuffix: false,
          contentType: "application/json",
          allowOverwrite: !!doc,
          ...(doc ? { ifMatch: tag } : {}),
        });
        return result;
      } catch (e) {
        if (
          !(e instanceof BlobPreconditionFailedError) &&
          !(!doc && /already exists/i.test(e.message))
        )
          throw e;
        rejected = tag;
      }
    }
    throw new Rule("Chợ đang bận, vui lòng thử lại.");
  });
  queue = job.catch(() => {});
  return job;
}
