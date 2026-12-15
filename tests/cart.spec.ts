import { expect, test, type Locator } from '@playwright/test';
import { CartPage } from '../pages/cart.page';
import { InventoryPage } from '../pages/inventory.page';

test.describe('Shopping Cart - HU-03', () => {
  let inventoryPage: InventoryPage;

  async function expectCartBadgeCount(badge: Locator, count: number): Promise<void> {
    if (count === 0) {
      await expect(badge).toHaveCount(0);
      return;
    }

    await expect(badge).toHaveText(String(count));
  }

  test.beforeEach(async ({ page }) => {
    inventoryPage = new InventoryPage(page);
    await inventoryPage.goto();
    await expect(inventoryPage.title).toBeVisible();
    await expect(inventoryPage.productItems.first()).toBeVisible();
  });

  test('Agrega varios productos y actualiza el contador @smoke', async () => {
    const productNames = await inventoryPage.getAvailableProducts(2);

    for (const [index, productName] of productNames.entries()) {
      await inventoryPage.addProductToCart(productName);
      await expect(inventoryPage.cartBadge).toHaveText(String(index + 1));
    }
  });

  test('Elimina un producto desde el catálogo y sincroniza el carrito @regression', async ({
    page,
  }) => {
    const products = await inventoryPage.getAvailableProducts(1, 2);
    const [productToRemove, ...remainingProducts] = products;

    if (!productToRemove) {
      throw new Error('No product is available to remove from the inventory.');
    }

    for (const productName of products) {
      await inventoryPage.addProductToCart(productName);
    }

    await inventoryPage.removeProductFromCart(productToRemove);
    await expectCartBadgeCount(inventoryPage.cartBadge, remainingProducts.length);

    await inventoryPage.openCart();
    const cartPage = new CartPage(page);
    await expect(cartPage.title).toBeVisible();
    await expect(cartPage.cartItems).toHaveCount(remainingProducts.length);
    expect(await cartPage.getCartItemNames()).toEqual(remainingProducts);
  });

  test('Elimina un producto desde el carrito y sincroniza el contador @regression', async ({
    page,
  }) => {
    const products = await inventoryPage.getAvailableProducts(1, 2);
    const [productToRemove, ...remainingProducts] = products;

    if (!productToRemove) {
      throw new Error('No product is available to remove from the cart.');
    }

    for (const productName of products) {
      await inventoryPage.addProductToCart(productName);
    }

    await inventoryPage.openCart();

    const cartPage = new CartPage(page);
    await expect(cartPage.title).toBeVisible();
    await cartPage.removeProductFromCart(productToRemove);

    await expect(cartPage.cartItems).toHaveCount(remainingProducts.length);
    await expectCartBadgeCount(cartPage.cartBadge, remainingProducts.length);
    expect(await cartPage.getCartItemNames()).toEqual(remainingProducts);
  });

  test('Conserva los productos al refrescar el carrito @regression', async ({ page }) => {
    const expectedProducts = await inventoryPage.getAvailableProducts(1, 2);

    for (const productName of expectedProducts) {
      await inventoryPage.addProductToCart(productName);
    }

    await inventoryPage.openCart();
    const cartPage = new CartPage(page);
    await expect(cartPage.title).toBeVisible();
    await page.reload();

    await expect(cartPage.cartItems).toHaveCount(expectedProducts.length);
    await expect(cartPage.cartBadge).toHaveText(String(expectedProducts.length));
    expect(await cartPage.getCartItemNames()).toEqual(expectedProducts);
  });

  test('Conserva los productos al cambiar entre inventario y carrito @regression', async ({
    page,
  }) => {
    const expectedProducts = await inventoryPage.getAvailableProducts(1, 2);

    for (const productName of expectedProducts) {
      await inventoryPage.addProductToCart(productName);
    }

    await inventoryPage.openCart();
    const cartPage = new CartPage(page);
    await expect(cartPage.title).toBeVisible();
    await cartPage.continueShopping();

    await expect(inventoryPage.title).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText(String(expectedProducts.length));
    await inventoryPage.openCart();

    await expect(cartPage.cartItems).toHaveCount(expectedProducts.length);
    expect(await cartPage.getCartItemNames()).toEqual(expectedProducts);
  });
});
