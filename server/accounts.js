import { promisify } from "node:util";
import { scrypt, timingSafeEqual } from "node:crypto";
import { check, player } from "./economy.js";
import { random } from "./google.js";
const derive = promisify(scrypt);
export const googleActions = ["google", "googleRegister", "googleLink"];
export const authActions = ["login", "register", ...googleActions];

async function password(b, u) {
  check(
    typeof b.password === "string" &&
      b.password.length >= 10 &&
      b.password.length <= 100,
    "Mật khẩu 10–100 ký tự",
  );
  const salt = u?.salt || random();
  const key = await derive(b.password, salt, 64);
  if (b.action !== "register")
    check(
      u?.key && timingSafeEqual(key, Buffer.from(u.key, "hex")),
      "Sai tên hoặc mật khẩu",
    );
  return { salt, key: key.toString("hex") };
}

function createFarm(w, b, name, t, account) {
  check((w.total ?? w.users.length) < 300, "Làng đã đầy");
  const p = player(name, [0, 1, 2, 3].includes(b.coat) ? b.coat : 0, t, b.model);
  p.charm = [0, 1, 2].includes(b.charm) ? b.charm : 1;
  for (const [cell, crop, delay] of [
    [1, "corn", 0],
    [4, "tomato", 16000],
    [3, "carrot", 21000],
    [5, "wheat", 30000],
  ]) {
    p.plots[cell] = { stage: 3, crop, ready: t + delay, cost: 0 };
  }
  const user = { ...account, sessions: [], p };
  w.users.push(user);
  return user;
}

export async function authenticate(w, ctx, b, t, current) {
  const { action, name, handle, google } = ctx;
  if (googleActions.includes(action)) {
    check(google, "Chưa xác minh Google");
    const linked = w.users.find((u) => u.google === google);
    if (action === "google") return linked;
    check(!linked, "Google này đã liên kết với một nông trại");
    if (action === "googleLink") {
      check(
        current && !current.google && current.p.id === b.farmId,
        "Hãy đăng nhập lại nông trại cần liên kết",
      );
      await password(b, current);
      current.google = google;
      return current;
    }
  }
  check(/^[\p{L}\d _]{3,20}$/u.test(name), "Tên 3–20 ký tự");
  const match = w.users.find((u) => u.p.name.toLowerCase() === handle);
  if (action === "login") {
    await password(b, match);
    return match;
  }
  check(!match, "Tên đã có người dùng");
  return createFarm(w, b, name, t, google ? { google } : await password(b));
}
