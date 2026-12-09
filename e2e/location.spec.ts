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

test.describe('Submit location page', () => {
  test.use({ locale: 'pt-BR' });

  test('shows the form sections and the type chips', async ({ page }) => {
    await page.goto('/location');
    await expect(page.getByRole('heading', { level: 1, name: 'Enviar um local' })).toBeVisible();
    await expect(page.getByRole('radio')).toHaveCount(4);
    await page.getByRole('radio', { name: 'Abrigo' }).check();
    await expect(page.getByRole('radio', { name: 'Abrigo' })).toBeChecked();
    await expect(page).toHaveTitle('Enviar um local — Community Cares');
  });

  test('shows the English page', async ({ page }) => {
    await page.goto('/en/location');
    await expect(page.getByRole('heading', { level: 1, name: 'Submit a location' })).toBeVisible();
    await expect(page.getByRole('button', { name: /Submit location/ })).toBeVisible();
  });

  test('has no axe violations in Portuguese and in English', async ({ page }) => {
    await page.goto('/location');
    expect(await axeViolations(page)).toEqual([]);
    await page.goto('/en/location');
    expect(await axeViolations(page)).toEqual([]);
  });

  for (const width of [320, 360, 768, 1024, 1440]) {
    test(`fits ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/location');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
    });
  }
});
