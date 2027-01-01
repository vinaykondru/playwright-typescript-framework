import { users } from '@data/users';
import { expect, test } from '@fixtures/test';

const NO_MATCH = 'Username and password do not match any user in this service';
const { username, password } = users.standard;

const rejectedLogins = [
  { title: 'no username or password', username: '', password: '', error: 'Username is required' },
  { title: 'no username', username: '', password, error: 'Username is required' },
  { title: 'no password', username, password: '', error: 'Password is required' },
  { title: 'a wrong password', username, password: 'wrong_password', error: NO_MATCH },
  { title: 'an unknown username', username: 'nobody', password, error: NO_MATCH },
  { title: 'a username in capitals', username: 'STANDARD_USER', password, error: NO_MATCH },
  { title: 'a trailing space', username: `${username} `, password, error: NO_MATCH },
  { title: 'a SQL injection string', username: "' OR '1'='1", password, error: NO_MATCH },
];

test.describe('Login form', { tag: '@regression' }, () => {
  test.use({ role: 'guest' });

  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  for (const { title, error, ...credentials } of rejectedLogins) {
    test(`rejects ${title}`, async ({ loginPage }) => {
      await loginPage.login(credentials);
      await expect(loginPage.error).toContainText(error);
      await loginPage.expectLoaded();
    });
  }

  test('error message can be dismissed', async ({ loginPage }) => {
    await loginPage.submit.click();
    await expect(loginPage.error).toBeVisible();
    await loginPage.dismissErrorButton.click();
    await expect(loginPage.error).toBeHidden();
  });

  test('user can log in after a failed attempt', async ({ loginPage, inventoryPage }) => {
    await loginPage.login({ username, password: 'wrong_password' });
    await expect(loginPage.error).toBeVisible();
    await loginPage.login(users.standard);
    await inventoryPage.expectLoaded();
  });

  test('Enter key submits the form', async ({ loginPage, inventoryPage }) => {
    await loginPage.username.fill(username);
    await loginPage.password.fill(password);
    await loginPage.password.press('Enter');
    await inventoryPage.expectLoaded();
  });

  test('password is masked', async ({ loginPage }) => {
    await expect(loginPage.password).toHaveAttribute('type', 'password');
  });
});
