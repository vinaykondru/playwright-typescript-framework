import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const environments = {
  production: { baseURL: 'https://www.saucedemo.com' },
  local: { baseURL: 'http://localhost:3000' },
} as const;

type EnvironmentName = keyof typeof environments;

const isEnvironmentName = (name: string): name is EnvironmentName =>
  Object.hasOwn(environments, name);

const name = process.env.TEST_ENV || 'production';

if (!isEnvironmentName(name)) {
  throw new Error(
    `Unknown TEST_ENV "${name}". Use one of: ${Object.keys(environments).join(', ')}.`,
  );
}

// `||` rather than `??`: CI passes unset variables as empty strings.
export const env = {
  name,
  baseURL: process.env.BASE_URL || environments[name].baseURL,
  // The demo site publishes this password on its login page. For a real
  // site, remove the fallback and supply the value as a CI secret.
  userPassword: process.env.TEST_USER_PASSWORD || 'secret_sauce',
  workers: process.env.WORKERS || undefined,
  isCI: Boolean(process.env.CI),
};
