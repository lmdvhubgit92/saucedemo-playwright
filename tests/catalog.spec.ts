import { expect, test } from '@playwright/test';
import { InventoryPage } from '../pages/inventory.page';

test.describe('Catalog - HU-02', () => {
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    inventoryPage = new InventoryPage(page);
    await inventoryPage.goto();
    await expect(inventoryPage.title).toBeVisible();
  });

  test('Ordena productos por precio de menor a mayor @regression', async () => {
    const sortOption = 'Price (low to high)';
    await inventoryPage.sortBy(sortOption);

    const prices = await inventoryPage.getProductPrices();
    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual([...prices].sort((first, second) => first - second));
  });

  test('Ordena productos por precio de mayor a menor @regression', async () => {
    const sortOption = 'Price (high to low)';
    await inventoryPage.sortBy(sortOption);

    const prices = await inventoryPage.getProductPrices();
    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual([...prices].sort((first, second) => second - first));
  });

  test('Ordena productos por nombre de A a Z @regression', async () => {
    const sortOption = 'Name (A to Z)';
    await inventoryPage.sortBy(sortOption);

    const names = await inventoryPage.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    expect(names).toEqual([...names].sort((first, second) => first.localeCompare(second)));
  });

  test('Ordena productos por nombre de Z a A @regression', async () => {
    const sortOption = 'Name (Z to A)';
    await inventoryPage.sortBy(sortOption);

    const names = await inventoryPage.getProductNames();
    expect(names.length).toBeGreaterThan(0);
    expect(names).toEqual([...names].sort((first, second) => second.localeCompare(first)));
  });
});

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
