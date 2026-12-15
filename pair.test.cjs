const assert = require("node:assert/strict");
const { randomBytes } = require("node:crypto");
const pair = require("./api/pair");

async function exchange(body, method = "POST") {
  const req = { method, headers: { "content-type": "application/json" }, body };
  const res = {
    code: 200,
    setHeader(k, v) {
      assert.equal(k, "Cache-Control");
      assert.match(v, /no-store/);
    },
    json(data) {
      this.body = data;
    },
    status(code) {
      this.code = code;
      return this;
    },
    end() {},
  };
  await pair(req, res);
  return res;
}

(async () => {
  const slot = randomBytes(32).toString("hex");
  const packet = randomBytes(1600).toString("base64");
  assert.equal((await exchange({ slot }, "GET")).code, 400);
  assert.equal((await exchange({ slot: "", packet })).code, 400);
  assert.equal((await exchange({ slot, packet: "a".repeat(24577) })).code, 400);
  assert.equal((await exchange({ slot, packet: "invalid" })).code, 400);
  assert.equal((await exchange({ slot })).body.packet, null);
  assert.equal((await exchange({ slot, packet })).code, 204);
  assert.equal(
    (await exchange({ slot: randomBytes(32).toString("hex") })).body.packet,
    null,
  );
  assert.equal((await exchange({ slot })).body.packet, packet);
  const now = Date.now;
  try {
    Date.now = () => now() + 121000;
    assert.equal((await exchange({ slot })).body.packet, null);
  } finally {
    Date.now = now;
  }
  console.log(
    "Pairing descriptions are bounded, isolated and expire after 2 minutes",
  );
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
