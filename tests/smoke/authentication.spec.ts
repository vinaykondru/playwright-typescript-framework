import { users } from '@data/users';
import { expect, test } from '@fixtures/test';

test.describe('Authentication', { tag: '@smoke' }, () => {
  test.use({ role: 'guest' });

  test('standard user can log in', async ({ loginPage, inventoryPage }) => {
    await loginPage.goto();
    await loginPage.login(users.standard);
    await inventoryPage.expectLoaded();
  });

  test('locked-out user is refused', async ({ loginPage }) => {
    await loginPage.goto();
    await loginPage.login(users.lockedOut);
    await expect(loginPage.error).toContainText('Sorry, this user has been locked out.');
  });
});

test.describe('Logout', { tag: '@smoke' }, () => {
  test('logged-in user can log out', async ({ loginPage, inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.menu.logout();
    await loginPage.expectLoaded();
  });
});
