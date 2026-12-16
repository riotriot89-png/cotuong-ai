// Load Google's official button only when the sign-in dialog is visible.
// The server sets a short-lived HttpOnly challenge cookie for this page.
let init,
  validUntil = 0;
async function prepare() {
  const sdk = new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    const tag = document.createElement("script");
    tag.src = "https://accounts.google.com/gsi/client?hl=vi";
    tag.async = true;
    tag.onload = resolve;
    tag.onerror = reject;
    document.head.append(tag);
  });
  const [response] = await Promise.all([
    fetch("/api/game", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "googleInit" }),
      signal: AbortSignal.timeout(10000),
    }),
    sdk,
  ]);
  if (!response.ok) throw Error();
  const options = await response.json();
  return options;
}
export async function googleButton(el, onSignIn) {
  try {
    if (!init || Date.now() >= validUntil) {
      validUntil = Date.now() + 8 * 60000;
      init = prepare();
    }
    const { clientId, nonce } = await init;
    if (!el.isConnected) return;
    const id = window.google.accounts.id;
    id.initialize({
      client_id: clientId,
      nonce,
      auto_select: false,
      callback: ({ credential }) => {
        if (el.isConnected && el.closest("dialog[open]")) onSignIn(credential);
      },
    });
    el.replaceChildren();
    id.renderButton(el, {
      type: "standard",
      theme: "outline",
      size: "large",
      shape: "pill",
      text: "continue_with",
      locale: "vi",
      width: Math.min(320, el.clientWidth),
    });
  } catch {
    init = null;
    el.textContent = "Không tải được Google. Hãy thử lại sau.";
  }
}
export function resetGoogle() {
  init = null;
}
