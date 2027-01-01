import { allProducts, products } from '@data/products';
import { expect, test } from '@fixtures/test';

const NAMES_A_TO_Z = [
  'Sauce Labs Backpack',
  'Sauce Labs Bike Light',
  'Sauce Labs Bolt T-Shirt',
  'Sauce Labs Fleece Jacket',
  'Sauce Labs Onesie',
  'Test.allTheThings() T-Shirt (Red)',
];

test.describe('Sorting', { tag: '@regression' }, () => {
  test.beforeEach(async ({ inventoryPage }) => {
    await inventoryPage.goto();
  });

  test('products start in name order, A to Z', async ({ inventoryPage }) => {
    await expect(inventoryPage.sortSelect).toHaveValue('az');
    await expect(inventoryPage.names).toHaveText(NAMES_A_TO_Z);
  });

  test('sorts by name, Z to A', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('za');
    await expect(inventoryPage.names).toHaveText(NAMES_A_TO_Z.toReversed());
  });

  test('sorts by price, high to low', async ({ inventoryPage }) => {
    await inventoryPage.sortBy('hilo');
    await expect(inventoryPage.prices).toHaveText([
      '$49.99',
      '$29.99',
      '$15.99',
      '$15.99',
      '$9.99',
      '$7.99',
    ]);
  });

  test('keeps products in the cart after re-sorting', async ({ inventoryPage }) => {
    await inventoryPage.addToCart(products.onesie);
    await inventoryPage.sortBy('hilo');
    await expect(inventoryPage.removeButton(products.onesie)).toBeVisible();
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });
});

test.describe('Product details', { tag: '@regression' }, () => {
  for (const product of allProducts) {
    test(`${product.name} shows the right details`, async ({ productPage }) => {
      await productPage.goto(product.id);
      await expect(productPage.name).toHaveText(product.name);
      await expect(productPage.price).toHaveText(`$${product.price}`);
      await expect(productPage.description).toContainText(product.description);
    });
  }

  test('unknown product shows a not-found message', async ({ productPage }) => {
    await productPage.goto(999);
    await expect(productPage.name).toHaveText('ITEM NOT FOUND');
  });

  test('Back returns to the product list', async ({ productPage, inventoryPage }) => {
    await productPage.goto(products.backpack.id);
    await productPage.backButton.click();
    await inventoryPage.expectLoaded();
  });
});

test.describe('Product images', { tag: '@regression' }, () => {
  test('each product has its own image, and all of them load', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.images).toHaveCount(allProducts.length);

    const sources = new Set<string | null>();
    for (const image of await inventoryPage.images.all()) {
      await expect(image).not.toHaveJSProperty('naturalWidth', 0);
      sources.add(await image.getAttribute('src'));
    }
    expect(sources.size).toBe(allProducts.length);
  });
});
