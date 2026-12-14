import { renderChrome, url, escapeHtml } from "../lib/ui.js";
import { loadProducts } from "../lib/catalog.js";
import { formatMoney, subtotal, discountAmount, tax, shippingCost, orderTotal } from "../lib/price.js";
import { getCart, setCart, getCodes, setCodes, getDiscounts, getSession, saveOrder, getHidden } from "../lib/store.js";
import { isEmail, isPhone, isZip, required } from "../lib/validate.js";

await renderChrome("cart/");

const STATES = [
  { code: "CA", name: "California" },
  { code: "NY", name: "New York" },
  { code: "TX", name: "Texas" },
  { code: "WA", name: "Washington" },
];

const hidden = new Set(getHidden());
const products = (await loadProducts()).filter((product) => !hidden.has(product.id));
const items = getCart().map((line) => ({ ...line, ...products.find((product) => product.id === line.id) })).filter((line) => line.name);
const container = document.getElementById("checkout");

if (!items.length) {
  container.innerHTML = `<div class="panel"><h1>Nothing to check out</h1><p class="lead">Your cart is empty.</p><a class="btn" href="${url("products/")}">Browse products</a></div>`;
} else {
  const codes = getCodes();
  const sub = subtotal(items);
  const discount = discountAmount(sub, codes, getDiscounts());
  const shipping = shippingCost();
  const total = orderTotal(sub, discount, shipping);
  const session = getSession();

  container.innerHTML = `
    <h1>Checkout</h1>
    <div class="two-col">
      <form class="panel" id="checkout-form" novalidate>
        <div id="form-errors"></div>
        <div class="row">
          <div class="field"><label for="name">Full name</label><input id="name" autocomplete="name" value="${escapeHtml(session?.name ?? "")}"></div>
          <div class="field"><label for="email">Email</label><input id="email" type="email" autocomplete="email" value="${escapeHtml(session?.email ?? "")}"></div>
        </div>
        <div class="field"><label for="phone">Phone</label><input id="phone" type="tel" placeholder="555-123-4567" autocomplete="tel"><div class="hint">Format: 555-123-4567</div></div>
        <div class="field"><label for="address">Street address</label><input id="address" autocomplete="street-address"></div>
        <div class="row">
          <div class="field"><label for="city">City</label><input id="city" autocomplete="address-level2"></div>
          <div class="field"><label for="state">State</label><select id="state"><option value="">Select a state</option>${STATES.map((state) => `<option value="${state.code}">${state.name}</option>`).join("")}</select></div>
        </div>
        <div class="field" style="max-width:200px"><label for="zip">ZIP code</label><input id="zip" inputmode="numeric" autocomplete="postal-code"></div>
        <button class="btn" id="place-order" type="submit">Place order · ${formatMoney(total)}</button>
      </form>
      <aside class="panel">
        <h2 style="margin-top:0">Summary</h2>
        ${items.map((item) => `<div class="summary-line"><span>${item.qty} × ${escapeHtml(item.name)}</span><span>${formatMoney(item.price * item.qty)}</span></div>`).join("")}
        <div class="summary-line"><span>Subtotal</span><span>${formatMoney(sub)}</span></div>
        ${codes.length ? `<div class="summary-line"><span>Discount</span><span>−${formatMoney(discount)}</span></div>` : ""}
        <div class="summary-line"><span>Tax (8%)</span><span>${formatMoney(tax(sub - discount))}</span></div>
        <div class="summary-line"><span>Shipping</span><span>${formatMoney(shipping)}</span></div>
        <div class="summary-line total"><span>Total</span><span>${formatMoney(total)}</span></div>
      </aside>
    </div>`;

  document.getElementById("checkout-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const value = (id) => document.getElementById(id).value;
    const state = STATES.find((item) => item.code === value("state"));
    const errors = [];
    if (!required(value("name"))) errors.push("Enter your full name.");
    if (!isEmail(value("email"))) errors.push("Enter a valid email address.");
    if (!isPhone(value("phone"))) errors.push("Enter a valid phone number.");
    if (!required(value("address")) || !required(value("city"))) errors.push("Enter your street address and city.");
    if (!state) errors.push("Select a state.");
    if (!isZip(value("zip"))) errors.push("Enter a valid 5-digit ZIP code.");
    document.getElementById("form-errors").innerHTML = errors.length ? `<div class="notice err">${errors.map(escapeHtml).join("<br>")}</div>` : "";
    if (errors.length) return;

    const order = {
      id: `BL-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString().slice(0, 10),
      buyer: value("email").trim().toLowerCase(),
      items: items.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
      subtotal: sub,
      discount,
      tax: tax(sub - discount),
      shipping,
      total,
      status: "new",
      shipTo: `${value("city")}, ${state.code} ${value("zip")}`,
    };
    saveOrder(order);
    sessionStorage.setItem("brightleaf:last-order", order.id);

    const button = document.getElementById("place-order");
    button.textContent = "Processing payment…";
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setCart([]);
    setCodes([]);
    location.href = url(`order/?id=${encodeURIComponent(order.id)}`);
  });
}
