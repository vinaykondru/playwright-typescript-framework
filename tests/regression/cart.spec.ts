import { allProducts, products } from '@data/products';
import { users } from '@data/users';
import { expect, test } from '@fixtures/test';

test.describe('Empty cart', { tag: '@regression' }, () => {
  test('shows no badge and no items', async ({ cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.header.cartBadge).toBeHidden();
    await expect(cartPage.items).toHaveCount(0);
  });

  test('badge counts every product added', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.addToCart(...allProducts);
    await expect(inventoryPage.header.cartBadge).toHaveText(String(allProducts.length));
  });

  test('product can be added and removed on its details page', async ({ productPage }) => {
    await productPage.goto(products.fleeceJacket.id);
    await productPage.addButton.click();
    await expect(productPage.header.cartBadge).toHaveText('1');
    await productPage.removeButton.click();
    await expect(productPage.header.cartBadge).toBeHidden();
    await expect(productPage.addButton).toBeVisible();
  });
});

test.describe('Cart with two products', { tag: '@regression' }, () => {
  test.use({ cart: { products: [products.backpack, products.onesie] } });

  test('lists quantity, name and price', async ({ cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.items).toHaveCount(2);
    for (const product of [products.backpack, products.onesie]) {
      const item = cartPage.item(product);
      await expect(item.getByTestId('item-quantity')).toHaveText('1');
      await expect(item.getByTestId('inventory-item-price')).toHaveText(`$${product.price}`);
    }
  });

  test('removing one product keeps the other', async ({ cartPage }) => {
    await cartPage.goto();
    await cartPage.remove(products.backpack);
    await expect(cartPage.itemNames).toHaveText([products.onesie.name]);
    await expect(cartPage.header.cartBadge).toHaveText('1');
  });

  test('product can be removed from the product list', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.removeButton(products.backpack).click();
    await expect(inventoryPage.addButton(products.backpack)).toBeVisible();
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });

  test('contents survive a page reload', async ({ page, cartPage }) => {
    await cartPage.goto();
    await page.reload();
    await expect(cartPage.items).toHaveCount(2);
  });

  test('contents survive logging out and back in', async ({ loginPage, inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.menu.logout();
    await loginPage.login(users.standard);
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.header.cartBadge).toHaveText('2');
  });

  test('Continue Shopping returns to the product list', async ({ cartPage, inventoryPage }) => {
    await cartPage.goto();
    await cartPage.continueShoppingButton.click();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.header.cartBadge).toHaveText('2');
  });

  test('product name opens its details', async ({ cartPage, productPage }) => {
    await cartPage.goto();
    await cartPage.openProduct(products.onesie);
    await productPage.expectLoaded();
    await expect(productPage.name).toHaveText(products.onesie.name);
  });

  test('Reset App State empties the cart', async ({ inventoryPage }) => {
    await inventoryPage.goto();
    await inventoryPage.menu.resetAppState();
    await expect(inventoryPage.header.cartBadge).toBeHidden();
  });
});
