import { products } from '@data/products';
import { expect, test } from '@fixtures/test';

// The demo site ships users with deliberate faults. These tests show how the
// `role` option reuses a separate saved login for each kind of user.

test.describe('Slow user', { tag: '@regression' }, () => {
  test.use({ role: 'slow' });

  test('can still reach the products', async ({ inventoryPage }) => {
    test.slow();
    await inventoryPage.goto();
    await expect(inventoryPage.item(products.backpack)).toBeVisible();
  });
});

test.describe('Problem user', { tag: '@regression' }, () => {
  test.use({ role: 'problem' });

  test('sees the same placeholder image on every product', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    const sources = await inventoryPage.images.evaluateAll((images) =>
      images.map((image) => image.getAttribute('src')),
    );
    expect(new Set(sources).size).toBe(1);
  });
});
