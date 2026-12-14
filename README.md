# Brightleaf Home

A small static storefront (home, shop, product, cart, checkout, account, contact, FAQ, about) used as a target for automated QA demos.

- No build step: plain HTML, CSS and ES modules. Data lives in `data/products.json`; the cart, session and orders live in the browser's local storage.
- Run locally: `npm start` (Node, no dependencies) and open http://localhost:8080. Responses are `no-store`, so an edit shows on the next reload.
- Check the logic: `npm run check`.

## QASCADE client demonstration

See [demo/README.md](demo/README.md) for the exploration, Change Impact, and Regression Suite walkthrough. `npm run demo:break` introduces intentional tax/shipping regressions; `npm run demo:fix` restores them. Keep the healthy version for the first regression-suite execution.

## Demo accounts

| Role | Email | Password | Sees |
|---|---|---|---|
| Customer | `demo@brightleaf.test` | `Demo1234` | Own orders |
| Staff | `staff@brightleaf.test` | `Staff1234` | Every order, can update status |
| Admin | `admin@brightleaf.test` | `Admin1234` | Everything, including products, codes and roles |

Discount code: `SAVE10` (10%, once per order).

## Roles

Roles are a user-interface rule only: everything runs in the browser, so anyone can edit storage and claim a role. The permission map is in `js/lib/rbac.js`, the guard in `js/lib/guard.js`, and the contract for a real server in `SPEC.md`.

## Docs

- `SPEC.md` — features, roles and the permission table
- `DESIGN.md` — the visual system
- `MVP.md` — what ships first
- `PLAN.md` — build order and status
- `AGENTS.md` — conventions for automated agents

## Publishing

`.github/workflows/publish.yml` publishes `main` at the GitHub Pages root and every other branch at `/preview/<branch>/`, and records a GitHub deployment with that URL for each pushed commit.

One-time setup: Settings → Pages → Source: **Deploy from a branch**, branch **gh-pages**, folder **/ (root)**.
