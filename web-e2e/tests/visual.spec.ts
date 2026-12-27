import { test, expect } from '../fixtures/test';

/**
 * Visual baselines are OS- and browser-specific. We keep one committed baseline:
 * Desktop Chrome on macOS (developer machine). On any other OS (e.g. Linux CI) the test is skipped
 * unless VISUAL=1, in which case run `npx playwright test visual --update-snapshots`
 * once in the CI image to create Linux baselines.
 */
test.describe('Visual regression', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'baseline kept for Chromium only');
  test.skip(process.platform !== 'darwin' && !process.env.VISUAL, 'baseline is macOS-only; set VISUAL=1 after creating baselines for this OS');

  test('inventory page matches baseline @regression', async ({ inventoryPage, page }, testInfo) => {
    test.skip(testInfo.project.name !== 'chromium', 'desktop chromium only');
    await inventoryPage.goto();
    await expect(page).toHaveScreenshot('inventory.png', {
      fullPage: true,
      animations: 'disabled',
      mask: [inventoryPage.cartBadge],
      maxDiffPixelRatio: 0.01,
    });
  });
});
