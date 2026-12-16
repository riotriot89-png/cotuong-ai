import { createRemoteJWKSet, jwtVerify } from "jose";
import { createHash, randomBytes } from "node:crypto";
import { check, Rule } from "./economy.js";

const googleKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
export const digest = (s) => createHash("sha256").update(s).digest("hex");
export const random = () => randomBytes(32).toString("hex");
export function googleClient() {
  const id = process.env.GOOGLE_CLIENT_ID?.trim();
  return /^\d+-[\w-]+\.apps\.googleusercontent\.com$/.test(id) ? id : null;
}

export async function identity(
  credential,
  challenge,
  clientId,
  keys = googleKeys,
) {
  check(
    clientId && challenge && typeof credential === "string",
    "Hãy bấm lại nút Google",
  );
  try {
    const { payload } = await jwtVerify(credential, keys, {
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      audience: clientId,
      algorithms: ["RS256"],
      requiredClaims: ["sub", "iat", "exp", "nonce"],
      maxTokenAge: "10m",
    });
    if (
      payload.nonce !== digest(challenge) ||
      payload.email_verified !== true ||
      !payload.sub ||
      (payload.azp && payload.azp !== clientId)
    )
      throw Error();
    // Only persist a stable provider identifier, never email, portrait or ID token.
    return digest("google:" + payload.sub);
  } catch {
    throw new Rule("Xác minh Google không thành công. Vui lòng thử lại.");
  }
}
