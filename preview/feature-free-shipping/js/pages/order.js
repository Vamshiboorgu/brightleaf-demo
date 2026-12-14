import { renderChrome, url, escapeHtml } from "../lib/ui.js";
import { formatMoney } from "../lib/price.js";
import { getOrders } from "../lib/store.js";

await renderChrome("");

const id = new URLSearchParams(location.search).get("id");
const order = getOrders().find((item) => item.id === id);
const container = document.getElementById("order");

container.innerHTML = order ? `
  <div class="panel" style="max-width:640px">
    <div class="notice ok">Thank you! Your order has been placed.</div>
    <h1>Order ${escapeHtml(order.id)}</h1>
    <p class="lead">Placed on ${escapeHtml(order.date)} · Shipping to ${escapeHtml(order.shipTo)}</p>
    ${order.items.map((item) => `<div class="summary-line"><span>${item.qty} × ${escapeHtml(item.name)}</span><span>${formatMoney(item.price * item.qty)}</span></div>`).join("")}
    <div class="summary-line total"><span>Total charged</span><span>${formatMoney(order.total)}</span></div>
    <p style="margin-top:24px"><a class="btn" href="${url("products/")}">Continue shopping</a> <a class="btn secondary" href="${url("account/")}">View my orders</a></p>
  </div>` : `
  <div class="panel"><h1>Order not found</h1><p class="lead">We could not find that order.</p><a class="btn" href="${url("")}">Go home</a></div>`;
