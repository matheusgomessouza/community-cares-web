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

test.describe('About page', () => {
  test.use({ locale: 'pt-BR' });

  test('shows the page and links to the how it works page', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: 'Sobre' })).toBeVisible();
    await expect(page.getByRole('list', { name: 'Nossos valores' }).getByRole('listitem')).toHaveCount(3);
    await expect(page.getByRole('link', { name: 'Sobre' }).first()).toHaveAttribute('aria-current', 'page');
    await page.getByRole('link', { name: 'Veja como enviar um local' }).click();
    await expect(page).toHaveURL('/how-it-works');
  });

  test('switches to English', async ({ page }) => {
    await page.goto('/about');
    await page.getByRole('link', { name: 'English' }).first().click();
    await expect(page).toHaveURL('/en/about');
    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
    await expect(page).toHaveTitle('About — Community Cares');
  });

  test('has no axe violations in Portuguese and in English', async ({ page }) => {
    await page.goto('/about');
    expect(await axeViolations(page)).toEqual([]);
    await page.goto('/en/about');
    expect(await axeViolations(page)).toEqual([]);
  });

  for (const width of [320, 360, 768, 1024, 1440]) {
    test(`fits ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/about');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
    });
  }
});
