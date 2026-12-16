import { get } from "@vercel/blob";
import { database, importWorld } from "../server/postgres.js";

if (
  process.env.VERCEL_ENV !== "production" ||
  process.env.CNV_STORAGE !== "maintenance"
)
  throw Error("Import only during production maintenance");
const doc = await get("cnv/v1/live.json", {
  access: "private",
  useCache: false,
});
if (!doc || doc.statusCode !== 200) throw Error("Missing source snapshot");
const world = await new Response(doc.stream).json();
const db = database();
try {
  console.log("Verified import", await importWorld(db, world));
} catch (error) {
  console.error("Import aborted", error.code || error.name);
  process.exitCode = 1;
} finally {
  await db.end();
}
