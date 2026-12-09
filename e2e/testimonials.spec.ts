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

test.describe('Testimonials page', () => {
  test.use({ locale: 'pt-BR' });

  test('shows the testimonials and adds a new one from the form', async ({ page }) => {
    await page.goto('/testimonials');
    await expect(page.getByRole('heading', { level: 1, name: 'Depoimentos' })).toBeVisible();
    const list = page.getByRole('region', { name: 'Depoimentos recentes' }).getByRole('article');
    await expect(list).toHaveCount(4);
    await page.getByLabel('Seu nome').fill('Ana Teresa');
    await page.getByLabel('Como você participa').fill('Voluntária');
    await page.getByLabel('Depoimento', { exact: true }).fill('A cozinha virou ponto de encontro.');
    await page.getByRole('button', { name: 'Enviar depoimento' }).click();
    await expect(list).toHaveCount(5);
    await expect(list.first()).toContainText('A cozinha virou ponto de encontro.');
  });

  test('switches to English', async ({ page }) => {
    await page.goto('/testimonials');
    await page.getByRole('link', { name: 'English' }).first().click();
    await expect(page).toHaveURL('/en/testimonials');
    await expect(page.getByRole('heading', { level: 1, name: 'Testimonials' })).toBeVisible();
    await expect(page).toHaveTitle('Testimonials — Community Cares');
  });

  test('has no axe violations in Portuguese and in English', async ({ page }) => {
    await page.goto('/testimonials');
    expect(await axeViolations(page)).toEqual([]);
    await page.goto('/en/testimonials');
    expect(await axeViolations(page)).toEqual([]);
  });

  for (const width of [320, 360, 768, 1024, 1440]) {
    test(`fits ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/testimonials');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
    });
  }
});
