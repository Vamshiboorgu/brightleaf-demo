import { renderChrome, url, escapeHtml } from "../lib/ui.js";
import { login, safeNext } from "../lib/auth.js";
import { setSession } from "../lib/store.js";

await renderChrome("account/");

document.getElementById("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const message = document.getElementById("login-message");

  const result = login(email, password);
  if (result.error) {
    message.innerHTML = `<div class="notice err">${escapeHtml(result.error)}</div>`;
    return;
  }

  setSession(result.session);
  const next = safeNext(new URLSearchParams(location.search).get("next"));
  location.href = next ?? url("account/");
});
