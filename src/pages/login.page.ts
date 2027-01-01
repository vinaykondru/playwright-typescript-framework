import { expect, type Locator, type Page } from '@playwright/test';
import { routes } from '@data/routes';
import type { Credentials } from '@data/users';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;
  readonly dismissErrorButton: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByTestId('username');
    this.password = page.getByTestId('password');
    this.submit = page.getByTestId('login-button');
    this.error = page.getByTestId('error');
    this.dismissErrorButton = page.getByTestId('error-button');
  }

  async goto(): Promise<void> {
    await this.page.goto(routes.login);
  }

  async login({ username, password }: Credentials): Promise<void> {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }

  async expectLoaded(): Promise<void> {
    await expect(this.submit).toBeVisible();
  }
}
