import { test, expect, type Page } from '@playwright/test';
import path from 'path';

// The dev server compiles a route on its first visit, which can pass the 5 s default.
const firstVisit = { timeout: 15_000 };

const axePath = path.join(__dirname, '..', 'node_modules', 'axe-core', 'axe.min.js');

async function axeViolations(page: Page) {
  await page.addScriptTag({ path: axePath });
  return page.evaluate(async () => {
    const result = await (window as any).axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    });
    return result.violations.map((v: any) => `${v.id}: ${v.nodes.map((n: any) => n.target.join(' ')).join(', ')}`);
  });
}

test.describe('Legal pages', () => {
  test.use({ locale: 'pt-BR' });

  test('opens the privacy policy and the terms from the footer', async ({ page }) => {
    await page.goto('/');
    const legal = page.getByRole('contentinfo').getByRole('navigation', { name: 'Documentos legais' });

    await legal.getByRole('link', { name: 'Privacidade' }).click();
    await expect(page).toHaveURL('/privacy', firstVisit);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Política de Privacidade do Community Cares' }),
    ).toBeVisible();
    await expect(page).toHaveTitle('Política de Privacidade — Community Cares');

    await legal.getByRole('link', { name: 'Termos' }).click();
    await expect(page).toHaveURL('/terms', firstVisit);
    await expect(page.getByRole('heading', { level: 1, name: 'Termos de Uso do Community Cares' })).toBeVisible();
  });

  test('keeps the locale on the link from the terms to the policy', async ({ page }) => {
    await page.goto('/en/terms');
    await page.getByRole('main').getByRole('link', { name: 'Privacy Policy' }).click();
    await expect(page).toHaveURL('/en/privacy', firstVisit);
    await expect(page.getByRole('heading', { level: 1, name: 'Community Cares Privacy Policy' })).toBeVisible();
  });

  for (const route of ['/privacy', '/terms', '/en/privacy', '/en/terms']) {
    test(`has no axe violations on ${route}`, async ({ page }) => {
      await page.goto(route);
      expect(await axeViolations(page)).toEqual([]);
    });
  }

  // break-all split the e-mail as "…@outloo" / "k.com" at 1440 px even
  // though the whole address fits on the next line.
  for (const route of ['/privacy', '/en/terms']) {
    test(`keeps the contact e-mail whole on ${route} at 1440 px`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      const lines = await page
        .getByRole('main')
        .getByRole('link', { name: 'matheuscoworking@outlook.com' })
        .first()
        .evaluate((link) => link.getClientRects().length);
      expect(lines).toBe(1);
    });
  }

  for (const width of [320, 360, 768, 1024, 1440]) {
    test(`fits ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      for (const route of ['/privacy', '/terms']) {
        await page.goto(route);
        const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(scrollWidth, route).toBeLessThanOrEqual(width);
      }
    });
  }
});
