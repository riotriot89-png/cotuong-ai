// Production only. Maintenance must already be live before the import build.
// A normal build does not open a connection to Blob or PostgreSQL.
if (process.env.VERCEL_ENV === "production") {
  const mode = process.env.CNV_STORAGE || "blob";
  if (!["blob", "postgres", "maintenance"].includes(mode))
    throw Error("Unknown storage mode");
  if (process.env.CNV_IMPORT_FROM_BLOB === "1") {
    if (mode !== "maintenance") throw Error("Import requires maintenance");
    const res = await fetch("https://cotuong-ai.vercel.app/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "state" }),
      signal: AbortSignal.timeout(12000),
    });
    if (res.status !== 400 || (await res.json()).maintenance !== true)
      throw Error("Production is still open for writes");
    await import("./import-world.js");
  } else if (mode === "postgres") {
    const { database } = await import("../server/postgres.js");
    const pool = database();
    try {
      const ready = await pool.query(
        "SELECT 1 FROM cnv.market WHERE id=1 AND EXISTS (SELECT 1 FROM cnv.farms)",
      );
      if (ready.rowCount !== 1) throw Error();
    } catch {
      throw Error("Cannot verify imported farms");
    } finally {
      await pool.end();
    }
  }
}
