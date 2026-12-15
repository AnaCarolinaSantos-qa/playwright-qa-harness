import { test as base, expect } from '@playwright/test';
import { UsersClient } from '../api/clients/users-client';
import { ProductsClient } from '../api/clients/products-client';
import { BasketClient } from '../api/clients/basket-client';
import { buildUser, type NewUser } from '../data/user-factory';
import { LoginPage } from '../ui/pages/login-page';
import { RegisterPage } from '../ui/pages/register-page';
import { SearchPage } from '../ui/pages/search-page';
import { BasketPage } from '../ui/pages/basket-page';

export interface Session {
  user: NewUser;
  userId: number;
  token: string;
  basketId: number;
}

interface Fixtures {
  usersApi: UsersClient;
  productsApi: ProductsClient;
  basketApi: BasketClient;
  /** A brand-new user, registered and logged in through the API. */
  session: Session;
  /** A page whose browser is already signed in as `session` (no UI login). */
  authenticatedPage: import('@playwright/test').Page;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  searchPage: SearchPage;
  basketPage: BasketPage;
}

export const test = base.extend<Fixtures>({
  // Dismiss the welcome banner and cookie notice so they never cover the UI under test.
  context: async ({ context, baseURL }, use) => {
    await context.addCookies([
      { name: 'welcomebanner_status', value: 'dismiss', url: baseURL! },
      { name: 'cookieconsent_status', value: 'dismiss', url: baseURL! },
      { name: 'language', value: 'en', url: baseURL! },
    ]);
    await use(context);
  },

  usersApi: async ({ request }, use) => use(new UsersClient(request)),
  productsApi: async ({ request }, use) => use(new ProductsClient(request)),
  basketApi: async ({ request, session }, use) =>
    use(new BasketClient(request).withToken(session.token)),

  session: async ({ usersApi }, use) => {
    const user = buildUser();
    const { user: created, token, bid } = await usersApi.registerAndLogin(user);
    await use({ user, userId: created.id, token, basketId: bid });
  },

  // API-first setup: inject the session the same way the app stores it after a UI login.
  authenticatedPage: async ({ page, context, baseURL, session }, use) => {
    await context.addCookies([{ name: 'token', value: session.token, url: baseURL! }]);
    await page.addInitScript(
      ({ token, bid }) => {
        window.localStorage.setItem('token', token);
        window.sessionStorage.setItem('bid', String(bid));
      },
      { token: session.token, bid: session.basketId },
    );
    await use(page);
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  registerPage: async ({ page }, use) => use(new RegisterPage(page)),
  searchPage: async ({ page }, use) => use(new SearchPage(page)),
  basketPage: async ({ page }, use) => use(new BasketPage(page)),
});

export { expect };

/**
 * Links a test to one or more entries of coverage/requirements.json.
 * The metrics script reads these annotations to build the coverage matrix.
 */
export function covers(...requirementIds: string[]) {
  return requirementIds.map((id) => ({ type: 'requirement', description: id }));
}
