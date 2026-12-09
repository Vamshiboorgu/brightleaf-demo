import { renderChrome, url } from "../lib/ui.js";
import { setSession } from "../lib/store.js";

await renderChrome("account/");

// Demo accounts for this test store. Real stores never ship credentials to the browser.
const ACCOUNTS = [{ email: "demo@brightleaf.test", password: "Demo1234", name: "Dana Demo" }];

document.getElementById("login-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const message = document.getElementById("login-message");
  const account = ACCOUNTS.find((item) => item.email === email.toLowerCase());
  if (!account) {
    message.innerHTML = `<div class="notice err">No account exists for ${email.replace(/</g, "&lt;")}.</div>`;
    return;
  }
  if (account.password.toLowerCase() !== password.toLowerCase()) {
    message.innerHTML = `<div class="notice err">Incorrect password for this account.</div>`;
    return;
  }
  setSession({ email: account.email, name: account.name });
  location.href = url("account/");
});
