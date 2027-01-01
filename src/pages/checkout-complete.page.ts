import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './base.page';

export class CheckoutCompletePage extends BasePage {
  readonly heading: Locator;
  readonly backHomeButton: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByTestId('complete-header');
    this.backHomeButton = page.getByTestId('back-to-products');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.header.title).toHaveText('Checkout: Complete!');
    await expect(this.heading).toHaveText('Thank you for your order!');
  }
}
