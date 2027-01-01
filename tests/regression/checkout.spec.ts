import { customers } from '@data/customers';
import { allProducts, products, type Product } from '@data/products';
import { expect, test } from '@fixtures/test';

const missingFields = [
  { field: 'firstName', error: 'First Name is required' },
  { field: 'lastName', error: 'Last Name is required' },
  { field: 'postalCode', error: 'Postal Code is required' },
] as const;

// Expected amounts are written out, not computed, so that the test does not
// repeat the application's own arithmetic. Tax is 8%.
const orders: { title: string; items: readonly Product[]; totals: [number, number, number] }[] = [
  { title: 'one product', items: [products.backpack], totals: [29.99, 2.4, 32.39] },
  {
    title: 'two products',
    items: [products.backpack, products.bikeLight],
    totals: [39.98, 3.2, 43.18],
  },
  { title: 'every product', items: allProducts, totals: [129.94, 10.4, 140.34] },
];

test.describe('Checkout information', { tag: '@regression' }, () => {
  test.use({ cart: { products: [products.backpack] } });

  test.beforeEach(async ({ checkoutInformationPage }) => {
    await checkoutInformationPage.goto();
  });

  for (const { field, error } of missingFields) {
    test(`${field} is required`, async ({ checkoutInformationPage }) => {
      await checkoutInformationPage.submit({ ...customers.valid, [field]: '' });
      await expect(checkoutInformationPage.error).toContainText(error);
      await checkoutInformationPage.expectLoaded();
    });
  }

  test('error message can be dismissed', async ({ checkoutInformationPage }) => {
    await checkoutInformationPage.continueButton.click();
    await expect(checkoutInformationPage.error).toBeVisible();
    await checkoutInformationPage.dismissErrorButton.click();
    await expect(checkoutInformationPage.error).toBeHidden();
  });

  test('accepts accents, apostrophes and spaces', async ({
    checkoutInformationPage,
    checkoutOverviewPage,
  }) => {
    await checkoutInformationPage.submit(customers.specialCharacters);
    await checkoutOverviewPage.expectLoaded();
  });

  test('Cancel returns to the cart', async ({ checkoutInformationPage, cartPage }) => {
    await checkoutInformationPage.cancelButton.click();
    await cartPage.expectLoaded();
    await expect(cartPage.items).toHaveCount(1);
  });
});

test.describe('Order totals', { tag: '@regression' }, () => {
  for (const { title, items, totals } of orders) {
    test.describe(title, () => {
      test.use({ cart: { products: items } });

      test(`subtotal, tax and total are right for ${title}`, async ({ checkoutOverviewPage }) => {
        await checkoutOverviewPage.goto();
        await expect(checkoutOverviewPage.itemNames).toHaveText(items.map(({ name }) => name));

        const [subtotal, tax, total] = totals;
        expect(await checkoutOverviewPage.totals()).toEqual({ subtotal, tax, total });
      });
    });
  }
});

test.describe('Order overview', { tag: '@regression' }, () => {
  test.use({ cart: { products: [products.backpack] } });

  test.beforeEach(async ({ checkoutOverviewPage }) => {
    await checkoutOverviewPage.goto();
  });

  test('shows payment and shipping details', async ({ checkoutOverviewPage }) => {
    await expect(checkoutOverviewPage.paymentInfo).toHaveText('SauceCard #31337');
    await expect(checkoutOverviewPage.shippingInfo).toHaveText('Free Pony Express Delivery!');
  });

  test('Cancel returns to the products and keeps the cart', async ({
    checkoutOverviewPage,
    inventoryPage,
  }) => {
    await checkoutOverviewPage.cancelButton.click();
    await inventoryPage.expectLoaded();
    await expect(inventoryPage.header.cartBadge).toHaveText('1');
  });

  test('finishing the order empties the cart', async ({
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    await checkoutOverviewPage.finishButton.click();
    await checkoutCompletePage.expectLoaded();
    await expect(checkoutCompletePage.header.cartBadge).toBeHidden();
  });

  test('Back Home returns to the products after an order', async ({
    checkoutOverviewPage,
    checkoutCompletePage,
    inventoryPage,
  }) => {
    await checkoutOverviewPage.finishButton.click();
    await checkoutCompletePage.backHomeButton.click();
    await inventoryPage.expectLoaded();
  });
});
