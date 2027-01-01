export const routes = {
  login: '/',
  inventory: '/inventory.html',
  product: (id: number) => `/inventory-item.html?id=${id}`,
  cart: '/cart.html',
  checkoutInformation: '/checkout-step-one.html',
  checkoutOverview: '/checkout-step-two.html',
  checkoutComplete: '/checkout-complete.html',
} as const;
