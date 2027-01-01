import { expect, type Locator, type Page } from '@playwright/test';
import type { Product } from '@data/products';
import { routes } from '@data/routes';
import { BasePage } from './base.page';

export class CartPage extends BasePage {
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    super(page);
    this.items = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  async goto(): Promise<void> {
    await this.page.goto(routes.cart);
    await this.expectLoaded();
  }

  item(product: Product): Locator {
    return this.items.filter({ has: this.page.getByText(product.name, { exact: true }) });
  }

  async remove(product: Product): Promise<void> {
    await this.item(product).getByRole('button', { name: 'Remove' }).click();
  }

  async openProduct(product: Product): Promise<void> {
    await this.itemNames.getByText(product.name, { exact: true }).click();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.header.title).toHaveText('Your Cart');
  }
}
