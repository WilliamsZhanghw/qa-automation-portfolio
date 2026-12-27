import { expect, type Locator, type Page } from '@playwright/test';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemImages: Locator;
  readonly sortSelect: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(readonly page: Page) {
    this.title = page.getByTestId('title');
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemImages = page.locator('img.inventory_item_img');
    this.sortSelect = page.getByTestId('product-sort-container');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.cartLink = page.getByTestId('shopping-cart-link');
  }

  async goto() {
    await this.page.goto('/inventory.html');
    await expect(this.title).toHaveText('Products');
  }

  async sortBy(option: SortOption) {
    await this.sortSelect.selectOption(option);
    await expect(this.sortSelect).toHaveValue(option);
  }

  async names(): Promise<string[]> {
    await expect(this.items.first()).toBeVisible();
    return this.itemNames.allInnerTexts();
  }

  async prices(): Promise<number[]> {
    await expect(this.items.first()).toBeVisible();
    const texts = await this.itemPrices.allInnerTexts();
    return texts.map((t) => Number(t.replace('$', '')));
  }

  /**
   * Mirrors how Swag Labs builds its data-test ids: lower-case, spaces -> "-",
   * punctuation kept. "Test.allTheThings() T-Shirt (Red)" -> "test.allthethings()-t-shirt-(red)"
   */
  static slug(name: string) {
    return name.toLowerCase().replace(/\s+/g, '-');
  }

  addButton(name: string) {
    return this.page.getByTestId(`add-to-cart-${InventoryPage.slug(name)}`);
  }

  removeButton(name: string) {
    return this.page.getByTestId(`remove-${InventoryPage.slug(name)}`);
  }

  async add(...names: string[]) {
    for (const n of names) await this.addButton(n).click();
  }

  async remove(...names: string[]) {
    for (const n of names) await this.removeButton(n).click();
  }

  async expectBadge(count: number) {
    if (count === 0) await expect(this.cartBadge).toHaveCount(0);
    else await expect(this.cartBadge).toHaveText(String(count));
  }

  async openCart() {
    await this.cartLink.click();
  }
}
