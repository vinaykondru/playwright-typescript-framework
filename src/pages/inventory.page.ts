import { expect, type Locator, type Page } from '@playwright/test';
import type { Product } from '@data/products';
import { routes } from '@data/routes';
import { BasePage } from './base.page';

export type SortOption = 'az' | 'za' | 'lohi' | 'hilo';

export class InventoryPage extends BasePage {
  readonly items: Locator;
  readonly names: Locator;
  readonly prices: Locator;
  readonly images: Locator;
  readonly sortSelect: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.names = page.getByTestId('inventory-item-name');
    this.prices = page.getByTestId('inventory-item-price');
    this.images = this.items.getByRole('img');
    this.sortSelect = page.getByTestId('product-sort-container');
  }

  async goto(): Promise<void> {
    await this.page.goto(routes.inventory);
    await this.expectLoaded();
  }

  item(product: Product): Locator {
    return this.items.filter({ has: this.page.getByText(product.name, { exact: true }) });
  }

  addButton(product: Product): Locator {
    return this.item(product).getByRole('button', { name: 'Add to cart' });
  }

  removeButton(product: Product): Locator {
    return this.item(product).getByRole('button', { name: 'Remove' });
  }

  async addToCart(...products: readonly Product[]): Promise<void> {
    for (const product of products) {
      await this.addButton(product).click();
      await expect(this.removeButton(product)).toBeVisible();
    }
  }

  async openProduct(product: Product): Promise<void> {
    await this.names.getByText(product.name, { exact: true }).click();
  }

  async sortBy(option: SortOption): Promise<void> {
    await this.sortSelect.selectOption(option);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.header.title).toHaveText('Products');
    await expect(this.items.first()).toBeVisible();
  }
}
