import { test, expect } from '@playwright/test';

// Without NEXT_PUBLIC_GOOGLE_CLIENT_ID the Google script fails after it loads
// and unmounts the page, so these checks run before the script settles and
// skip axe. Production has the client id.
test.describe('Sign-in page', () => {
  test.use({ locale: 'pt-BR' });

  test('shows the pitch and both provider buttons', async ({ page }) => {
    await page.goto('/sign-in');
    await expect(page.getByRole('heading', { level: 1, name: 'Comunidade que acolhe.' })).toBeVisible();
    const card = page.getByRole('region', { name: 'Entrar ou criar conta' });
    await expect(card.getByRole('button', { name: 'Continuar com Google' })).toBeVisible();
    await expect(card.getByRole('button', { name: 'Continuar com GitHub' })).toBeVisible();
    await expect(page).toHaveTitle('Entrar — Community Cares');
  });

  test('shows the English page', async ({ page }) => {
    await page.goto('/en/sign-in');
    await expect(page.getByRole('heading', { level: 1, name: 'A community that cares.' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Continue with GitHub' })).toBeVisible();
  });

  for (const width of [320, 360, 768, 1024, 1440]) {
    test(`fits ${width} px without horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/sign-in');
      const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(scrollWidth).toBeLessThanOrEqual(width);
    });
  }
});
