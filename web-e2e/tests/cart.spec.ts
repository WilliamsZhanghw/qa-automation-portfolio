import { test, expect } from '../fixtures/test';

const BACKPACK = 'Sauce Labs Backpack';
const BIKE_LIGHT = 'Sauce Labs Bike Light';
const ONESIE = 'Sauce Labs Onesie';

test.describe('Cart', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('badge counts items as they are added and removed @smoke', async ({ inventoryPage }) => {
    await inventoryPage.expectBadge(0);
    await inventoryPage.add(BACKPACK);
    await inventoryPage.expectBadge(1);
    await inventoryPage.add(BIKE_LIGHT, ONESIE);
    await inventoryPage.expectBadge(3);
    await inventoryPage.remove(BIKE_LIGHT);
    await inventoryPage.expectBadge(2);
  });

  test('cart page lists exactly the added items @regression', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.add(BACKPACK, ONESIE);
    await inventoryPage.openCart();
    await cartPage.expectLoaded();
    expect((await cartPage.names()).sort()).toEqual([BACKPACK, ONESIE].sort());
  });

  test('removing from the cart page updates list and badge @regression', async ({ inventoryPage, cartPage, page }) => {
    await inventoryPage.add(BACKPACK, BIKE_LIGHT);
    await inventoryPage.openCart();
    await page.getByTestId('remove-sauce-labs-backpack').click();
    await expect(cartPage.items).toHaveCount(1);
    await inventoryPage.expectBadge(1);
  });

  test('cart survives a page reload @regression', async ({ inventoryPage, page }) => {
    await inventoryPage.add(BACKPACK);
    await page.reload();
    await inventoryPage.expectBadge(1);
    await expect(inventoryPage.removeButton(BACKPACK)).toBeVisible();
  });
});
