export interface Product {
  id: number;
  name: string;
  price: number;
  /** A distinctive part of the description. */
  description: string;
}

export const products = {
  bikeLight: {
    id: 0,
    name: 'Sauce Labs Bike Light',
    price: 9.99,
    description: 'Water-resistant with 3 lighting modes',
  },
  boltShirt: {
    id: 1,
    name: 'Sauce Labs Bolt T-Shirt',
    price: 15.99,
    description: 'heather gray with red bolt',
  },
  onesie: {
    id: 2,
    name: 'Sauce Labs Onesie',
    price: 7.99,
    description: 'Reinforced 3-snap bottom closure',
  },
  redShirt: {
    id: 3,
    name: 'Test.allTheThings() T-Shirt (Red)',
    price: 15.99,
    description: 'Super-soft and comfy ringspun combed cotton',
  },
  backpack: {
    id: 4,
    name: 'Sauce Labs Backpack',
    price: 29.99,
    description: 'unequaled laptop and tablet protection',
  },
  fleeceJacket: {
    id: 5,
    name: 'Sauce Labs Fleece Jacket',
    price: 49.99,
    description: 'midweight quarter-zip fleece jacket',
  },
} as const satisfies Record<string, Product>;

export const allProducts: readonly Product[] = Object.values(products);
