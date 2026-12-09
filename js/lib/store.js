// Browser storage for the cart, signed-in session and order history.
import { root } from "./ui.js";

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

export const getCart = () => read("cart", []);
export const setCart = (cart) => write("cart", cart);
export function addToCart(id, qty) {
  const cart = getCart();
  const line = cart.find((item) => item.id === id);
  if (line) line.qty += qty;
  else cart.push({ id, qty });
  setCart(cart);
}
export const cartCount = () => getCart().reduce((sum, line) => sum + line.qty, 0);

export const getCodes = () => read("codes", []);
export const setCodes = (codes) => write("codes", codes);

export const getSession = () => read("session", null);
export const setSession = (session) => write("session", session);
export const clearSession = () => localStorage.removeItem(key("session"));

export const getOrders = () => read("orders", []);
export function saveOrder(order) {
  const orders = getOrders();
  orders.push(order);
  write("orders", orders);
}
