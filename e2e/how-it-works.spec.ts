import { test, expect, type Page } from '@playwright/test';
import path from 'path';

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

test.describe('How it works page', () => {
  test.use({ locale: 'pt-BR' });

  test('shows the four steps and sends a visitor to the sign-in page', async ({ page }) => {
    await page.goto('/how-it-works');
    await expect(page.getByRole('heading', { level: 1, name: 'Como funciona' })).toBeVisible();
    await expect(page.getByRole('region', { name: 'Os quatro passos' }).getByRole('listitem')).toHaveCount(4);
    await expect(page.getByRole('link', { name: 'Como funciona' }).first()).toHaveAttribute('aria-current', 'page');
    await page.getByRole('main').getByRole('link', { name: 'Enviar um local' }).click();
    await expect(page).toHaveURL('/sign-in');
  });

  test('switches to English', async ({ page }) => {
    await page.goto('/how-it-works');
    await page.getByRole('link', { name: 'English' }).first().click();
    await expect(page).toHaveURL('/en/how-it-works');
    await expect(page.getByRole('heading', { level: 1, name: 'How it works' })).toBeVisible();
    await expect(page).toHaveTitle('How it works — Community Cares');
  });

  test('has no axe violations in Portuguese and in English', async ({ page }) => {
    await page.goto('/how-it-works');
    expect(await axeViolations(page)).toEqual([]);
    await page.goto('/en/how-it-works');
    expect(await axeViolations(page)).toEqual([]);
  });

  for (const width of [320, 360, 768, 1024, 1440]) {
    test(`fits ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/how-it-works');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
    });
  }
});
