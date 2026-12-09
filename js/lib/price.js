// Shared money helpers used by the home, product, cart and checkout pages.

export const TAX_RATE = 0.08;
export const FLAT_SHIPPING = 5.99;

export function formatMoney(value) {
  return "$" + Math.round(value * 100) / 100;
}

export function lineTotal(price, qty) {
  return price * qty;
}

export function subtotal(lines) {
  return lines.reduce((sum, line) => sum + lineTotal(line.price, line.qty), 0);
}

export function discountAmount(amount, codes) {
  return codes.reduce((total, code) => (code === "SAVE10" ? total + amount * 0.1 : total), 0);
}

export function tax(amount) {
  return amount * TAX_RATE;
}

export function shippingCost() {
  return FLAT_SHIPPING;
}

export function orderTotal(sub, discount, shipping) {
  return sub - discount + tax(sub) + shipping;
}
