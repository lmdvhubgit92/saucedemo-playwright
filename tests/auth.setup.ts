import { expect, test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';

function getRequiredEnv(name: 'STANDARD_USER' | 'SAUCE_PASSWORD'): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

test('authenticate standard user', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login(getRequiredEnv('STANDARD_USER'), getRequiredEnv('SAUCE_PASSWORD'));

  await expect(page).toHaveURL(/\/inventory\.html(?:[?#].*)?$/);
  await page.context().storageState({ path: '.auth/standard-user.json' });
});
