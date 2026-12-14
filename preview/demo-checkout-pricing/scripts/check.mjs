// Self-checks for the modules that carry logic. Run with: npm run check
import assert from "node:assert/strict";
import { discountAmount, tax, orderTotal, subtotal } from "../js/lib/price.js";
import { can } from "../js/lib/rbac.js";
import { isEmail, isPhone, isZip, required } from "../js/lib/validate.js";

const catalog = [{ code: "SAVE10", percent: 10, active: true }];
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`);

// Price
close(subtotal([{ price: 2.5, qty: 4 }]), 10);
close(discountAmount(100, ["SAVE10"], catalog), 10);
close(discountAmount(100, ["SAVE10", "SAVE10"], catalog), 10);
close(discountAmount(100, ["SAVE10"], [{ ...catalog[0], active: false }]), 0);
close(discountAmount(100, ["NOPE"], catalog), 0);
close(tax(90), 7.2);
close(orderTotal(100, 10, 5.99), 103.19);

// RBAC
assert.equal(can(null, "catalog:read"), true);
assert.equal(can(null, "order:read:all"), false);
assert.equal(can({ role: "customer" }, "order:read:own"), true);
assert.equal(can({ role: "customer" }, "order:read:all"), false);
assert.equal(can({ role: "staff" }, "order:update"), true);
assert.equal(can({ role: "staff" }, "product:write"), false);
assert.equal(can({ role: "admin" }, "refund"), true);
assert.equal(can({ role: "admin" }, "user:write"), true);
assert.equal(can({ role: "nonsense" }, "catalog:read"), true);

// Validation
assert.equal(isEmail("demo@brightleaf.test"), true);
assert.equal(isEmail("demo@brightleaf"), false);
assert.equal(isEmail("not an email"), false);
assert.equal(isPhone("555-123-4567"), true);
assert.equal(isPhone("555 123 4567"), true);
assert.equal(isPhone("12345"), false);
assert.equal(isZip("94103"), true);
assert.equal(isZip("9410"), false);
assert.equal(isZip("abcde"), false);
assert.equal(required("  "), false);

console.log("check: all assertions passed");
