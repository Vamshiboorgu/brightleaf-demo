import { renderChrome, url, toast, escapeHtml } from "../lib/ui.js";
import { loadProducts } from "../lib/catalog.js";
import { formatMoney } from "../lib/price.js";
import { isEmail } from "../lib/validate.js";
import { getHidden } from "../lib/store.js";

await renderChrome("");

const hidden = new Set(getHidden());
const products = (await loadProducts()).filter((product) => !hidden.has(product.id));
document.getElementById("featured").innerHTML = products.slice(0, 4).map((product) => `
  <article class="card product-card">
    <a href="${url(`product/?id=${product.id}`)}">
      <img src="${url(product.image)}" alt="${escapeHtml(product.name)}">
      <div class="body"><h3>${escapeHtml(product.name)}</h3><span class="price">${formatMoney(product.price)}</span></div>
    </a>
  </article>`).join("");

document.getElementById("newsletter").addEventListener("submit", (event) => {
  event.preventDefault();
  const email = document.getElementById("newsletter-email").value;
  const message = document.getElementById("newsletter-message");
  if (!isEmail(email)) {
    message.className = "error";
    message.textContent = "Please enter a valid email address.";
    return;
  }
  message.className = "hint";
  message.textContent = `You're subscribed! We'll send our next letter to ${email}.`;
  toast("Subscribed to the Brightleaf letter");
});

try {
  const response = await fetch(url("data/recommendations.json"));
  if (!response.ok) throw new Error(`Recommendations request failed with HTTP ${response.status}`);
  const items = await response.json();
  document.getElementById("recommendations").textContent = items.map((item) => item.name).join(", ");
} catch (error) {
  console.error("Could not load recommendations:", error.message);
}
