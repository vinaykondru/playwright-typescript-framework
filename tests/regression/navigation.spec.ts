import { expect, test } from '@fixtures/test';

const socialLinks = [
  { name: 'X', url: 'https://x.com/saucelabs' },
  { name: 'Facebook', url: 'https://www.facebook.com/saucelabs' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/sauce-labs/' },
];

test.describe('Menu', { tag: '@regression' }, () => {
  test('opens and closes', async ({ inventoryPage }) => {
    const { menu } = inventoryPage;
    await inventoryPage.goto();
    await menu.open();
    await expect(menu.logoutLink).toBeVisible();
    await menu.close();
    await expect(menu.logoutLink).toBeHidden();
  });

  test('All Items leads from the cart to the products', async ({ cartPage, inventoryPage }) => {
    await cartPage.goto();
    await cartPage.menu.goToAllItems();
    await inventoryPage.expectLoaded();
  });

  test('About points to the company site', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.menu.about).toHaveAttribute('href', 'https://saucelabs.com/');
  });
});

test.describe('Footer', { tag: '@regression' }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  for (const { name, url } of socialLinks) {
    test(`${name} link opens the right profile in a new tab`, async ({ inventoryPage }) => {
      const link = inventoryPage.footer.socialLink(name);
      await expect(link).toHaveAttribute('href', url);
      await expect(link).toHaveAttribute('target', '_blank');
    });
  }

  test('shows the copyright notice', async ({ inventoryPage }) => {
    await expect(inventoryPage.footer.copyright).toContainText('Sauce Labs. All Rights Reserved.');
  });
});
