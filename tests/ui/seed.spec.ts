import { test, expect } from '@src/fixtures';

/**
 * Seed for the Playwright test agents (see .claude/agents and specs/).
 * It leaves the browser signed in as a fresh synthetic user on the catalog,
 * so generated tests start from the same state as the rest of the suite.
 */
test.describe('Seed', () => {
  test('signed-in shopper on the catalog', async ({ authenticatedPage, searchPage, session }) => {
    await searchPage.goto();

    await expect(searchPage.productCards.first()).toBeVisible();
    const profileItem = await searchPage.header.openAccountMenu();
    await expect(profileItem).toContainText(session.user.email);
    await authenticatedPage.keyboard.press('Escape');
  });
});
