import { test, expect } from '../fixtures/test';
import { SHOPPER, TAX_RATE } from '../data/users';

const ITEMS = ['Sauce Labs Backpack', 'Sauce Labs Fleece Jacket', 'Test.allTheThings() T-Shirt (Red)'];
const round2 = (n: number) => Math.round(n * 100) / 100;

test.describe('Checkout', () => {
  test.beforeEach(async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.add(...ITEMS);
    await inventoryPage.openCart();
    await cartPage.checkout();
  });

  test('full checkout: totals add up and order completes @smoke', async ({ checkoutPage, page }) => {
    await checkoutPage.fillInfo(SHOPPER);
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutPage.itemPrices).toHaveCount(ITEMS.length);

    const s = await checkoutPage.summary();
    expect(s.prices).toHaveLength(ITEMS.length);
    const itemSum = round2(s.prices.reduce((a, b) => a + b, 0));
    expect(s.subtotal, 'item total = sum of line prices').toBe(itemSum);
    expect(s.tax, `tax = ${TAX_RATE * 100}% of item total`).toBe(round2(itemSum * TAX_RATE));
    expect(s.total, 'total = item total + tax').toBe(round2(s.subtotal + s.tax));

    await checkoutPage.finish();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });

  const validation = [
    { missing: 'first name', info: { lastName: SHOPPER.lastName, postalCode: SHOPPER.postalCode }, error: 'First Name is required' },
    { missing: 'last name', info: { firstName: SHOPPER.firstName, postalCode: SHOPPER.postalCode }, error: 'Last Name is required' },
    { missing: 'postal code', info: { firstName: SHOPPER.firstName, lastName: SHOPPER.lastName }, error: 'Postal Code is required' },
  ];

  for (const v of validation) {
    test(`blocks checkout when ${v.missing} is missing @regression`, async ({ checkoutPage, page }) => {
      await checkoutPage.fillInfo(v.info);
      await expect(checkoutPage.error).toContainText(v.error);
      await expect(page).toHaveURL(/checkout-step-one\.html/);
    });
  }

  test('cancel on overview returns to inventory and keeps the cart @regression', async ({ checkoutPage, inventoryPage, page }) => {
    await checkoutPage.fillInfo(SHOPPER);
    await page.getByTestId('cancel').click();
    await expect(page).toHaveURL(/inventory\.html/);
    await inventoryPage.expectBadge(ITEMS.length);
  });
});
