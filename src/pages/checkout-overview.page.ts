import { expect, type Locator, type Page } from '@playwright/test';
import { routes } from '@data/routes';
import { parseMoney } from '@utils/money';
import { BasePage } from './base.page';

export interface OrderTotals {
  subtotal: number;
  tax: number;
  total: number;
}

export class CheckoutOverviewPage extends BasePage {
  readonly itemNames: Locator;
  readonly paymentInfo: Locator;
  readonly shippingInfo: Locator;
  readonly finishButton: Locator;
  readonly cancelButton: Locator;
  private readonly subtotal: Locator;
  private readonly tax: Locator;
  private readonly total: Locator;

  constructor(page: Page) {
    super(page);
    this.itemNames = page.getByTestId('inventory-item-name');
    this.paymentInfo = page.getByTestId('payment-info-value');
    this.shippingInfo = page.getByTestId('shipping-info-value');
    this.finishButton = page.getByTestId('finish');
    this.cancelButton = page.getByTestId('cancel');
    this.subtotal = page.getByTestId('subtotal-label');
    this.tax = page.getByTestId('tax-label');
    this.total = page.getByTestId('total-label');
  }

  async goto(): Promise<void> {
    await this.page.goto(routes.checkoutOverview);
    await this.expectLoaded();
  }

  async totals(): Promise<OrderTotals> {
    return {
      subtotal: parseMoney(await this.subtotal.innerText()),
      tax: parseMoney(await this.tax.innerText()),
      total: parseMoney(await this.total.innerText()),
    };
  }

  async expectLoaded(): Promise<void> {
    await expect(this.header.title).toHaveText('Checkout: Overview');
  }
}
