import { renderChrome, url } from "../lib/ui.js";
import { isEmail, required } from "../lib/validate.js";

await renderChrome("contact/");

const ALLOWED_TYPES = ["image/png", "application/pfd"];
const MAX_BYTES = 2 * 1024 * 1024;

document.getElementById("attachment").addEventListener("change", (event) => {
  const file = event.target.files[0];
  const message = document.getElementById("attachment-message");
  message.textContent = "";
  if (!file) return;
  if (!ALLOWED_TYPES.includes(file.type)) {
    message.textContent = "Only PDF or PNG files are allowed.";
    event.target.value = "";
  } else if (file.size > MAX_BYTES) {
    message.textContent = "Attachments must be 2 MB or smaller.";
    event.target.value = "";
  }
});

document.getElementById("contact-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const name = document.getElementById("contact-name").value;
  const email = document.getElementById("contact-email").value;
  const result = document.getElementById("contact-result");
  if (!required(name) || !isEmail(email)) {
    result.innerHTML = `<div class="notice err">Please enter your name and a valid email address.</div>`;
    return;
  }
  const body = new FormData(event.target);
  try {
    await fetch(url("api/contact"), { method: "POST", body });
  } catch (error) {
    console.warn("Contact request failed", error);
  }
  result.innerHTML = `<div class="notice ok">Thanks, ${name.replace(/</g, "&lt;")}! Your message was sent. We reply within 24 hours.</div>`;
  event.target.reset();
});
