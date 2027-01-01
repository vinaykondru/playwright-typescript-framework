import { test as base } from '@playwright/test';
import type { Product } from '@data/products';
import type { UserRole } from '@data/users';
import { CartPage } from '@pages/cart.page';
import { CheckoutCompletePage } from '@pages/checkout-complete.page';
import { CheckoutInformationPage } from '@pages/checkout-information.page';
import { CheckoutOverviewPage } from '@pages/checkout-overview.page';
import { InventoryPage } from '@pages/inventory.page';
import { LoginPage } from '@pages/login.page';
import { ProductPage } from '@pages/product.page';
import { env } from '@config/environments';
import { SessionManager } from './session-manager';

interface Options {
  /** Who the test runs as. `guest` starts logged out. */
  role: UserRole | 'guest';
  /**
   * Products already in the cart when the test starts. An object, because
   * `test.use` misreads a bare array of two or more items as [value, options].
   */
  cart: { products: readonly Product[] };
}

interface Pages {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  productPage: ProductPage;
  cartPage: CartPage;
  checkoutInformationPage: CheckoutInformationPage;
  checkoutOverviewPage: CheckoutOverviewPage;
  checkoutCompletePage: CheckoutCompletePage;
}

interface WorkerFixtures {
  sessions: SessionManager;
}

export const test = base.extend<Options & Pages, WorkerFixtures>({
  role: ['standard', { option: true }],
  cart: [{ products: [] }, { option: true }],

  sessions: [
    async ({ browser, playwright }, use, workerInfo) => {
      const { baseURL, testIdAttribute } = workerInfo.project.use;
      // Playwright applies this setting when a test's context is created, which
      // is after the first login of a worker. Without this line that login fails.
      playwright.selectors.setTestIdAttribute(testIdAttribute ?? 'data-testid');
      await use(new SessionManager(browser, baseURL ?? env.baseURL));
    },
    { scope: 'worker' },
  ],

  // Every test's browser context starts from this state: logged in, cart filled.
  storageState: async ({ role, cart, sessions, baseURL }, use) => {
    const session = role === 'guest' ? { cookies: [], origins: [] } : await sessions.get(role);
    // The site keeps the cart in local storage as a list of product ids.
    const cartStorage = {
      origin: new URL(baseURL ?? env.baseURL).origin,
      localStorage: [
        { name: 'cart-contents', value: JSON.stringify(cart.products.map(({ id }) => id)) },
      ],
    };
    await use({ cookies: session.cookies, origins: cart.products.length > 0 ? [cartStorage] : [] });
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  inventoryPage: async ({ page }, use) => use(new InventoryPage(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutInformationPage: async ({ page }, use) => use(new CheckoutInformationPage(page)),
  checkoutOverviewPage: async ({ page }, use) => use(new CheckoutOverviewPage(page)),
  checkoutCompletePage: async ({ page }, use) => use(new CheckoutCompletePage(page)),
});

export { expect } from '@playwright/test';
