# Playwright automation framework

End-to-end UI tests in Playwright and TypeScript. The target is [SauceDemo](https://www.saucedemo.com), a public practice shop.

## Quick start

Needs Node.js 22 or later.

```bash
npm ci
npm run browsers      # installs Chromium, Firefox and WebKit
npm test              # everything, in every browser
npm run report        # opens the HTML report
```

## Commands

| Command                                               | Runs                                     |
| ----------------------------------------------------- | ---------------------------------------- |
| `npm test`                                            | All tests in all browsers                |
| `npm run test:smoke`                                  | Smoke tests, desktop and mobile          |
| `npm run test:regression`                             | Regression tests, desktop browsers       |
| `npm run test:chromium` (or `firefox`, `webkit`)      | All tests in one browser                 |
| `npm run test:mobile`                                 | Smoke tests in the two phone profiles    |
| `npm run test:ui`                                     | Playwright's interactive runner          |
| `npm run check`                                       | Type check, lint and format check        |
| `npm run test:smoke -- --project=firefox --workers=4` | Any Playwright option, passed after `--` |

## Layout

```
config/environments.ts   URLs and environment variables
playwright.config.ts     Browsers, parallelism, retries, reports
src/pages/               One page object per page
src/components/          Header, menu and footer, shared by the pages
src/fixtures/            Reusable login, starting cart, page objects
src/data/                Users, products, customers, routes
tests/smoke/             Critical paths, tagged @smoke
tests/regression/        Everything else, tagged @regression
.github/workflows/       CI/CD pipeline
```

The tag decides which suite a test belongs to; the folder keeps things tidy. Give every new `describe` block the tag that matches its folder.

## Writing a test

Import `test` from the fixtures. Tests start logged in as the standard user:

```ts
import { products } from '@data/products';
import { expect, test } from '@fixtures/test';

test.describe('Cart', { tag: '@regression' }, () => {
  test.use({ cart: { products: [products.backpack] } });

  test('shows the product', async ({ cartPage }) => {
    await cartPage.goto();
    await expect(cartPage.itemNames).toHaveText([products.backpack.name]);
  });
});
```

| Option | Effect                                                                           |
| ------ | -------------------------------------------------------------------------------- |
| `role` | Who is logged in: `standard` (default), `problem`, `slow`, or `guest` for nobody |
| `cart` | Products already in the cart                                                     |

## How the reusable login works

`SessionManager` logs in through the UI once per role and per parallel worker, then gives the saved session to each test's own browser context. Tests stay isolated and skip the login form. A session with under two minutes left is replaced, because the site's cookie lasts ten minutes. Sessions are held in memory only.

If your site ends the session on the server at logout, use a separate role for tests that log out. Otherwise they break the session the other tests share.

## Parallel runs

Every test can run in parallel. Locally Playwright uses half the CPU cores; set `WORKERS` to change that. In CI each browser has its own machine, and regression is split again into two shards.

## CI/CD

`.github/workflows/e2e.yml` runs on pull requests, on pushes to `main`, every night, and on demand from the Actions tab.

1. Type check, lint and format check
2. Smoke tests in five browser profiles
3. Regression tests in three browsers, two shards each, only if smoke passed
4. One merged HTML report (artifact `playwright-report`) and a results table on the run page

Optional repository settings:

| Name                 | Type     | Use                        |
| -------------------- | -------- | -------------------------- |
| `BASE_URL`           | Variable | Site to test               |
| `TEST_USER_PASSWORD` | Secret   | Password of the test users |

## Testing your own site

1. Set the URL in `config/environments.ts`.
2. Put your users in `src/data/users.ts`, and remove the password fallback in `config/environments.ts`.
3. Update the selectors in `src/pages/login.page.ts`. Set `testIdAttribute` in `playwright.config.ts` if yours isn't `data-test`.
4. In `src/fixtures/session-manager.ts`, replace `InventoryPage` with the page users land on after login.
5. Replace the other page objects, the test data and the tests. The `cart` option in `src/fixtures/test.ts` is specific to this shop.
# playwright-typescript-framework
