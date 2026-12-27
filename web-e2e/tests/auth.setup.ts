import { test as setup, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { USERS } from '../data/users';
import { AUTH_FILE } from '../data/paths';

setup('log in once as standard_user', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.login(USERS.standard);
  await expect(page).toHaveURL(/inventory\.html/);
  // Swag Labs keeps the session in a cookie (session-username) — save it for all projects.
  await page.context().storageState({ path: AUTH_FILE });
});
