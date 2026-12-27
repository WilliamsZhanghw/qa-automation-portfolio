# Web E2E: Playwright + TypeScript

End-to-end suite for [Swag Labs](https://www.saucedemo.com), a public practice store. It runs on 5 Playwright projects: Chromium, Firefox, WebKit, mobile Chrome (Pixel 7), and a one-time login setup project. Each run produces HTML, JSON and JUnit reports.

**Last local run:** 106 passed, 3 skipped (the visual check runs only on desktop Chromium). Two full runs in a row had 0 flaky tests.

## What's covered

| Area | Spec | What it checks |
|---|---|---|
| Login | `login.spec.ts` | Happy path. Data-driven negatives: locked-out user, empty username, empty password, wrong password, unknown user. Deep-link redirect when signed out. `performance_glitch_user` logs in in under 10 s. |
| Sorting | `inventory.spec.ts` | Name A→Z (default) and Z→A, price low→high and high→low, then re-sorting. Each test reads the order actually rendered on the page and compares it with a sorted copy. |
| Cart | `cart.spec.ts` | The badge count follows adds and removes. The cart page lists exactly the items added. Removing an item from the cart page works. The cart survives a page reload. |
| Checkout | `checkout.spec.ts` | Full order with a price check: item total = sum of the line prices, tax = 8 %, total = item total + tax. Required-field validation (×3). Cancel keeps the cart. |
| Known defects | `known-defects.spec.ts` | `problem_user` bugs: duplicate product images, and sorting that is ignored. These tests are marked expected-fail (see below). |
| Accessibility | `a11y.spec.ts` | axe-core scan of the login and inventory pages against WCAG 2 A/AA. The full report is attached to the test, and only **critical** violations fail it. |
| Visual | `visual.spec.ts` | Full-page screenshot of the inventory page compared with a stored baseline. The cart badge is masked and up to 1 % of pixels may differ. |

## Design decisions

- **Page Object Model.** `pages/` holds a LoginPage, InventoryPage, CartPage and CheckoutPage. Specs talk to the pages, never to raw selectors. All locators use the site's `data-test` attributes (`testIdAttribute: 'data-test'`), so styling changes don't break tests.
- **Fixtures inject page objects.** `fixtures/test.ts` extends `test`, so a spec just asks for `{ inventoryPage, checkoutPage }`. No spec constructs a page object itself.
- **Log in once with storageState.** The `setup` project logs in as `standard_user` and saves the session to `.auth/`. Every browser project depends on `setup` and starts already logged in. Specs that need a signed-out session opt out with `test.use(loggedOut)`.
- **Tags instead of folders.** Titles carry `@smoke` or `@regression`. Run `npm run test:smoke` as a quick gate on every push and the full suite nightly.
- **Known defects are expected-fail, not skipped.** Swag Labs ships `problem_user` broken on purpose. Those tests assert the *correct* behaviour and are wrapped in `test.fail()` with a `known-defect` annotation:
  - While the bug exists, the test reports as passing (failed as expected).
  - If the bug is fixed, the test turns red. Someone then removes the marker, so a skipped test can't quietly hide the problem forever.
- **No fixed sleeps.** Every wait is a web-first assertion. `allInnerTexts()` does not auto-wait, so the page objects wait for the first row before reading lists. This fixed a real race on the checkout overview, which failed 1 time in 16 runs before the fix.
- **Visual baselines are OS-specific.** Only one baseline is committed: desktop Chromium on macOS (`inventory-chromium-darwin.png`). On CI (Linux) the visual test skips unless `VISUAL=1` is set. To enable it there:
  1. Run `npx playwright test visual --update-snapshots` once in the CI image.
  2. Commit the `-linux` baseline.
  3. Set `VISUAL=1`.

## Run it

```bash
npm ci
npx playwright install --with-deps
npm test                 # all projects
npm run test:smoke       # @smoke only
npm run test:chromium    # one browser
npm run report           # open the HTML report
```

Reports: `playwright-report/` (HTML), `test-results/results.json`, `test-results/junit.xml`. On a retry the run also records a trace, plus a video and screenshot of any failure.

## CI

Set `CI=1`. This turns on 2 retries, 2 workers and `forbidOnly`, and skips the macOS-only visual baseline. The JUnit file can be published by any CI system, and the JSON report is the input for automated failure triage.
