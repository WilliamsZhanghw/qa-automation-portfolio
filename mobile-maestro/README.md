# Mobile UI tests with Maestro

End-to-end UI tests for an Android shopping app, written with [Maestro](https://maestro.mobile.dev).

**App under test:** [Sauce Labs My Demo App (Android)](https://github.com/saucelabs/my-demo-app-android), v2.3.0.
It is an open-source app built for testers to practise on. It has a catalog, product pages, a cart, login and a multi-step checkout.
The APK is not stored in this repo; `scripts/get-app.sh` downloads it from the official GitHub release.

## What is covered

| Flow | Tags | What it checks |
|---|---|---|
| `01-catalog-sort` | smoke, regression | Catalog loads; all four sort options (name A–Z / Z–A, price low–high / high–low) put the right product first |
| `02-product-details-add-to-cart` | smoke, regression | Product page shows title and price; the quantity stepper (+ / −) works; adding to cart updates the cart badge |
| `03-cart-update-remove` | regression | Two different products in the cart; changing a quantity recalculates item count and total; removing all lines shows the empty-cart state |
| `04-checkout-e2e` | smoke, regression | Full purchase: cart → login → shipping address → payment → review (items, address, total including delivery fee) → order complete → cart is emptied |
| `05-login-negative` | regression | Empty username, missing password and a locked-out user each show the right error |
| `06-checkout-validation` | regression | Submitting an empty shipping form shows an error for every required field and does not move on to payment |
| `07-cart-totals-data-driven` | regression | One cart-total check run against a table of products, quantities and expected totals |
| `08-known-defect-catalog-crash` | known-defect | Reproduces the crash below. It asserts the *expected* behaviour, so it fails until the app is fixed. Excluded from normal runs |

Reusable steps live in `flows/subflows/`:

| Subflow | Purpose |
|---|---|
| `reset-app.yaml` | Clears app data, relaunches, waits for the catalog |
| `login.yaml` | Logs in from the side menu with `USERNAME` / `PASSWORD` |
| `add-to-cart.yaml` | Finds a product by name, sets the quantity (`QTY_CLICKS`), adds it to the cart |
| `fill-shipping.yaml`, `fill-payment.yaml` | Fill the checkout forms; every field has a default that can be overridden with env |
| `check-cart-total.yaml` | One data row for flow 07 |

## Defects found

While building the suite, the app crashed when a product was opened from the catalog.

| | |
|---|---|
| **Title** | Opening some catalog products crashes the app |
| **Version** | My Demo App Android 2.3.0 (build 27), Android 15 (API 35) emulator; CI uses the same API level |
| **Steps** | 1. Launch the app (default sort, name A–Z). 2. Scroll to "Sauce Labs Bike Light" (7th product). 3. Tap its image. |
| **Expected** | The product details page opens. |
| **Actual** | The app closes. Logcat: `java.lang.ArrayIndexOutOfBoundsException: length=6; index=6 at ProductCatalogFragment.lambda$setAdapter$0(ProductCatalogFragment.java:156)` |
| **Scope** | It depends on the product's position in the grid, not on the product. Each product was checked one at a time on a freshly reset app. **Position 1** (the 2nd item: "Backpack (green)" by default, "Bike Light" when sorted by price) crashes with a `NullPointerException` from the same line. **Positions 6 and later** crash with `ArrayIndexOutOfBoundsException`, and the index equals the position (Bolt T-Shirt `index=7`, Fleece Jacket `12`, Onesie `18`). Positions 0 and 2–5 open normally. |
| **Likely cause** | The click handler looks the product up by grid position in a 6-entry array (with a null at entry 1) instead of by the product's ID. |

How the suite handles it:

- `08-known-defect-catalog-crash` keeps the defect visible and will pass once it is fixed.
- The other flows only open products in positions that work: backpacks at positions 0 and 2–5, or the first product after sorting (`SORT` env in `add-to-cart.yaml`). That way one known bug doesn't hide the results of every other test.

## Design notes

- **Every flow starts from a clean app.** `reset-app.yaml` uses `launchApp` with `clearState: true`, so a failed flow can't leave items in the cart or a logged-in user behind for the next one. Flows can run alone, in any order, or in parallel shards.
- **Subflows instead of copy-paste.** The login form, adding to cart and the checkout forms are each written once and reused by every flow. When the app changes, one file changes.
- **Selectors.** Resource IDs first (`cartBt`, `totalPriceTV`), because they survive copy and layout changes. Visible text only where it is the thing being checked (an error message, a product name). The catalog's product titles are not clickable, so `add-to-cart.yaml` taps the image *in the same card as the title* (`childOf` + `containsChild`) rather than a screen coordinate.
- **Assertions check business results, not just screens.** For example: the review screen total is item price + $5.99 delivery, and the cart really is empty after the order.
- **Data-driven.** Flow 07 runs the same subflow once per data row, each with its own env. Adding a case is three lines of YAML.
- **Tags.** `smoke` (about 3 minutes) for every build, `regression` for the full set. `wip` is excluded by default in `flows/config.yaml`.
- **Evidence.** Screenshots at key steps (`takeScreenshot`), a JUnit report for CI, and Maestro's debug output (step log + screenshot at the failure) for every failed run.

### Why Maestro and not Appium?

Both drive real Android/iOS apps. Maestro was the better fit here:

- Flows are short YAML files that a manual tester or PM can read and review.
- Waiting is built in: Maestro waits for the screen to settle, so there are no `sleep`s and far fewer flaky failures.
- No driver server, no language bindings, no capabilities file. Install one CLI and run.

Appium is still the better choice when tests need complex logic, deep integration with a code base's test framework, or device-farm features Maestro doesn't support.

## Running locally

Requirements: Java 17, [Maestro CLI](https://maestro.mobile.dev/getting-started/installing-maestro), an Android emulator or device with `adb`.

```bash
cd mobile-maestro
scripts/get-app.sh                      # download the APK to app/
adb install -r app/mda.apk              # install it on your emulator/device

scripts/run.sh                          # all flows
scripts/run.sh --tags smoke             # smoke only
scripts/run.sh flows/04-checkout-e2e.yaml
scripts/run.sh --device emulator-5554   # pick a device when several are connected
```

Results:

- `reports/junit.xml`: JUnit report
- `output/`: screenshots and Maestro debug output

Override test data from the command line, for example a different shipping country:

```bash
maestro test flows/04-checkout-e2e.yaml -e SHIP_COUNTRY="Canada"
```

## CI

[`.github/workflows/mobile-maestro.yml`](../.github/workflows/mobile-maestro.yml) is a GitHub Actions workflow that boots an Android emulator with
[reactivecircus/android-emulator-runner](https://github.com/ReactiveCircus/android-emulator-runner),
installs the app, runs the suite and uploads the JUnit report and screenshots.
Emulator jobs are slow, so it runs on demand (`workflow_dispatch`) rather than on every push.
