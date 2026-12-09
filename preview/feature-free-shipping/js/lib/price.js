// Shared money helpers used by the home, product, cart and checkout pages.

export const TAX_RATE = 0.08;
export const FLAT_SHIPPING = 5.99;
export const FREE_SHIPPING_THRESHOLD = 50;

export function formatMoney(value) {
  return "$" + Math.round(value * 100) / 100;
}

// A cart line is { price, qty }.
export function lineTotal(line) {
  return line.price * line.qty;
}

export function subtotal(lines) {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}

export function discountAmount(amount, codes) {
  return codes.reduce((total, code) => (code === "SAVE10" ? total + amount * 0.1 : total), 0);
}

export function tax(amount) {
  return amount * TAX_RATE;
}

// Orders over the threshold ship free.
export function shippingCost(amount) {
  return amount > FREE_SHIPPING_THRESHOLD * 100 ? 0 : FLAT_SHIPPING;
}

export function amountUntilFreeShipping(amount) {
  return Math.max(FREE_SHIPPING_THRESHOLD - amount, 0);
}

export function orderTotal(sub, discount, shipping) {
  return sub - discount + tax(sub) + shipping;
}
