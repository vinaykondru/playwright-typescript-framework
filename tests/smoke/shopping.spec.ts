import { allProducts, products } from '@data/products';
import { expect, test } from '@fixtures/test';

test.describe('Catalog', { tag: '@smoke' }, () => {
  test('lists every product', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await expect(inventoryPage.items).toHaveCount(allProducts.length);
  });

  test('opens a product from the list', async ({ inventoryPage, productPage }) => {
    await inventoryPage.goto();
    await inventoryPage.openProduct(products.backpack);
    await productPage.expectLoaded();
    await expect(productPage.name).toHaveText(products.backpack.name);
  });

  test('sorts by price, low to high', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.sortBy('lohi');
    await expect(inventoryPage.prices).toHaveText([
      '$7.99',
      '$9.99',
      '$15.99',
      '$15.99',
      '$29.99',
      '$49.99',
    ]);
  });
});

test.describe('Cart', { tag: '@smoke' }, () => {
  test('product added from the list appears in the cart', async ({ inventoryPage, cartPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(products.backpack);
    await expect(inventoryPage.header.cartBadge).toHaveText('1');

    await inventoryPage.header.openCart();
    await cartPage.expectLoaded();
    await expect(cartPage.itemNames).toHaveText([products.backpack.name]);
  });

  test.describe('with a product in it', () => {
    test.use({ cart: { products: [products.backpack] } });

    test('product can be removed', async ({ cartPage }) => {
      await cartPage.goto();
      await cartPage.remove(products.backpack);
      await expect(cartPage.items).toHaveCount(0);
      await expect(cartPage.header.cartBadge).toBeHidden();
    });
  });
});
