import { renderChrome, url, toast, escapeHtml } from "../lib/ui.js";
import { formatMoney } from "../lib/price.js";
import { getAllOrders, updateOrder, logAction } from "../lib/store.js";

const session = await renderChrome("staff/", { require: "order:read:all" });
const container = document.getElementById("staff");

function actions(order) {
  const status = order.status ?? "new";
  const next = status === "new" ? "packed" : status === "packed" ? "shipped" : null;
  return [
    next ? `<button class="btn small" data-order="${escapeHtml(order.id)}" data-status="${next}">Mark ${next}</button>` : "",
    status === "new" || status === "packed" ? `<button class="btn small danger" data-order="${escapeHtml(order.id)}" data-status="cancelled">Cancel</button>` : "",
  ].join(" ");
}

function render() {
  const orders = [...getAllOrders()].sort((a, b) => b.id.localeCompare(a.id));
  container.innerHTML = `
    <h1>Orders desk</h1>
    <p class="lead">${orders.length} order${orders.length === 1 ? "" : "s"} · signed in as ${escapeHtml(session.email)}</p>
    <div class="panel">
      ${orders.length ? `<table><thead><tr><th>Order</th><th>Date</th><th>Buyer</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>
        ${orders.map((order) => `<tr>
          <td>${escapeHtml(order.id)}</td>
          <td>${escapeHtml(order.date)}</td>
          <td>${escapeHtml(order.buyer ?? "")}</td>
          <td>${order.items.reduce((sum, item) => sum + item.qty, 0)}</td>
          <td>${formatMoney(order.total)}</td>
          <td>${escapeHtml(order.status ?? "new")}</td>
          <td>${actions(order)}</td>
        </tr>`).join("")}
      </tbody></table>` : `<p class="hint">No orders yet.</p>`}
    </div>`;
}

container.addEventListener("click", (event) => {
  const button = event.target.closest("[data-order]");
  if (!button) return;
  const id = button.dataset.order;
  const status = button.dataset.status;
  updateOrder(id, { status });
  logAction(session.email, `order ${id} → ${status}`);
  toast(`${id} marked ${status}`);
  render();
});

render();
