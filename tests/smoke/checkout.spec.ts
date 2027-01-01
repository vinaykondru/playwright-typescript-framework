import { customers } from '@data/customers';
import { products } from '@data/products';
import { users } from '@data/users';
import { expect, test } from '@fixtures/test';

test.describe('Checkout', { tag: '@smoke' }, () => {
  test.describe('from login to confirmation', () => {
    test.use({ role: 'guest' });

    test('customer can buy two products', async ({
      loginPage,
      inventoryPage,
      cartPage,
      checkoutInformationPage,
      checkoutOverviewPage,
      checkoutCompletePage,
    }) => {
      await test.step('log in', async () => {
        await loginPage.goto();
        await loginPage.login(users.standard);
        await inventoryPage.expectLoaded();
      });

      await test.step('fill the cart', async () => {
        await inventoryPage.addToCart(products.backpack, products.bikeLight);
        await inventoryPage.header.openCart();
        await expect(cartPage.items).toHaveCount(2);
      });

      await test.step('check out', async () => {
        await cartPage.checkoutButton.click();
        await checkoutInformationPage.submit(customers.valid);
        await checkoutOverviewPage.expectLoaded();
        await checkoutOverviewPage.finishButton.click();
      });

      await checkoutCompletePage.expectLoaded();
    });
  });

  test.describe('with a full cart', () => {
    test.use({ cart: { products: [products.backpack] } });

    test('valid details lead to the order overview', async ({
      checkoutInformationPage,
      checkoutOverviewPage,
    }) => {
      await checkoutInformationPage.goto();
      await checkoutInformationPage.submit(customers.valid);
      await checkoutOverviewPage.expectLoaded();
      await expect(checkoutOverviewPage.itemNames).toHaveText([products.backpack.name]);
    });
  });
});
