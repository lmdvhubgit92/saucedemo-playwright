import { expect, test } from '@playwright/test';
import { LoginPage } from '../pages/login.page';

function requiredEnv(name: 'STANDARD_USER' | 'SAUCE_PASSWORD' | 'LOCKED_OUT_USER'): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

test.describe('Authentication - HU-01', () => {
  let loginPage: LoginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
  });

  test('Login exitoso @smoke', async ({ page }) => {
    await loginPage.login(requiredEnv('STANDARD_USER'), requiredEnv('SAUCE_PASSWORD'));

    await expect(page).toHaveURL(/\/inventory\.html(?:[?#].*)?$/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });

  test('Login fallido con contraseña incorrecta @regression', async () => {
    await loginPage.login(requiredEnv('STANDARD_USER'), 'wrong_password');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      'Epic sadface: Username and password do not match any user in this service',
    );
  });

  test('Login fallido con username vacío @regression', async () => {
    await loginPage.login('', requiredEnv('SAUCE_PASSWORD'));

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Epic sadface: Username is required');
  });

  test('Login fallido con password vacío @regression', async () => {
    await loginPage.login(requiredEnv('STANDARD_USER'), '');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Epic sadface: Password is required');
  });

  test('Login fallido con username y password vacíos @regression', async () => {
    await loginPage.login('', '');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Epic sadface: Username is required');
  });

  test('Login fallido con usuario bloqueado @regression', async () => {
    await loginPage.login(requiredEnv('LOCKED_OUT_USER'), requiredEnv('SAUCE_PASSWORD'));

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      'Epic sadface: Sorry, this user has been locked out.',
    );
  });

  test('Acceso directo a inventario sin sesión activa @regression', async ({ page }) => {
    await page.goto('/inventory.html');

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in.",
    );
  });
});
