import type { Page } from '@playwright/test';
import { test, expect, covers } from '@src/fixtures';
import { expectNoNewViolations } from '@src/a11y/axe';

const pages: { key: string; path: string; ready: (page: Page) => ReturnType<Page['locator']> }[] = [
  {
    key: 'login',
    path: '/#/login',
    ready: (page) => page.getByRole('heading', { level: 1, name: 'Login' }),
  },
  {
    key: 'register',
    path: '/#/register',
    ready: (page) => page.getByRole('heading', { level: 1, name: 'User Registration' }),
  },
  {
    key: 'search',
    path: '/#/search',
    ready: (page) => page.getByRole('main').getByRole('article').first(),
  },
];

test.describe('Accessibility', () => {
  for (const { key, path, ready } of pages) {
    test(
      `${key} page has no new serious accessibility violations`,
      { tag: ['@a11y'], annotation: covers('A11Y-01') },
      async ({ page }, testInfo) => {
        await page.goto(path);
        await expect(ready(page)).toBeVisible();

        await expectNoNewViolations(page, key, testInfo);
      },
    );
  }
});
