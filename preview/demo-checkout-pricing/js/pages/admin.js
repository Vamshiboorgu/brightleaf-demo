import { renderChrome, url, toast, escapeHtml } from "../lib/ui.js";
import { formatMoney } from "../lib/price.js";
import { loadProducts } from "../lib/catalog.js";
import { ACCOUNTS } from "../lib/accounts.js";
import { ROLES } from "../lib/rbac.js";
import {
  getHidden, setHidden, getAllOrders, getDiscounts, setDiscounts,
  setRole, getAudit, logAction, roleFor,
} from "../lib/store.js";

const session = await renderChrome("admin/", { require: "product:write" });
const products = await loadProducts();
const container = document.getElementById("admin");

function render() {
  const hidden = new Set(getHidden());
  const orders = getAllOrders();
  const discounts = getDiscounts();
  const audit = getAudit();

  container.innerHTML = `
    <h1>Admin</h1>
    <p class="lead">Signed in as ${escapeHtml(session.email)} · <span class="tag">${escapeHtml(session.role)}</span></p>

    <div class="panel" style="margin-bottom:24px">
      <h2 style="margin-top:0">Orders</h2>
      <p class="hint">${orders.length} total · ${orders.filter((order) => (order.status ?? "new") === "new").length} new</p>
      <a class="btn secondary small" href="${url("staff/")}">Open orders desk</a>
    </div>

    <div class="panel" style="margin-bottom:24px">
      <h2 style="margin-top:0">Products</h2>
      <table><thead><tr><th>Name</th><th>Price</th><th>Stock</th><th>Visible</th><th></th></tr></thead><tbody>
        ${products.map((product) => `<tr>
          <td>${escapeHtml(product.name)}</td>
          <td>${formatMoney(product.price)}</td>
          <td>${product.inStock ? "In stock" : "Out"}</td>
          <td>${hidden.has(product.id) ? "Hidden" : "Shown"}</td>
          <td><button class="btn small secondary" data-product="${product.id}">${hidden.has(product.id) ? "Show" : "Hide"}</button></td>
        </tr>`).join("")}
      </tbody></table>
    </div>

    <div class="panel" style="margin-bottom:24px">
      <h2 style="margin-top:0">Discount codes</h2>
      <table><thead><tr><th>Code</th><th>Percent</th><th>Active</th><th></th></tr></thead><tbody>
        ${discounts.map((discount) => `<tr>
          <td>${escapeHtml(discount.code)}</td>
          <td>${discount.percent}%</td>
          <td>${discount.active ? "Yes" : "No"}</td>
          <td><button class="btn small secondary" data-code="${escapeHtml(discount.code)}">${discount.active ? "Disable" : "Enable"}</button></td>
        </tr>`).join("")}
      </tbody></table>
      <form id="code-form" style="margin-top:16px">
        <div class="row">
          <div class="field"><label for="code-name">New code</label><input id="code-name" placeholder="SPRING15"></div>
          <div class="field"><label for="code-percent">Percent off</label><input id="code-percent" type="number" min="1" max="100" value="10"></div>
        </div>
        <button class="btn small" type="submit">Add code</button>
      </form>
    </div>

    <div class="panel" style="margin-bottom:24px">
      <h2 style="margin-top:0">Users</h2>
      <table><thead><tr><th>Email</th><th>Name</th><th>Role</th></tr></thead><tbody>
        ${ACCOUNTS.map((account) => `<tr>
          <td>${escapeHtml(account.email)}</td>
          <td>${escapeHtml(account.name)}</td>
          <td><select data-role="${escapeHtml(account.email)}" ${account.email === session.email ? "disabled" : ""}>
            ${ROLES.filter((role) => role !== "guest").map((role) => `<option value="${role}" ${roleFor(account.email, account.role) === role ? "selected" : ""}>${role}</option>`).join("")}
          </select></td>
        </tr>`).join("")}
      </tbody></table>
      <p class="hint">You cannot change your own role. A change applies at the next sign-in.</p>
    </div>

    <div class="panel">
      <h2 style="margin-top:0">Audit log</h2>
      ${audit.length ? `<table><tbody>${audit.slice(0, 10).map((entry) => `<tr><td>${escapeHtml(entry.at.slice(0, 16).replace("T", " "))}</td><td>${escapeHtml(entry.who)}</td><td>${escapeHtml(entry.what)}</td></tr>`).join("")}</tbody></table>` : `<p class="hint">No changes yet.</p>`}
    </div>`;
}

container.addEventListener("click", (event) => {
  const productButton = event.target.closest("[data-product]");
  if (productButton) {
    const id = Number(productButton.dataset.product);
    const hidden = new Set(getHidden());
    const removed = hidden.delete(id);
    if (!removed) hidden.add(id);
    setHidden([...hidden]);
    logAction(session.email, `product ${id} ${removed ? "shown" : "hidden"}`);
    toast(`Product ${removed ? "shown" : "hidden"}`);
    render();
    return;
  }

  const codeButton = event.target.closest("[data-code]");
  if (codeButton) {
    const code = codeButton.dataset.code;
    const next = getDiscounts().map((item) => (item.code === code ? { ...item, active: !item.active } : item));
    setDiscounts(next);
    logAction(session.email, `code ${code} toggled`);
    toast(`Code ${code} updated`);
    render();
  }
});

container.addEventListener("change", (event) => {
  const select = event.target.closest("[data-role]");
  if (!select) return;
  setRole(select.dataset.role, select.value);
  logAction(session.email, `role ${select.dataset.role} → ${select.value}`);
  toast("Role changed for the next sign-in");
});

container.addEventListener("submit", (event) => {
  if (event.target.id !== "code-form") return;
  event.preventDefault();
  const code = document.getElementById("code-name").value.trim().toUpperCase();
  const percent = Number(document.getElementById("code-percent").value);
  if (!code || !percent || percent < 1 || percent > 100) {
    toast("Enter a code and a percent from 1 to 100");
    return;
  }
  if (getDiscounts().some((item) => item.code === code)) {
    toast("That code already exists");
    return;
  }
  setDiscounts([...getDiscounts(), { code, percent, active: true }]);
  logAction(session.email, `code ${code} created at ${percent}%`);
  toast(`${code} added`);
  render();
});

render();
