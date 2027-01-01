import type { Browser, BrowserContext } from '@playwright/test';
import { users, type UserRole } from '@data/users';
import { InventoryPage } from '@pages/inventory.page';
import { LoginPage } from '@pages/login.page';

export type StorageState = Awaited<ReturnType<BrowserContext['storageState']>>;

/** Must be longer than the slowest test, so a session never expires mid-test. */
const MIN_REMAINING_MS = 2 * 60_000;

/**
 * Logs in through the UI once per role and per worker, then hands the saved
 * session to every test in that worker. The site's session cookie lasts only
 * ten minutes, so a session close to expiry is replaced by a fresh login.
 *
 * Sessions stay in memory: nothing sensitive is written to disk.
 */
export class SessionManager {
  private readonly sessions = new Map<UserRole, StorageState>();

  constructor(
    private readonly browser: Browser,
    private readonly baseURL: string,
  ) {}

  async get(role: UserRole): Promise<StorageState> {
    const saved = this.sessions.get(role);
    if (saved && this.isFresh(saved)) return saved;

    const session = await this.login(role);
    this.sessions.set(role, session);
    return session;
  }

  private isFresh({ cookies }: StorageState): boolean {
    // `expires` is in seconds; -1 marks a cookie that lasts until the browser closes.
    return cookies.every(
      ({ expires }) => expires === -1 || expires * 1000 - Date.now() > MIN_REMAINING_MS,
    );
  }

  private async login(role: UserRole): Promise<StorageState> {
    const context = await this.browser.newContext({ baseURL: this.baseURL });
    try {
      const page = await context.newPage();
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(users[role]);
      await new InventoryPage(page).expectLoaded();
      return await context.storageState();
    } finally {
      await context.close();
    }
  }
}
