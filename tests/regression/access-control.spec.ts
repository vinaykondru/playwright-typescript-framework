import { routes } from '@data/routes';
import { users } from '@data/users';
import { expect, test } from '@fixtures/test';

const protectedPages = [
  { name: 'product list', path: routes.inventory },
  { name: 'product details', path: routes.product(4) },
  { name: 'cart', path: routes.cart },
  { name: 'checkout information', path: routes.checkoutInformation },
  { name: 'checkout overview', path: routes.checkoutOverview },
  { name: 'order confirmation', path: routes.checkoutComplete },
];

test.describe('Access without a session', { tag: '@regression' }, () => {
  test.use({ role: 'guest' });

  for (const { name, path } of protectedPages) {
    test(`${name} page redirects to login`, async ({ page, loginPage }) => {
      await page.goto(path);
      await loginPage.expectLoaded();
      await expect(loginPage.error).toContainText('when you are logged in');
    });
  }

  test('locked-out user cannot open the product list directly', async ({ page, loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut);
    await expect(loginPage.error).toBeVisible();
    await page.goto(routes.inventory);
    await loginPage.expectLoaded();
  });
});

test.describe('Session', { tag: '@regression' }, () => {
  test('survives a page reload', async ({ page, inventoryPage }) => {
    await inventoryPage.goto();
    await page.reload();
    await inventoryPage.expectLoaded();
  });

  test('ends at logout, even with the Back button', async ({ page, loginPage, inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.menu.logout();
    await loginPage.expectLoaded();
    await page.goBack();
    await expect(loginPage.error).toContainText('when you are logged in');
  });
});
