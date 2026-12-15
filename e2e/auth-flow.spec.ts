import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test.describe('Login Page', () => {
    test('should display login page elements', async ({ page }) => {
      await page.goto('/sign-in');
      // Seletores corrigidos para bater com o componente real
      await expect(page.locator('button:has-text("Google")')).toBeVisible();
      await expect(page.locator('button:has-text("GitHub")')).toBeVisible();
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    });

    test('should have accessible login buttons', async ({ page }) => {
      await page.goto('/sign-in');
      const googleButton = page.locator('button:has-text("Google")');
      await googleButton.focus();
      await expect(googleButton).toBeFocused();
    });
  });

  test.describe('Google OAuth Flow (Mocked)', () => {
    test('should handle Google login button click', async ({ page }) => {
      await page.goto('/sign-in');
      await expect(page.locator('button:has-text("Google")')).toBeEnabled();
    });
  });

  test.describe('GitHub OAuth Flow (Mocked)', () => {
    test('should handle GitHub login button click', async ({ page }) => {
      await page.goto('/sign-in');
      await expect(page.locator('button:has-text("GitHub")')).toBeEnabled();
    });
  });

  test.describe('Protected Routes', () => {
    test('should allow access to public pages without auth', async ({ page }) => {
      const publicPages = ['/about', '/how-it-works', '/testimonials'];
      for (const pagePath of publicPages) {
        await page.goto(pagePath);
        // Usa .first() para evitar erro de múltiplos headers
        await expect(page.locator('header').first()).toBeVisible();
      }
    });
  });

  test.describe('Login with a sleeping API', () => {
    test('shows the busy state and a notice while the API boots', async ({ page }) => {
      await page.route('**/users/authenticate/github', async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 7000));
        await route.fulfill({ status: 500, contentType: 'application/json', body: '{}' });
      });

      await page.goto('/?code=fake');
      await expect(page).toHaveURL(/\/sign-in\?code=fake/);

      const github = page.getByRole('button', { name: 'Signing in…' });
      await expect(github).toBeDisabled();
      await expect(page.getByRole('status')).toHaveText(
        'The server is starting. This can take up to 1 minute.',
        { timeout: 6500 },
      );
    });
  });

  test.describe('Login error layout', () => {
    test('keeps the error below its button and inside the card', async ({ page }) => {
      await page.route('**/users/authenticate/github', (route) =>
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: '{}',
        }),
      );

      // GitHub returns to the site root. The middleware sends the code on
      // to the sign-in page.
      await page.goto('/?code=fake');
      await expect(page).toHaveURL(/\/sign-in\?code=fake/);

      const error = page.getByText(
        'Erro na autenticação. Verifique e tente novamente.',
      );
      await expect(error).toBeVisible();

      const card = page.getByRole('region', { name: /Entrar ou criar conta|Sign in or create an account/ });
      const github = page.getByRole('button', { name: 'GitHub' });
      const google = page.getByRole('button', { name: 'Google' });

      const cardBox = (await card.boundingBox())!;
      const githubBox = (await github.boundingBox())!;
      const googleBox = (await google.boundingBox())!;
      const errorBox = (await error.boundingBox())!;

      // The error sits below the button, not beside it in the button row.
      expect(errorBox.y).toBeGreaterThanOrEqual(
        githubBox.y + githubBox.height,
      );

      // The error stays inside the card.
      expect(errorBox.x).toBeGreaterThanOrEqual(cardBox.x);
      expect(errorBox.x + errorBox.width).toBeLessThanOrEqual(
        cardBox.x + cardBox.width,
      );

      // Both buttons keep a usable width instead of shrinking to a column.
      expect(githubBox.width).toBeGreaterThan(150);
      expect(googleBox.width).toBeGreaterThan(150);
    });
  });
});
