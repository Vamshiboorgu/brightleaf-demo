# Brightleaf Home — Feature Spec

A small online store for home and garden goods. This document says what the site
does, who can do it, and what each role is allowed to touch. Plain language, one
section per feature.

---

## 1. People and roles

Every visitor is one of four roles. Roles are set on the account, never picked by
the user.

| Role | Who | In one line |
|---|---|---|
| **Guest** | Not signed in | Can look and fill a cart. Cannot place an order without an email. |
| **Customer** | Signed in | Everything a guest can do, plus saved orders and address. |
| **Staff** | Store employee | Sees and updates every order. Cannot change prices or users. |
| **Admin** | Store owner | Everything, including products, discount codes and roles. |

A person has exactly one role. Roles do not stack.

---

## 2. Permission table (RBAC)

One table, read a row to know what a role may do. Anything not listed is denied.

| Action | Guest | Customer | Staff | Admin |
|---|:--:|:--:|:--:|:--:|
| Browse products, search, filter | ✅ | ✅ | ✅ | ✅ |
| Add to cart, change quantity | ✅ | ✅ | ✅ | ✅ |
| Apply a discount code | ✅ | ✅ | ✅ | ✅ |
| Place an order | ✅ (with email) | ✅ | ✅ | ✅ |
| See own order history | — | ✅ | ✅ | ✅ |
| See all orders | — | — | ✅ | ✅ |
| Change order status (packed, shipped, cancelled) | — | — | ✅ | ✅ |
| Refund an order | — | — | — | ✅ |
| Create or edit products | — | — | — | ✅ |
| Create or edit discount codes | — | — | — | ✅ |
| Change a user's role | — | — | — | ✅ |

**Rule of thumb:** customers touch their own data, staff touch orders, admins
touch the shop.

---

## 3. Features

Each feature lists what it does and the rules that keep it honest.

### 3.1 Home page
Shows the shop's story, a few featured products and a link into the catalog.
No rules beyond "products must be in stock".

### 3.2 Shop (catalog)
A grid of all products with search, category filter, price filter and sorting.

- Search matches product name.
- Filters combine: category **and** price band.
- Sorting: price low to high, price high to low, name.
- Out-of-stock products stay visible but cannot be added to the cart.

### 3.3 Product page
One product: photo, name, price, description, quantity picker, add to cart.

- Quantity is a whole number from 1 to the stock count.
- Adding the same product twice increases the quantity, it does not add a line.

### 3.4 Cart
The list of things the buyer intends to purchase.

- Lines hold `id` and `qty` only, never a price — the price is read fresh at
  checkout so a stale cart cannot lock in an old price.
- Removing the last unit removes the line.
- Empty cart shows a link back to the shop.

### 3.5 Discount codes
A code gives a fixed discount to the subtotal.

- `SAVE10` gives 10% off the subtotal.
- A code can be applied **once** per order. Applying it twice does not double it.
- An unknown code is rejected with a plain message.

### 3.6 Checkout
Collects name, email, phone, address, city, state and ZIP, then places the order.

- Email must look like an email, phone must be 10 digits, ZIP 5 digits.
- All fields required except the pre-fill from a signed-in account.
- Tax is 8% of the amount **after** discount.
- Shipping is a flat $5.99.
- Total = (subtotal − discount) + tax + shipping.
- Placing an order clears the cart and the applied codes.

### 3.7 Order confirmation
Shows the order number, date, shipping address, items and total charged.
A buyer sees only orders they placed; staff and admin see every order.

### 3.8 Account
The signed-in buyer's home: name, email, order history, sign out.

- Order history is filtered to the signed-in account.
- "Export orders" downloads the buyer's own orders as CSV.
- Signing out clears the session, not the orders.

### 3.9 Sign in
Email and password, one form.

- Wrong password and unknown email give the **same** message, so the form cannot
  be used to discover which emails have accounts.
- Five failed tries in a minute locks that email for fifteen minutes.
- After sign-in the buyer returns to the page they came from, or to Account.

### 3.10 Contact
Name, email, message. Saves the message for staff to read. No auto-reply.

### 3.11 FAQ and About
Static pages. No rules.

### 3.12 Staff: orders desk
A table of every order, newest first, with a search box.

- Staff can move an order from `new` → `packed` → `shipped`.
- Staff can cancel an order that has not shipped.
- Staff cannot see payment details and cannot refund.

### 3.13 Admin: shop management
- **Products:** create, edit, hide, set price and stock.
- **Codes:** create, disable, set percentage and expiry.
- **Users:** list accounts, change a role.
- **Refunds:** refund a shipped or delivered order.

Every admin change is recorded with who did it and when.

---

## 4. Data

| Thing | Holds |
|---|---|
| Product | id, name, price, category, stock, description, image |
| Cart line | product id, quantity |
| Order | id, date, buyer email, items, subtotal, discount, tax, shipping, total, status |
| Account | email, name, password hash, role, address |
| Discount code | code, percent, active, expiry |

---

## 5. What this version does not do

Named so nobody assumes it exists:

1. **No real payments.** The "Processing payment…" step is a delay.
2. **No server.** Cart, session and orders live in the browser, so roles are a
   user-interface rule, not a security boundary. Anyone can edit storage and
   claim to be an admin.
3. **No email.** Confirmation and contact messages are stored, not sent.

Real RBAC needs the role and every permission check to live on a server that
reads the session from a cookie. The tables above are the contract that server
must implement.

---

## 6. Open questions

1. Guest checkout or sign-in required? This spec allows guest checkout.
2. Should staff see buyer email addresses, or only order numbers?
3. Is one admin enough, or do we need separate "owner" and "support" roles?
