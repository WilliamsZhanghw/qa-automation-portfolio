import { test, expect, loggedOut } from '../fixtures/test';
import { USERS } from '../data/users';

test.use(loggedOut);

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and land on Products @smoke', async ({ loginPage, inventoryPage, page }) => {
    await loginPage.login(USERS.standard);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(inventoryPage.title).toHaveText('Products');
    await expect(inventoryPage.items).toHaveCount(6);
  });

  const negatives = [
    { name: 'locked out user', user: USERS.lockedOut, pass: undefined, error: 'Sorry, this user has been locked out.' },
    { name: 'empty username', user: '', pass: undefined, error: 'Username is required' },
    { name: 'empty password', user: USERS.standard, pass: '', error: 'Password is required' },
    { name: 'wrong password', user: USERS.standard, pass: 'nope', error: 'Username and password do not match' },
    { name: 'unknown user', user: 'ghost_user', pass: undefined, error: 'Username and password do not match' },
  ];

  for (const c of negatives) {
    test(`rejects ${c.name} @regression`, async ({ loginPage, page }) => {
      await loginPage.login(c.user, c.pass);
      await loginPage.expectError(c.error);
      await expect(page).not.toHaveURL(/inventory\.html/);
    });
  }

  test('protected page redirects to login when not signed in @regression', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');
    await loginPage.expectError("You can only access '/inventory.html' when you are logged in.");
  });

  test('performance_glitch_user still logs in within 10s @regression', async ({ loginPage, page }) => {
    test.slow(); // this user is deliberately throttled (~5s) by the site
    const started = Date.now();
    await loginPage.login(USERS.performanceGlitch);
    await expect(page).toHaveURL(/inventory\.html/, { timeout: 15_000 });
    const elapsed = Date.now() - started;
    test.info().annotations.push({ type: 'login-ms', description: String(elapsed) });
    expect(elapsed, `login took ${elapsed}ms`).toBeLessThan(10_000);
  });
});
