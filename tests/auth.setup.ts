import { expect, test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';

test('authenticate standard user', async ({ page }) => {
  const username = process.env.STANDARD_USER;
  const password = process.env.SAUCE_PASSWORD;

  if (!username) {
    throw new Error('Missing required environment variable: STANDARD_USER');
  }

  if (!password) {
    throw new Error('Missing required environment variable: SAUCE_PASSWORD');
  }

  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(username, password);

  await expect(page).toHaveURL(/\/inventory\.html(?:[?#].*)?$/);
  await page.context().storageState({ path: '.auth/standard-user.json' });
});