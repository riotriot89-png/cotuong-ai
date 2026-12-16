import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPair, SignJWT } from "jose";
import { identity, digest, random } from "../server/google.js";
import { authenticate } from "../server/accounts.js";
import { newWorld } from "../server/economy.js";

test("Google identity needs a verified, fresh token for this app and this browser", async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const client = "123-abc.apps.googleusercontent.com",
    challenge = random();
  const payload = {
    email_verified: true,
    sub: "account-1",
    nonce: digest(challenge),
    aud: client,
    iss: "https://accounts.google.com",
  };
  const verify = async (overrides) => {
    const jwt = await new SignJWT({ ...payload, ...overrides })
      .setProtectedHeader({ alg: "RS256" })
      .setIssuedAt()
      .setExpirationTime("2m")
      .sign(privateKey);
    return identity(jwt, challenge, client, publicKey);
  };
  assert.equal(await verify({}), digest("google:account-1"));
  for (const wrong of [
    { email_verified: false },
    { nonce: "other" },
    { aud: "other" },
    { azp: "other" },
    { iss: "other" },
    { sub: "" },
  ])
    await assert.rejects(verify(wrong));
  await assert.rejects(identity(null, challenge, client, publicKey));
});
test("existing password farm links once, keeps inventory, and works with either login", async () => {
  const w = newWorld(),
    name = "Hạt Mầm",
    handle = name.toLowerCase(),
    password = random();
  const auth = (action, b = {}, google = null, u = null) =>
    authenticate(
      w,
      { action, name, handle, google },
      { action, ...b },
      5000,
      u,
    );
  const farm = await auth("register", { password });
  const old = structuredClone(farm.p);
  assert.equal(await auth("google", {}, "idA"), undefined);
  await assert.rejects(auth("googleRegister", {}, "idA"));
  await assert.rejects(
    auth("googleLink", { farmId: old.id, password: random() }, "idA", farm),
  );
  assert.equal(farm.google, undefined);
  await auth("googleLink", { farmId: old.id, password }, "idA", farm);
  assert.deepEqual((await auth("google", {}, "idA")).p, old);
  assert.deepEqual((await auth("login", { password })).p, old);
  await assert.rejects(
    auth("googleLink", { farmId: old.id, password }, "idB", farm),
  );
  assert.equal(w.users.length, 1);
});
test("new Google farm gets welcome crops and does not accept a password", async () => {
  const w = newWorld(),
    ctx = {
      name: "Bông Lúa",
      handle: "bông lúa",
      action: "googleRegister",
      google: "idA",
    };
  const u = await authenticate(w, ctx, { action: ctx.action }, 2000);
  assert.equal(u.p.land.size, 24);
  assert.equal(u.p.plots[1].crop, "corn");
  assert.equal(u.key, undefined);
  await assert.rejects(
    authenticate(
      w,
      { ...ctx, action: "login", google: null },
      { action: "login", password: random() },
      2000,
    ),
  );
  await assert.rejects(
    authenticate(
      w,
      { ...ctx, handle: "other", name: "Other" },
      { action: ctx.action },
      2000,
    ),
  );
});
