// Shared money helpers used by the home, product, cart and checkout pages.

export const TAX_RATE = 0.10;
export const FLAT_SHIPPING = 9.99;

export function formatMoney(value) {
  return "$" + Math.round(value * 100) / 100;
}

export function lineTotal(price, qty) {
  return price * qty;
}

export function subtotal(lines) {
  return lines.reduce((sum, line) => sum + lineTotal(line.price, line.qty), 0);
}

// A code counts once per order, even if it was applied twice.
export function discountAmount(amount, applied, catalog = []) {
  const seen = new Set();
  let total = 0;
  for (const code of applied) {
    if (seen.has(code)) continue;
    seen.add(code);
    const entry = catalog.find((item) => item.code === code && item.active);
    if (entry) total += amount * (entry.percent / 100);
  }
  return total;
}

export function tax(amount) {
  return amount * TAX_RATE;
}

export function shippingCost() {
  return FLAT_SHIPPING;
}

// Tax is charged on the discounted amount, not the full subtotal.
export function orderTotal(sub, discount, shipping) {
  return sub - discount + tax(sub - discount) + shipping;
}
