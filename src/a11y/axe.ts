import AxeBuilder from '@axe-core/playwright';
import { expect, type Page, type TestInfo } from '@playwright/test';
import baseline from '../../coverage/a11y-baseline.json' with { type: 'json' };

type Impact = 'minor' | 'moderate' | 'serious' | 'critical';
const BLOCKING: Impact[] = ['serious', 'critical'];

/**
 * Runs axe-core (WCAG 2.1 A/AA rules) on the current page and fails only on
 * serious/critical violations that are NOT in the documented baseline.
 *
 * The baseline records issues that already exist in the application under
 * test. This is how a team adopts accessibility checks on a legacy product:
 * stop new regressions first, then burn the baseline down.
 */
export async function expectNoNewViolations(page: Page, pageKey: string, testInfo: TestInfo) {
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  await testInfo.attach(`axe-${pageKey}.json`, {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  const pages: Record<string, string[] | undefined> = baseline.pages;
  const known = new Set(pages[pageKey] ?? []);
  const blocking = results.violations.filter((v) => BLOCKING.includes(v.impact as Impact));
  const newViolations = blocking.filter((v) => !known.has(v.id));

  for (const v of blocking.filter((v) => known.has(v.id))) {
    testInfo.annotations.push({ type: 'known-a11y-issue', description: `${pageKey}: ${v.id}` });
  }

  expect(
    newViolations.map((v) => `${v.id} (${v.impact}): ${v.help} [${v.nodes.length} nodes]`),
    'new serious/critical accessibility violations',
  ).toEqual([]);
}
