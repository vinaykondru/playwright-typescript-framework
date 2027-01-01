import type { Page } from '@playwright/test';
import { Footer } from '@components/footer.component';
import { Header } from '@components/header.component';
import { Menu } from '@components/menu.component';

/** Shared by every page behind the login. */
export abstract class BasePage {
  readonly header: Header;
  readonly menu: Menu;
  readonly footer: Footer;

  constructor(protected readonly page: Page) {
    this.header = new Header(page);
    this.menu = new Menu(page);
    this.footer = new Footer(page);
  }

  /** Asserts that the browser is on this page and it has rendered. */
  abstract expectLoaded(): Promise<void>;
}
