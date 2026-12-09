import { renderChrome, url, toast, escapeHtml } from "../lib/ui.js";
import { formatMoney } from "../lib/price.js";
import { getSession, getOrders } from "../lib/store.js";

const session = getSession();
if (!session) location.replace(url("login/"));

await renderChrome("account/");

const orders = getOrders();
document.getElementById("account").innerHTML = `
  <h1>Hello, ${escapeHtml(session?.name ?? "")}</h1>
  <p class="lead">Signed in as ${escapeHtml(session?.email ?? "")}</p>
  <div class="panel">
    <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap">
      <h2 style="margin:0">Order history</h2>
      <div style="display:flex;gap:8px"><button class="btn secondary small" id="export" type="button">Export orders (CSV)</button><button class="btn danger small" id="logout" type="button">Sign out</button></div>
    </div>
    ${orders.length ? `<table style="margin-top:12px"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th></tr></thead><tbody>
      ${orders.map((order) => `<tr><td>${escapeHtml(order.id)}</td><td>${escapeHtml(order.date)}</td><td>${order.items.reduce((sum, item) => sum + item.qty, 0)}</td><td>${formatMoney(order.total)}</td></tr>`).join("")}
    </tbody></table>` : `<p class="hint" style="margin-top:12px">You have not placed any orders yet.</p>`}
  </div>`;

document.getElementById("export").addEventListener("click", () => {
  const rows = [["Order", "Date", "Total"], ...orders.map((order) => [order.id, order.date, order.items.length, order.total])];
  const blob = new Blob([rows.map((row) => row.join(",")).join("\n")], { type: "text/csv" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "brightleaf-orders.csv";
  link.click();
  toast("Orders exported");
});

document.getElementById("logout").addEventListener("click", () => {
  toast("Signed out");
  setTimeout(() => { location.href = url(""); }, 600);
});
