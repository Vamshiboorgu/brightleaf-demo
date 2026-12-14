# AGENTS.md — Brightleaf Home

Read this before changing anything. It is the maintenance contract for this repo.

## What this is

A static demo storefront for QA automation. No build step, no framework, no server
code. Every page is a plain HTML file plus one ES module that fills an empty
container.

## Run it

```bash
npm start          # node scripts/serve.mjs, no-store headers
```

Open http://localhost:8080. Pages are directories (`products/index.html`), so all
links end in `/`.

## Layout

```
assets/styles.css        all styling, design tokens at the top
data/products.json       the catalog
js/lib/*.js              shared helpers: ui, store, price, validate, catalog,
                         rbac, guard, auth, accounts
js/pages/*.js            one module per page, imported by that page's HTML
<name>/index.html        the page shell: <body data-root="../"> + empty container
SPEC.md                  what the product does, roles and permissions
DESIGN.md                the visual system (getdesign.md "starbucks")
PLAN.md                  the implementation order
```

## Conventions

1. **Paths** — never hard-code `../`. Use `url("path/")` from `js/lib/ui.js`; it reads
   `data-root` from the body.
2. **HTML in strings** — every interpolated value goes through `escapeHtml()`.
3. **State** — only through `js/lib/store.js`. Do not touch `localStorage` directly.
4. **Money** — only through `js/lib/price.js`. Never compute a total inline.
5. **New page** — copy an existing folder, set `data-root`, add the module, register
   the link in `js/lib/ui.js`.
6. **No dependencies.** Standard library and the existing helpers first.

## Design

- `DESIGN.md` is the source of truth for colour, type, spacing and components.
- Use the CSS variables in `assets/styles.css`. No raw hex, no new font stacks.
- Buttons are 50px pills with `scale(0.95)` on press. Cards are 12px.
- Page canvas is warm cream, not white. Footer is House Green.

## Roles (see SPEC.md for the full table)

- Roles: `guest`, `customer`, `staff`, `admin`. One per account.
- Gate on permission strings through `can()`, never on `session.role === "admin"`
  scattered through pages.
- The client check is UX only. Anything that must be enforced belongs on a server.

## Definition of done

1. `npm start` and click the changed pages — no console errors.
2. Cart, checkout and totals still work.
3. Mobile width (~380px) still readable.
4. Styling uses tokens; no hex added to page modules.

## Do not

- Do not add a framework, bundler, or dependency for a single page.
- Do not commit secrets, real emails or real payment data.
- Do not "fix" demo credentials in `js/pages/login.js` — they are intentional.
