import { test, expect, covers } from '@src/fixtures';
import { buildUser } from '@src/data/user-factory';

test.describe('Authentication UI', () => {
  test(
    'a visitor creates an account and is sent to sign in',
    { annotation: covers('AUTH-01') },
    async ({ registerPage, loginPage, page }) => {
      const user = buildUser();
      await registerPage.goto();

      await registerPage.register(user, 'Your eldest siblings middle name?');

      await expect(page).toHaveURL(/#\/login/);
      await expect(page.getByText('Registration completed successfully')).toBeVisible();
      await loginPage.login(user.email, user.password);
      await expect(page).toHaveURL(/#\/search/);
    },
  );

  test(
    'a registered user signs in and sees their account',
    { tag: ['@smoke'], annotation: covers('AUTH-02') },
    async ({ loginPage, page, session }) => {
      await loginPage.goto();

      await loginPage.login(session.user.email, session.user.password);

      await expect(page).toHaveURL(/#\/search/);
      const profileItem = await loginPage.header.openAccountMenu();
      await expect(profileItem).toContainText(session.user.email);
    },
  );

  test(
    'invalid credentials show an error and keep the user signed out',
    { annotation: covers('AUTH-03') },
    async ({ loginPage, page }) => {
      await loginPage.goto();

      await loginPage.login('nobody@example.test', 'wrong-password');

      await expect(loginPage.errorMessage).toHaveText('Invalid email or password.');
      await expect(page).toHaveURL(/#\/login/);
    },
  );

  test(
    'a signed-in user signs out',
    { annotation: covers('AUTH-05') },
    async ({ authenticatedPage, searchPage }) => {
      await searchPage.goto();

      await searchPage.header.openAccountMenu();
      await authenticatedPage.getByRole('menuitem', { name: 'Logout' }).click();

      await searchPage.header.accountMenuButton.click();
      await expect(
        authenticatedPage.getByRole('menuitem', { name: 'Go to login page' }),
      ).toBeVisible();
    },
  );
});
