import { expect, type Locator, type Page } from '@playwright/test';
import { routes } from '@data/routes';
import { BasePage } from './base.page';

export class ProductPage extends BasePage {
  readonly name: Locator;
  readonly description: Locator;
  readonly price: Locator;
  readonly addButton: Locator;
  readonly removeButton: Locator;
  readonly backButton: Locator;

  constructor(page: Page) {
    super(page);
    this.name = page.getByTestId('inventory-item-name');
    this.description = page.getByTestId('inventory-item-desc');
    this.price = page.getByTestId('inventory-item-price');
    this.addButton = page.getByRole('button', { name: 'Add to cart' });
    this.removeButton = page.getByRole('button', { name: 'Remove' });
    this.backButton = page.getByTestId('back-to-products');
  }

  async goto(id: number): Promise<void> {
    await this.page.goto(routes.product(id));
    await this.expectLoaded();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.backButton).toBeVisible();
    await expect(this.name).toBeVisible();
  }
}
