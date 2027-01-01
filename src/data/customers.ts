export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export const customers = {
  valid: { firstName: 'Asha', lastName: 'Verma', postalCode: '560001' },
  specialCharacters: { firstName: 'Zoë-Anne', lastName: "O'Brien Núñez", postalCode: 'SW1A 1AA' },
} as const satisfies Record<string, Customer>;
