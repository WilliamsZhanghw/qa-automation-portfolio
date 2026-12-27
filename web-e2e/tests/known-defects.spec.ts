import { test, expect, loggedOut } from '../fixtures/test';
import { USERS } from '../data/users';

/**
 * Swag Labs ships "problem_user" with bugs on purpose. These tests assert the
 * CORRECT behaviour and are marked test.fail(): they pass while the defect is
 * present, and the suite goes red the day the bug is fixed (so the marker gets
 * removed instead of silently hiding a real regression). This is how we track
 * known, accepted defects without muting the check.
 */
test.use(loggedOut);

test.describe('problem_user known defects', () => {
  test.beforeEach(async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(USERS.problem);
    await expect(inventoryPage.title).toHaveText('Products');
  });

  test('every product shows its own image @regression', async ({ inventoryPage }) => {
    // Preconditions first, so an outage or a broken locator fails loudly instead of counting as "expected".
    await expect(inventoryPage.items).toHaveCount(6);
    test.fail(true, 'KNOWN DEFECT (intentional on Swag Labs): problem_user sees the same image for every product');
    test.info().annotations.push({ type: 'known-defect', description: 'duplicate product images (by design on Swag Labs)' });
    const srcs = await inventoryPage.itemImages.evaluateAll((imgs) => imgs.map((i) => (i as HTMLImageElement).src));
    expect(new Set(srcs).size).toBe(srcs.length);
  });

  test('sorting by price low to high reorders the list @regression', async ({ inventoryPage, page }) => {
    await expect(inventoryPage.items).toHaveCount(6);
    test.fail(true, 'KNOWN DEFECT (intentional on Swag Labs): sorting does nothing for problem_user');
    test.info().annotations.push({ type: 'known-defect', description: 'sort ignored (by design on Swag Labs)' });
    page.on('dialog', (d) => d.dismiss()); // some builds pop an alert instead of sorting
    await inventoryPage.sortSelect.selectOption('lohi'); // raw select: sortBy() also asserts the value sticks
    // Poll so the test fails only because the list never reorders, not because the re-render was slow.
    await expect
      .poll(async () => { const p = await inventoryPage.prices(); return p.join() === [...p].sort((a, b) => a - b).join(); }, { timeout: 5000 })
      .toBe(true);
  });
});
