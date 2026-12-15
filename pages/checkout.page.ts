import { type Locator, type Page } from '@playwright/test';
import { parsePrice } from './price.utils';

export class CheckoutPage {
  readonly title: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly errorMessage: Locator;
  readonly cancelButton: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly checkoutItems: Locator;
  readonly checkoutItemNames: Locator;
  readonly checkoutItemQuantities: Locator;
  readonly checkoutItemPrices: Locator;
  readonly subtotalLabel: Locator;
  readonly taxLabel: Locator;
  readonly totalLabel: Locator;

  constructor(private readonly page: Page) {
    this.title = page.locator('[data-test="title"]');
    this.firstNameInput = page.getByRole('textbox', { name: 'First Name' });
    this.lastNameInput = page.getByRole('textbox', { name: 'Last Name' });
    this.postalCodeInput = page.getByRole('textbox', { name: 'Zip/Postal Code' });
    this.errorMessage = page.getByRole('alert');
    this.cancelButton = page.getByRole('button', { name: 'Cancel' });
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.checkoutItems = page.locator(
      '[data-test="checkout-summary-container"] [data-test="inventory-item"]',
    );
    this.checkoutItemNames = this.checkoutItems.locator('[data-test="inventory-item-name"]');
    this.checkoutItemQuantities = this.checkoutItems.locator('[data-test="item-quantity"]');
    this.checkoutItemPrices = this.checkoutItems.locator('[data-test="inventory-item-price"]');
    this.subtotalLabel = page.locator('[data-test="subtotal-label"]');
    this.taxLabel = page.locator('[data-test="tax-label"]');
    this.totalLabel = page.locator('[data-test="total-label"]');
  }

  async fillInformation(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
  }

  async continueToOverview(): Promise<void> {
    await this.continueButton.click();
  }

  async cancel(): Promise<void> {
    await this.cancelButton.click();
  }

  async finish(): Promise<void> {
    await this.finishButton.click();
  }

  async getItemNames(): Promise<string[]> {
    const names = await this.checkoutItemNames.allTextContents();
    return names.map((name) => name.trim());
  }

  async getItemQuantities(): Promise<number[]> {
    const quantities = await this.checkoutItemQuantities.allTextContents();
    return quantities.map((quantityText) => {
      const quantity = Number(quantityText.trim());

      if (!Number.isInteger(quantity) || quantity < 1) {
        throw new Error(`Unable to parse checkout item quantity: ${quantityText}`);
      }

      return quantity;
    });
  }

  async getItemPrices(): Promise<number[]> {
    const prices = await this.checkoutItemPrices.allTextContents();
    return prices.map(parsePrice);
  }

  async getSubtotal(): Promise<number> {
    return this.getAmount(this.subtotalLabel, 'item subtotal');
  }

  async getTax(): Promise<number> {
    return this.getAmount(this.taxLabel, 'tax');
  }

  async getTotal(): Promise<number> {
    return this.getAmount(this.totalLabel, 'order total');
  }

  private async getAmount(locator: Locator, label: string): Promise<number> {
    const text = await locator.textContent();
    const amount = text?.match(/\$\d+(?:\.\d{1,2})?/);

    if (!amount) {
      throw new Error(`Unable to parse ${label} from checkout: ${text ?? ''}`);
    }

    return parsePrice(amount[0]);
  }
}
