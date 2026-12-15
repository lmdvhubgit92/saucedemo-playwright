import { type Locator, type Page } from '@playwright/test';
import { parsePrice } from './price.utils';

export class CartPage {
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly cartItemNames: Locator;
  readonly cartItemQuantities: Locator;
  readonly cartItemPrices: Locator;
  readonly cartBadge: Locator;
  readonly continueShoppingButton: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByText('Your Cart', { exact: true });
    this.cartItems = page.locator('[data-test="cart-list"] [data-test="inventory-item"]');
    this.cartItemNames = this.cartItems.locator('[data-test="inventory-item-name"]');
    this.cartItemQuantities = this.cartItems.locator('[data-test="item-quantity"]');
    this.cartItemPrices = this.cartItems.locator('[data-test="inventory-item-price"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.continueShoppingButton = page.getByRole('button', { name: 'Continue Shopping' });
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/cart.html');
  }

  async getCartItemNames(): Promise<string[]> {
    const names = await this.cartItemNames.allTextContents();
    return names.map((name) => name.trim());
  }

  async getCartItemQuantities(): Promise<number[]> {
    const quantities = await this.cartItemQuantities.allTextContents();
    return quantities.map((quantityText) => {
      const quantity = Number(quantityText.trim());

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error(`Unable to parse cart item quantity: ${quantityText}`);
      }

      return quantity;
    });
  }

  async getCartItemPrices(): Promise<number[]> {
    const prices = await this.cartItemPrices.allTextContents();
    return prices.map(parsePrice);
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.cartItem(productName)
      .getByRole('button', { name: 'Remove' })
      .click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }

  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }

  private cartItem(productName: string): Locator {
    return this.cartItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }
}
