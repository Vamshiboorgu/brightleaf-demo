# QASCADE client demo: find, scope, and catch a regression

This is a synthetic storefront. No real payments or emails are sent. Use synthetic identities only. Do not present injected failures as organic discoveries or claim a QASCADE outcome until its execution has produced evidence.

## Prepared change

`npm run demo:break` changes only `js/lib/price.js`: tax goes from 8% to 10%, shipping from $5.99 to $9.99. `npm run demo:fix` reverses exactly that patch without resetting any other work. Run each command once; running it in the wrong state fails rather than silently replacing unrelated edits. Reload the page after switching.

The site is left in its original pricing state so you can record a baseline before breaking it. There are no new dependencies, query-string tricks, or test-only app branches.

## 1. Exploration: discover existing issues

Use the deployed Brightleaf URL, or a reachable local server (`npm start`). Localhost inside a Docker worker is the worker, not Windows; use an approved reachable URL. Do not enable private-target access on an internet-facing QASCADE deployment just for this demo.

Paste this brief into Exploration, replacing TARGET:

> Explore TARGET as a guest. Check product search, price filtering, price-low-to-high sorting, out-of-stock handling, cart quantities, discount code SAVE10, and checkout validation. Compare behavior with SPEC.md. Use synthetic data; do not modify admin settings. Capture reproducible steps and screenshots for each discrepancy. Do not assume every feature is broken.

Attach `SPEC.md` as the expected-behavior fixture. Source inspection already shows candidate pre-existing issues in `js/lib/catalog.js`: search is case-sensitive, the under-$50 filter includes products up to $55, and ascending prices are sorted as strings. These are hypotheses for QASCADE to verify, not recorded QASCADE findings. Keep them separate from the injected pricing change.

## 2. Regression Suite: establish the pricing baseline

Create a suite named **Brightleaf checkout pricing** at the healthy target URL. Add the cases below manually; this document is a human-readable fixture, not a machine-import file. Every case starts in a fresh browser session with an empty cart and the default, unmodified catalog and SAVE10 code. Do not change expected outcomes after injecting the regression. Equivalent money formatting such as `$7.2` and `$7.20` is acceptable.

| ID | Preconditions and steps | Required outcome |
| --- | --- | --- |
| BL-PRICE-01 | Guest; open `/product/?id=8` (Cotton Bath Towels, $100), add quantity 1, open cart, apply SAVE10, proceed to checkout. | Cart and checkout: subtotal $100, discount $10, tax $7.20, shipping $5.99, total $103.19. Place-order button agrees. Stop before placing the order. |
| BL-PRICE-02 | Fresh guest session; add one Cotton Bath Towels, no coupon; open cart then checkout. | Both pages: subtotal $100, tax $8, shipping $5.99, total $113.99. Stop before placing the order. |
| BL-COUPON-03 | Fresh guest session; add one Cotton Bath Towels; apply SAVE10 twice. | Second attempt reports already applied. Discount stays $10, not $20. |
| BL-STOCK-04 | Open `/product/?id=7` (Walnut Wall Clock). | Out-of-stock label is visible; Add to cart is disabled; it cannot be purchased. |
| BL-VALIDATION-05 | Fresh guest session; add one Cotton Bath Towels; open checkout; submit the empty checkout form. | Required-field errors appear; no order confirmation or successful navigation. |

Run the suite now and retain its execution/evidence. If a baseline assertion fails, inspect it before using that assertion as proof of a new regression. The whole storefront is not claimed bug-free.

Optional end-to-end completion case, separate from the pricing suite: buy the towels with SAVE10 using `Demo Buyer`, `client-demo@brightleaf.test`, `555-123-4567`, `123 Demo Street`, `San Francisco`, `CA`, `94103`. Verify order confirmation, $103.19 total, and empty cart. This creates only a local synthetic order. To inspect order history, sign in as the demo customer before starting and use `demo@brightleaf.test` at checkout. Never use real payment details.

## 3. Change Impact: use real commits and deployments

The current working tree contains substantial pre-existing, uncommitted changes. This setup does not commit, publish, switch branches, or discard them. A local edit alone is not a GitHub comparison/deployment.

1. Review and publish your intended healthy baseline to `main`, including its existing assets and modules. Wait for the Publish workflow and record the actual baseline commit and URL.
2. Create a branch such as `demo/checkout-pricing` from that healthy commit.
3. Run `npm run demo:break`; commit only the two intentional pricing changes and push that branch. Wait for the Publish workflow to finish.
4. Repository: `Subrat-ojha/Brightleaf-demo`. Compare the actual healthy commit with the actual broken commit in QASCADE Change Impact. Reconnect GitHub if QASCADE reports expired/revoked authorization.
5. The workflow's URL convention is:
   - Baseline: `https://subrat-ojha.github.io/Brightleaf-demo/`
   - Branch above: `https://subrat-ojha.github.io/Brightleaf-demo/preview/demo-checkout-pricing/`
   Verify both deployed URLs before testing. Branch previews have separate browser storage; seed each test through the UI.
6. Attach SPEC.md and/or this fixture. Ask QASCADE to scope the `price.js` change, compare before/after behavior, and exercise cart and checkout. Save the analysis, selected cases, execution, and evidence. Do not promise an exact case count or that unrelated areas will be excluded.

Suggested impact brief:

> Compare the healthy and changed Brightleaf deployments for the shared price.js tax and shipping change. The contract remains 8% tax after discount and $5.99 shipping. Use the BL-PRICE-01 and BL-PRICE-02 steps in the attached fixture. Check cart, checkout summary, and place-order amount for consistency and correctness. Capture actual expected-versus-observed amounts. Do not update expectations to match the new constants.

## 4. Rerun the unchanged suite, then fix

Point the same saved suite at the broken deployment, retaining its original assertions. Expected injected differences:

| Scenario | Healthy total | Broken total | Broken tax | Broken shipping |
| --- | --- | --- | --- | --- |
| $100 towels with SAVE10 | $103.19 | $108.99 | $9 | $9.99 |
| $100 towels, no coupon | $113.99 | $119.99 | $10 | $9.99 |

BL-PRICE-01 and BL-PRICE-02 should fail; duplicate-coupon rejection, out-of-stock handling, and empty-checkout validation are unchanged control cases. Confirm that with QASCADE rather than assuming it.

Run `npm run demo:fix`, publish the fix commit on the same branch, and rerun the suite. Keep the three execution links: **baseline → regression → repaired**. That is the client proof: exploration discovers, Change Impact scopes a real diff, and the same regression assertions detect and then clear the introduced failure.

## Local checks

- Healthy/restored: `npm run check` must pass.
- Broken: `npm run check` intentionally fails on the existing 8%-tax assertion. Do not weaken it to make the demo branch green.
- Reversal touches only the two constants in the patch; it does not restore unrelated files or clear browser storage.
