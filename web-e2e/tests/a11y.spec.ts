import AxeBuilder from '@axe-core/playwright';
import { test, expect, loggedOut } from '../fixtures/test';
import type { Page, TestInfo } from '@playwright/test';

async function scan(page: Page, testInfo: TestInfo) {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  const byImpact = results.violations.reduce<Record<string, number>>((acc, v) => {
    acc[v.impact ?? 'unknown'] = (acc[v.impact ?? 'unknown'] ?? 0) + 1;
    return acc;
  }, {});
  // Full report attached for triage; only "critical" fails the build.
  await testInfo.attach('axe-violations.json', {
    body: JSON.stringify(results.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, help: v.help })), null, 2),
    contentType: 'application/json',
  });
  testInfo.annotations.push({ type: 'a11y', description: `violations by impact: ${JSON.stringify(byImpact)}` });
  return results.violations.filter((v) => v.impact === 'critical');
}

test.describe('Accessibility smoke (axe-core)', () => {
  test.describe('logged out', () => {
    test.use(loggedOut);
    test('login page has no critical violations @regression', async ({ loginPage, page }, testInfo) => {
      await loginPage.goto();
      const critical = await scan(page, testInfo);
      expect(critical.map((v) => v.id)).toEqual([]);
    });
  });

  test('inventory page has no critical violations @regression', async ({ inventoryPage, page }, testInfo) => {
    await inventoryPage.goto();
    const critical = await scan(page, testInfo);
    expect(critical.map((v) => v.id)).toEqual([]);
  });
});
