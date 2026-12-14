# Brightleaf Home — MVP

The smallest version someone can actually shop in. Everything here must work;
everything not here waits.

## Goal

A visitor lands, finds a product, adds it to the cart, checks out and sees their
order. Staff can see that order. Admin can hide a product.

No server. No payments. The shop runs from static files and browser storage.

## In scope

| # | Feature | Why it is in |
|---|---|---|
| 1 | Catalog: browse, search, filter, sort | Nobody buys what they cannot find |
| 2 | Product page + add to cart | The core action |
| 3 | Cart: change quantity, remove, clear | A cart you cannot edit is not a cart |
| 4 | Discount code `SAVE10` | The one promotion the demo advertises |
| 5 | Checkout + validation + order saved | Proof the flow completes |
| 6 | Order confirmation + order history | The buyer sees what happened |
| 7 | Sign in with two roles: customer, admin | RBAC exists, but small |
| 8 | Admin: hide/show a product, see all orders | The one thing only an admin can do |
| 9 | Staff: see all orders, mark shipped | The one thing only staff can do |

That is the whole MVP. Eight screens, four roles, one code.

## Out of scope

Cut on purpose. Adding any of these makes it not an MVP:

1. Real payments, refunds, tax tables beyond 8%.
2. Saved addresses, accounts management, password reset.
3. Product creation UI beyond hide/show.
4. Email of any kind.
5. Search analytics, recommendations, reviews.
6. Server, database, real auth enforcement.

## Rules the MVP must not break

- Tax is 8% of the amount after discount.
- Shipping is a flat $5.99.
- `SAVE10` applies once per order, 10% of subtotal.
- Totals computed in one place (`js/lib/price.js`), never inline.
- Every rendered value escaped with `escapeHtml()`.
- Cart holds ids and quantities only, never prices.

## Acceptance test

A stranger can do this without help:

1. Open the shop, search "lamp", add one to the cart.
2. Open the cart, set quantity 2, apply `SAVE10`, see the total drop once.
3. Check out with name, email, phone, address, ZIP.
4. Land on the confirmation page with a total that matches the cart.
5. Sign in, open Account, see that order.
6. Sign in as admin, open Admin, hide the lamp, reload the shop — the lamp is gone.

If step 6 needs the database or a deploy, it is not the MVP.

## Build order

| Milestone | Contains | Time |
|---|---|---|
| M1 — Roles | `rbac.js`, guard, admin demo account, admin page shell | 40 min |
| M2 — Money | per-user cart/orders, discount once, tax after discount | 40 min |
| M3 — Admin | hide product, all orders, staff status change | 60 min |
| M4 — Polish | empty states, mobile pass, QA checklist | 30 min |

## Not measured here

Performance, SEO, accessibility audit, analytics. They matter for the real
product, not for proving the flow works.
