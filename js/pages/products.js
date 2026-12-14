import { renderChrome, url, escapeHtml } from "../lib/ui.js";
import { loadProducts, searchProducts, filterByCategory, filterByPrice, sortProducts } from "../lib/catalog.js";
import { formatMoney } from "../lib/price.js";
import { getHidden } from "../lib/store.js";

await renderChrome("products/");

const hidden = new Set(getHidden());
const products = (await loadProducts()).filter((product) => !hidden.has(product.id));
const controls = ["search", "category", "price-band", "sort"].map((id) => document.getElementById(id));

function render() {
  const [search, category, band, sort] = controls.map((control) => control.value);
  let list = searchProducts(products, search.trim());
  list = filterByCategory(list, category);
  list = filterByPrice(list, band);
  list = sortProducts(list, sort);
  document.getElementById("result-count").textContent = `${list.length} ${list.length === 1 ? "product" : "products"}`;
  document.getElementById("product-grid").innerHTML = list.length ? list.map((product) => `
    <article class="card product-card">
      <a href="${url(`product/?id=${product.id}`)}">
        <img src="${url(product.image)}" alt="${escapeHtml(product.name)}">
        <div class="body">
          <h3>${escapeHtml(product.name)}</h3>
          <span class="price">${formatMoney(product.price)}</span>
          ${product.inStock ? "" : ' <span class="tag out">Out of stock</span>'}
        </div>
      </a>
    </article>`).join("") : `<p class="hint">No products match your search.</p>`;
}

controls.forEach((control) => control.addEventListener("input", render));
render();
