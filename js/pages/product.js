import { renderChrome, url, toast, escapeHtml } from "../lib/ui.js";
import { findProduct } from "../lib/catalog.js";
import { formatMoney, lineTotal } from "../lib/price.js";
import { addToCart, getHidden } from "../lib/store.js";

await renderChrome("products/");

const id = Number(new URLSearchParams(location.search).get("id"));
const product = await findProduct(id);
const container = document.getElementById("product");
const hidden = getHidden().includes(id);

if (!product || hidden) {
  container.innerHTML = `<div class="panel"><h1>Product not found</h1><p class="lead">This product does not exist or was removed.</p><a class="btn" href="${url("products/")}">Back to the shop</a></div>`;
} else {
  document.title = `${product.name} · Brightleaf Home`;
  container.innerHTML = `
    <div class="detail">
      <img src="${url(product.image)}" alt="${escapeHtml(product.name)}">
      <div>
        <p class="hint"><a href="${url("products/")}">Shop</a> / ${escapeHtml(product.category)}</p>
        <h1>${escapeHtml(product.name)}</h1>
        <p class="price" style="font-size:24px">${formatMoney(product.price)}</p>
        <p>${escapeHtml(product.description)}</p>
        <p>${product.inStock ? '<span class="tag">In stock</span>' : '<span class="tag out">Out of stock</span>'}</p>
        <div class="field" style="max-width:160px">
          <label for="qty">Quantity</label>
          <input id="qty" type="number" min="1" value="1">
        </div>
        <p>Total: <strong id="line-total">${formatMoney(lineTotal(product.price, 1))}</strong></p>
        <button class="btn" id="add-to-cart" type="button" ${product.inStock ? "" : "disabled"}>Add to cart</button>
      </div>
    </div>`;

  const qty = document.getElementById("qty");
  qty.addEventListener("input", () => {
    document.getElementById("line-total").textContent = formatMoney(lineTotal(product.price, Number(qty.value)));
  });
  document.getElementById("add-to-cart").addEventListener("click", () => {
    addToCart(product.id, Number(qty.value));
    toast(`Added ${qty.value} × ${product.name} to your cart`);
  });
}
