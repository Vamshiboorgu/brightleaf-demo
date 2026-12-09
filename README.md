# Brightleaf Home

A small static storefront (home, shop, product, cart, checkout, account, contact, FAQ, about) used as a target for automated QA demos.

- No build step: plain HTML, CSS and ES modules. Data lives in `data/products.json`; the cart, session and orders live in the browser's local storage.
- Run locally: `npm start` (or `python -m http.server 8080`) and open http://localhost:8080.
- Demo account: `demo@brightleaf.test` / `Demo1234`. Discount code: `SAVE10`.

## Publishing

`.github/workflows/publish.yml` publishes `main` at the GitHub Pages root and every other branch at `/preview/<branch>/`, and records a GitHub deployment with that URL for each pushed commit.

One-time setup: Settings → Pages → Source: **Deploy from a branch**, branch **gh-pages**, folder **/ (root)**.
