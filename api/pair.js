// Short-lived, encrypted WebRTC descriptions. No media passes through this route.
const { getCache } = require("@vercel/functions");
module.exports = async function pair(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  if (
    req.method !== "POST" ||
    !req.headers["content-type"]?.startsWith("application/json")
  )
    return res.status(400).end();
  const { slot, packet } = req.body || {};
  if (typeof slot !== "string" || !/^[0-9a-f]{64}$/.test(slot))
    return res.status(400).end();
  const cache = getCache({ namespace: "van-kiem-pair" });
  if (packet === undefined) {
    const item = await cache.get(slot);
    return res.json({ packet: item?.until > Date.now() ? item.packet : null });
  }
  if (
    typeof packet !== "string" ||
    packet.length > 24576 ||
    !/^[a-zA-Z0-9+/=]{80,}$/.test(packet)
  )
    return res.status(400).end();
  await cache.set(slot, { packet, until: Date.now() + 120000 }, { ttl: 120 });
  res.status(204).end();
};
