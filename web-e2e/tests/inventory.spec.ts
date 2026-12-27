import { test, expect } from '../fixtures/test';

test.describe('Inventory sorting', () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('default order is Name (A to Z) @smoke', async ({ inventoryPage }) => {
    const names = await inventoryPage.names();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });

  test('sort by name Z to A @regression', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('za');
    const names = await inventoryPage.names();
    expect(names).toEqual([...names].sort((a, b) => b.localeCompare(a)));
  });

  test('sort by price low to high @regression', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('lohi');
    const prices = await inventoryPage.prices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sort by price high to low @regression', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    const prices = await inventoryPage.prices();
    expect(prices).toEqual([...prices].sort((a, b) => b - a));
  });

  test('sort back to name A to Z after another sort @regression', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    await inventoryPage.sortBy('az');
    const names = await inventoryPage.names();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
  });
});
