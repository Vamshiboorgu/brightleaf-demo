# PLAN — implement SPEC.md

Ordered slices. Each slice ended with something you could click.

## 1. Roles and permissions (foundation) — done

- [x] `role` on the account record (`guest`, `customer`, `staff`, `admin`).
- [x] `js/lib/rbac.js`: one `PERMISSIONS` map and `can(session, action)`.
- [x] `js/lib/guard.js` with `guard(action)` that redirects to login or `403/`.
- [x] `renderChrome(active, { require })` runs the guard before rendering.
- [x] Admin and staff demo accounts in `js/lib/accounts.js`.
- [x] Nav shows "Orders" and "Admin" only with the matching permission.

## 2. Per-user data — done

- [x] Cart and applied codes keyed by account email; guest cart separate.
- [x] `getOrders()` filters by buyer; `getAllOrders()` for staff.
- [x] Legacy path-keyed cart migrated on first read.

## 3. Pricing fixes — done

- [x] `SAVE10` applies once per order, even if submitted twice (second try is
      rejected in the cart).
- [x] Tax is computed on `subtotal - discount`.
- [x] Cart, checkout summary and order total share `orderTotal()`.

## 4. Staff orders desk — done

- [x] `staff/` lists every order, newest first.
- [x] `new → packed → shipped`; cancel allowed before shipped.
- [x] Guarded with `order:read:all`.

## 5. Admin shop management — partly done

- [x] Hide/show products (hidden items leave the shop, home and product page).
- [x] List codes, enable/disable, add a new code.
- [x] List accounts and change a role (not your own).
- [x] Audit log of every change.
- [ ] Create a product, edit price and stock from the UI — still file-only.

## 6. Auth hardening — done

- [x] Same message for unknown email and wrong password.
- [x] Five failed tries per email per minute, fifteen-minute lock.
- [x] Return to `?next=` after sign-in, same-site only.
- [x] Sign out actually clears the session.

## 7. Tests — done

- [x] Assertions for price, RBAC and validation in `scripts/check.mjs`.
- [x] `npm run check`.

## Backlog (not scheduled)

- Product create/edit UI and stock changes.
- Server-backed sessions and real RBAC enforcement.
- Email confirmation and contact replies.
- Product images verified for every item.
