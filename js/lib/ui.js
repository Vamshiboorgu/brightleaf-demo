// Header, footer and small UI helpers shared by every page.

import { guard } from "./guard.js";

export const root = document.body.dataset.root || "./";
export const url = (path) => root + path;

const links = [
  ["", "Home"],
  ["products/", "Shop"],
  ["about/", "About"],
  ["faq/", "FAQ"],
  ["contact/", "Contact"],
];

const cartIcon = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6"/></svg>`;

export async function renderChrome(active, options = {}) {
  const { cartCount, getSession } = await import("./store.js");
  const { can } = await import("./rbac.js");

  if (options.require) await guard(options.require);

  const session = getSession();
  const staffLink = can(session, "order:read:all")
    ? `<a href="${url("staff/")}" class="${active === "staff/" ? "active" : ""}">Orders</a>`
    : "";
  const adminLink = can(session, "product:write")
    ? `<a href="${url("admin/")}" class="${active === "admin/" ? "active" : ""}">Admin</a>`
    : "";

  const header = document.createElement("div");
  header.innerHTML = `
    <header class="site-header">
      <div class="container">
        <a class="logo" href="${url("")}">🌿 <span class="logo-text">Bright<b>leaf</b></span></a>
        <nav class="nav">
          ${links.map(([path, label]) => `<a href="${url(path)}" class="${active === path ? "active" : ""}">${label}</a>`).join("")}
          ${staffLink}${adminLink}
          <a href="${url(session ? "account/" : "login/")}" class="${active === "account/" ? "active" : ""}">${session ? "My account" : "Sign in"}</a>
        </nav>
        <button class="cart-button" type="button" id="cart-button">${cartIcon}<span class="cart-badge" id="cart-badge">${cartCount()}</span></button>
      </div>
    </header>`;
  document.body.prepend(...header.children);
  document.getElementById("cart-button").addEventListener("click", () => { location.href = url("cart/"); });
  window.addEventListener("store-change", () => { document.getElementById("cart-badge").textContent = cartCount(); });

  const footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML = `
    <div class="container">
      <span>© 2026 Brightleaf Home. Demo store for automated testing.</span>
      <nav><a href="${url("about/")}">About</a><a href="${url("faq/")}">FAQ</a><a href="${url("contact/")}">Contact</a><a href="${url("privacy/")}">Privacy policy</a></nav>
    </div>`;
  document.body.append(footer);

  return session;
}

export function toast(message) {
  const element = document.createElement("div");
  element.className = "toast";
  element.setAttribute("role", "status");
  element.textContent = message;
  document.body.append(element);
  setTimeout(() => element.remove(), 3000);
}

export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
}
