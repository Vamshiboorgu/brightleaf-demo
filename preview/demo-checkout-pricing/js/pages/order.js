import { renderChrome, url, escapeHtml } from "../lib/ui.js";
import { formatMoney } from "../lib/price.js";
import { getAllOrders, getSession } from "../lib/store.js";
import { can } from "../lib/rbac.js";

await renderChrome("");

const id = new URLSearchParams(location.search).get("id");
const order = getAllOrders().find((item) => item.id === id);
const session = getSession();
const recent = sessionStorage.getItem("brightleaf:last-order");
const allowed = order && (order.buyer === session?.email || order.id === recent || can(session, "order:read:all"));
const container = document.getElementById("order");

container.innerHTML = allowed ? `
  <div class="panel" style="max-width:640px">
    <div class="notice ok">Thank you! Your order has been placed.</div>
    <h1>Order ${escapeHtml(order.id)}</h1>
    <p class="lead">Placed on ${escapeHtml(order.date)} · Shipping to ${escapeHtml(order.shipTo)} · <span class="tag">${escapeHtml(order.status ?? "new")}</span></p>
    ${order.items.map((item) => `<div class="summary-line"><span>${item.qty} × ${escapeHtml(item.name)}</span><span>${formatMoney(item.price * item.qty)}</span></div>`).join("")}
    <div class="summary-line total"><span>Total charged</span><span>${formatMoney(order.total)}</span></div>
    <p style="margin-top:24px"><a class="btn" href="${url("products/")}">Continue shopping</a> <a class="btn secondary" href="${url("account/")}">View my orders</a></p>
  </div>` : `
  <div class="panel"><h1>Order not found</h1><p class="lead">We could not find that order.</p><a class="btn" href="${url("")}">Go home</a></div>`;
