import { expect, test, type Page } from '@playwright/test';
import { CartPage } from '../pages/cart.page';
import { CheckoutPage } from '../pages/checkout.page';
import { InventoryPage } from '../pages/inventory.page';
import { requiredFieldScenarios } from '../test-data/checkout-data';

function roundCurrency(amount: number): number {
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

test.describe('Checkout - HU-04', () => {
  let inventoryPage: InventoryPage;

  async function beginCheckout(
    page: Page,
    maximumProducts = 1,
  ): Promise<{ checkoutPage: CheckoutPage; productNames: string[] }> {
    const productNames = await inventoryPage.getAvailableProducts(1, maximumProducts);

    for (const productName of productNames) {
      await inventoryPage.addProductToCart(productName);
    }

    await inventoryPage.openCart();
    const cartPage = new CartPage(page);
    await expect(cartPage.title).toBeVisible();
    await cartPage.checkout();

    const checkoutPage = new CheckoutPage(page);
    await expect(checkoutPage.title).toHaveText('Checkout: Your Information');

    return { checkoutPage, productNames };
  }

  test.beforeEach(async ({ page }) => {
    inventoryPage = new InventoryPage(page);
    await inventoryPage.goto();
    await expect(inventoryPage.title).toBeVisible();
    await expect(inventoryPage.productItems.first()).toBeVisible();
  });

  test('Completa una compra y valida el resumen de totales @smoke', async ({ page }) => {
    const { checkoutPage, productNames } = await beginCheckout(page, 2);

    await checkoutPage.fillInformation('Test', 'Customer', '12345');
    await checkoutPage.continueToOverview();
    await expect(checkoutPage.title).toHaveText('Checkout: Overview');
    expect(await checkoutPage.getItemNames()).toEqual(productNames);

    const itemPrices = await checkoutPage.getItemPrices();
    const itemQuantities = await checkoutPage.getItemQuantities();
    expect(itemPrices).toHaveLength(productNames.length);
    expect(itemQuantities).toHaveLength(itemPrices.length);

    const lineTotals = itemPrices.map((price, index) => {
      const quantity = itemQuantities[index];
      if (quantity === undefined) {
        throw new Error(`Missing quantity for checkout item at index ${index}.`);
      }

      return price * quantity;
    });
    const expectedSubtotal = roundCurrency(
      lineTotals.reduce((subtotal, lineTotal) => subtotal + lineTotal, 0),
    );
    const expectedTax = roundCurrency(expectedSubtotal * 0.08);

    expect(await checkoutPage.getSubtotal()).toBe(expectedSubtotal);
    expect(await checkoutPage.getTax()).toBe(expectedTax);
    expect(await checkoutPage.getTotal()).toBe(roundCurrency(expectedSubtotal + expectedTax));

    await checkoutPage.finish();
    await expect(checkoutPage.title).toHaveText('Checkout: Complete!');
    await expect(page.getByText('Thank you for your order!', { exact: true })).toBeVisible();
  });

  for (const scenario of requiredFieldScenarios) {
    test(`Valida que el ${scenario.field} sea obligatorio @regression`, async ({ page }) => {
      const { checkoutPage } = await beginCheckout(page);

      await checkoutPage.fillInformation(
        scenario.firstName,
        scenario.lastName,
        scenario.postalCode,
      );
      await checkoutPage.continueToOverview();

      await expect(checkoutPage.errorMessage).toBeVisible();
      await expect(checkoutPage.errorMessage).toHaveText(scenario.expectedMessage);
    });
  }
});
