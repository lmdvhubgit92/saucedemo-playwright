import { type Locator, type Page } from '@playwright/test';

type InventorySortOption =
  | 'Name (A to Z)'
  | 'Name (Z to A)'
  | 'Price (low to high)'
  | 'Price (high to low)';

export class InventoryPage {
  readonly title: Locator;
  readonly sortDropdown: Locator;
  readonly productItems: Locator;
  readonly productNames: Locator;
  readonly productPrices: Locator;
  readonly cartButton: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByText('Products', { exact: true });
    this.sortDropdown = page.getByRole('combobox', { name: 'Sort products' });
    this.productItems = page.locator('[data-test="inventory-item"]');
    this.productNames = this.productItems.locator('[data-test="inventory-item-name"]');
    this.productPrices = this.productItems.locator('[data-test="inventory-item-price"]');
    this.cartButton = page.getByRole('button', { name: /^Cart/ });
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/inventory.html');
  }

  async sortBy(option: InventorySortOption): Promise<void> {
    await this.sortDropdown.selectOption({ label: option });
  }

  async getSelectedSortOption(): Promise<string> {
    const selectedOption = await this.sortDropdown.locator('option:checked').textContent();

    if (!selectedOption?.trim()) {
      throw new Error('Unable to read the selected inventory sort option.');
    }

    return selectedOption.trim();
  }

  async getProductNames(): Promise<string[]> {
    const names = await this.productNames.allTextContents();
    return names.map((name) => name.trim());
  }

  async getProductPrices(): Promise<number[]> {
    const prices = await this.productPrices.allTextContents();
    return prices.map((priceText) => {
      const match = /^\$(\d+(?:\.\d{1,2})?)$/.exec(priceText.trim());

      if (!match) {
        throw new Error(`Unable to parse product price: ${priceText}`);
      }

      return Number(match[1]);
    });
  }

  async openCart(): Promise<void> {
    await this.cartButton.click();
  }

  async openProductDetails(productName: string): Promise<void> {
    await this.productCard(productName)
      .getByText(productName, { exact: true })
      .click();
  }

  async addProductToCart(productName: string): Promise<void> {
    await this.productCard(productName)
      .getByRole('button', { name: 'Add to cart' })
      .click();
  }

  async removeProductFromCart(productName: string): Promise<void> {
    await this.productCard(productName)
      .getByRole('button', { name: 'Remove' })
      .click();
  }

  private productCard(productName: string): Locator {
    return this.productItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }
}
