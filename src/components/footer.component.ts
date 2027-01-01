import type { Locator, Page } from '@playwright/test';

export class Footer {
  readonly copyright: Locator;
  private readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByTestId('footer');
    this.copyright = page.getByTestId('footer-copy');
  }

  socialLink(name: string): Locator {
    return this.root.getByRole('link', { name, exact: true });
  }
}
