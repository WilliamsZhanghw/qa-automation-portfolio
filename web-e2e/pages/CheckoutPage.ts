import { expect, type Locator, type Page } from '@playwright/test';

const money = (text: string) => Number(text.replace(/[^0-9.]/g, ''));

export class CheckoutPage {
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly error: Locator;
  readonly itemPrices: Locator;
  readonly subtotal: Locator;
  readonly tax: Locator;
  readonly total: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;

  constructor(readonly page: Page) {
    this.firstName = page.getByTestId('firstName');
    this.lastName = page.getByTestId('lastName');
    this.postalCode = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.error = page.getByTestId('error');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
    this.completeHeader = page.getByTestId('complete-header');
  }

  async fillInfo(info: { firstName?: string; lastName?: string; postalCode?: string }) {
    if (info.firstName) await this.firstName.fill(info.firstName);
    if (info.lastName) await this.lastName.fill(info.lastName);
    if (info.postalCode) await this.postalCode.fill(info.postalCode);
    await this.continueButton.click();
  }

  /** Reads the overview numbers. allInnerTexts() does not auto-wait, so wait for the totals first. */
  async summary() {
    await expect(this.total).toBeVisible();
    await expect(this.itemPrices.first()).toBeVisible();
    const prices = (await this.itemPrices.allInnerTexts()).map(money);
    return {
      prices,
      subtotal: money(await this.subtotal.innerText()),
      tax: money(await this.tax.innerText()),
      total: money(await this.total.innerText()),
    };
  }

  async finish() {
    await this.finishButton.click();
    await expect(this.completeHeader).toHaveText('Thank you for your order!');
  }
}
