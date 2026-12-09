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

test.describe('Landing page in Portuguese', () => {
  test.use({ locale: 'pt-BR' });

  test('shows the promise and sends a visitor to the sign-in page', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Comida gratuita perto de quem precisa.' }),
    ).toBeVisible();

    await page.getByRole('main').getByRole('link', { name: 'Enviar um local' }).first().click();
    await expect(page).toHaveURL('/sign-in');
  });

  test('links the secondary button to the how it works page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('main').getByRole('link', { name: 'Como funciona' }).click();
    await expect(page).toHaveURL('/how-it-works');
  });

  test('switches to English and back', async ({ page }) => {
    await page.goto('/about');
    const switcher = page.getByRole('banner').getByRole('group', { name: 'Idioma' });
    await switcher.getByRole('link', { name: 'English' }).click();
    await expect(page).toHaveURL('/en/about');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');

    await page
      .getByRole('banner')
      .getByRole('group', { name: 'Language' })
      .getByRole('link', { name: 'Português (BR)' })
      .click();
    await expect(page).toHaveURL('/about');

    // The locale cookie must not send the visitor back to English.
    await page.goto('/');
    await expect(page).toHaveURL('/');
  });

  test('has no axe violations', async ({ page }) => {
    await page.goto('/');
    expect(await axeViolations(page)).toEqual([]);
  });
});

test.describe('Landing page in English', () => {
  test.use({ locale: 'en-US' });

  test('detects an English browser on the first visit', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL('/en');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Free food, close to the people who need it.' }),
    ).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: 'Submit a location' }).first()).toHaveAttribute(
      'href',
      '/en/sign-in',
    );
  });

  test('has no axe violations', async ({ page }) => {
    await page.goto('/en');
    expect(await axeViolations(page)).toEqual([]);
  });
});

test.describe('Landing page layout', () => {
  test.use({ locale: 'pt-BR' });

  for (const width of [320, 360, 768, 1024, 1440]) {
    test(`fits ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);

      // The header controls must keep the 16 px side padding, not only fit.
      const menu = page.getByRole('button', { name: 'Abrir menu' });
      if (await menu.isVisible()) {
        const box = (await menu.boundingBox())!;
        expect(box.x + box.width).toBeLessThanOrEqual(width - 16);
      }
    });
  }
});

test.describe('GitHub OAuth return', () => {
  test.use({ locale: 'pt-BR' });

  test('sends the code on the root to the sign-in page', async ({ page }) => {
    await page.route('**/users/authenticate/github', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: '{}' }),
    );
    await page.goto('/?code=fake');
    await expect(page).toHaveURL('/sign-in?code=fake');
  });
});
