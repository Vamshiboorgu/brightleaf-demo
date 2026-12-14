// Browser storage for the cart, session, orders and admin state.
// Keys are scoped by page path (previews) and, for cart and codes, by account.

const root = document.body.dataset.root || "./";
const scope = new URL(root, location.href).pathname;
const key = (name) => `brightleaf:${scope}:${name}`;

function read(name, fallback) {
  try {
    const raw = localStorage.getItem(key(name));
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function write(name, value) {
  localStorage.setItem(key(name), JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("store-change", { detail: name }));
}

// --- Session -------------------------------------------------------------

export const getSession = () => read("session", null);
export const setSession = (session) => write("session", session);
export const clearSession = () => localStorage.removeItem(key("session"));

// --- Cart (one per account, guests share the "guest" cart) ----------------

const owner = () => getSession()?.email ?? "guest";
let migrated = false;

function migrateLegacyCart() {
  if (migrated) return;
  migrated = true;
  const legacy = localStorage.getItem(key("cart"));
  if (!legacy) return;
  const target = key(`cart:${owner()}`);
  if (!localStorage.getItem(target)) localStorage.setItem(target, legacy);
  localStorage.removeItem(key("cart"));
}

export function getCart() {
  migrateLegacyCart();
  return read(`cart:${owner()}`, []);
}
export const setCart = (cart) => write(`cart:${owner()}`, cart);

export function addToCart(id, qty) {
  const cart = getCart();
  const line = cart.find((item) => item.id === id);
  if (line) line.qty += qty;
  else cart.push({ id, qty });
  setCart(cart);
}
export const cartCount = () => getCart().reduce((sum, line) => sum + line.qty, 0);

// --- Applied discount codes (per account) --------------------------------

export const getCodes = () => read(`codes:${owner()}`, []);
export const setCodes = (codes) => write(`codes:${owner()}`, codes);

// --- Discount catalog (admin managed) ------------------------------------

export const DEFAULT_DISCOUNTS = [{ code: "SAVE10", percent: 10, active: true }];
export const getDiscounts = () => read("discounts", DEFAULT_DISCOUNTS);
export const setDiscounts = (list) => write("discounts", list);

// --- Orders (one table for the whole store; filtered by buyer on read) ---

export const getAllOrders = () => read("orders", []);
export const saveOrder = (order) => write("orders", [...getAllOrders(), order]);

export function getOrders() {
  const email = getSession()?.email;
  return email ? getAllOrders().filter((order) => order.buyer === email) : [];
}

export function updateOrder(id, patch) {
  write("orders", getAllOrders().map((order) => (order.id === id ? { ...order, ...patch } : order)));
}

// --- Products hidden by an admin ----------------------------------------

export const getHidden = () => read("hidden", []);
export const setHidden = (ids) => write("hidden", ids);

// --- Role overrides (admin can change a user's role) ---------------------

export const getRoleOverrides = () => read("roles", {});
export function setRole(email, role) {
  write("roles", { ...getRoleOverrides(), [email]: role });
}
export const roleFor = (email, fallback) => getRoleOverrides()[email] ?? fallback;

// --- Audit log ------------------------------------------------------------

export const getAudit = () => read("audit", []);
export function logAction(who, what) {
  write("audit", [{ at: new Date().toISOString(), who, what }, ...getAudit()].slice(0, 200));
}

// --- Sign-in attempts (per email) ---------------------------------------

export const getAttempts = (email) => read(`attempts:${email}`, { fails: 0, first: 0, until: 0 });
export const setAttempts = (email, value) => write(`attempts:${email}`, value);
