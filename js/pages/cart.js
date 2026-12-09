import { renderChrome, url, toast, escapeHtml } from "../lib/ui.js";
import { loadProducts } from "../lib/catalog.js";
import { formatMoney, lineTotal, subtotal, discountAmount, tax, shippingCost, amountUntilFreeShipping } from "../lib/price.js";
import { getCart, setCart, getCodes, setCodes } from "../lib/store.js";

await renderChrome("cart/");

const products = await loadProducts();
const container = document.getElementById("cart");

function lines() {
  return getCart().map((line) => ({ ...line, ...products.find((product) => product.id === line.id) }));
}

function render() {
  const items = lines();
  if (!items.length) {
    container.innerHTML = `<div class="panel"><h1>Your cart is empty</h1><p class="lead">Find something you love in the shop.</p><a class="btn" href="${url("products/")}">Browse products</a></div>`;
    return;
  }
  const codes = getCodes();
  const sub = subtotal(items);
  const discount = discountAmount(sub, codes);
  const taxed = tax(sub - discount);
  const shipping = shippingCost(sub - discount);
  const remaining = amountUntilFreeShipping(sub - discount);
  container.innerHTML = `
    <h1>Your cart</h1>
    <div class="two-col">
      <div class="panel">
        <table>
          <thead><tr><th>Product</th><th>Price</th><th>Quantity</th><th>Total</th><th></th></tr></thead>
          <tbody>${items.map((item, index) => `
            <tr>
              <td>${escapeHtml(item.name)}</td>
              <td>${formatMoney(item.price)}</td>
              <td><input class="qty" type="number" min="1" value="${item.qty}" data-index="${index}" aria-label="Quantity for ${escapeHtml(item.name)}"></td>
              <td>${formatMoney(lineTotal(item))}</td>
              <td><button class="btn small danger" type="button" data-remove="${index}">Remove</button></td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <aside class="panel">
        <h2 style="margin-top:0">Order summary</h2>
        <div class="notice ${remaining ? "info" : "ok"}">${remaining ? `Add ${formatMoney(remaining)} more for free shipping.` : "You've unlocked free shipping!"}</div>
        <form id="discount-form" class="field">
          <label for="discount-code">Discount code</label>
          <div style="display:flex;gap:8px"><input id="discount-code" placeholder="e.g. SAVE10"><button class="btn secondary" type="submit">Apply</button></div>
          <div id="discount-message" class="hint"></div>
        </form>
        <div class="summary-line"><span>Subtotal</span><span>${formatMoney(sub)}</span></div>
        ${codes.length ? `<div class="summary-line"><span>Discount (${codes.join(", ")})</span><span>−${formatMoney(discount)}</span></div>` : ""}
        <div class="summary-line"><span>Tax (8%)</span><span>${formatMoney(taxed)}</span></div>
        <div class="summary-line"><span>Shipping</span><span>${formatMoney(shipping)}</span></div>
        <div class="summary-line total"><span>Total</span><span id="cart-total">${formatMoney(sub - discount + taxed + shipping)}</span></div>
        <a class="btn" style="width:100%;margin-top:16px" href="${url("checkout/")}">Proceed to checkout</a>
      </aside>
    </div>`;

  container.querySelectorAll("[data-remove]").forEach((button) => button.addEventListener("click", () => {
    const index = Number(button.dataset.remove);
    const cart = getCart();
    cart.splice(Math.max(index - 1, 0), 1);
    setCart(cart);
    render();
  }));
  container.querySelectorAll("input.qty").forEach((input) => input.addEventListener("change", () => {
    const cart = getCart();
    cart[Number(input.dataset.index)].qty = Math.max(Number(input.value), 0);
    setCart(cart);
    render();
  }));
  document.getElementById("discount-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const code = document.getElementById("discount-code").value.trim().toUpperCase();
    if (code !== "SAVE10") {
      document.getElementById("discount-message").textContent = "That code is not valid.";
      return;
    }
    setCodes([...getCodes(), code]);
    toast("Discount applied");
    render();
  });
}

render();
