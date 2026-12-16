import { expect, test } from '@playwright/test';
import { InventoryPage } from '../pages/inventory.page';

test.describe('Authentication - HU-01', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    inventoryPage = new InventoryPage(page);
    await inventoryPage.goto();
    await expect(inventoryPage.title).toBeVisible();
  });

  test('Cierra sesión desde el menú lateral @regression', async ({ page }) => {
    await inventoryPage.logout();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();

    await page.goto('/inventory.html');
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole('button', { name: 'Login' })).toBeVisible();
  });
});
