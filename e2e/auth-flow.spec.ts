import { test, expect, type Page } from '@playwright/test';

// The click on "Continuar com GitHub" stores the 18+ confirmation before the
// trip to GitHub. A test that starts on the return link stores it the same way.
async function confirmAdultBeforeGithubReturn(page: Page) {
  await page.addInitScript(() => {
    sessionStorage.setItem('github_adult_text_version', '2026-12-19');
  });
}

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
      await page.getByRole('checkbox', { name: 'I confirm that I am 18 or older' }).check();
      const googleButton = page.locator('button:has-text("Google")');
      await googleButton.focus();
      await expect(googleButton).toBeFocused();
    });
  });

  test.describe('18+ confirmation', () => {
    test('enables both provider buttons only after the 18+ box is checked', async ({ page }) => {
      await page.goto('/sign-in');
      const google = page.locator('button:has-text("Google")');
      const github = page.locator('button:has-text("GitHub")');
      await expect(google).toBeDisabled();
      await expect(github).toBeDisabled();

      await page.getByRole('checkbox', { name: 'I confirm that I am 18 or older' }).check();
      await expect(google).toBeEnabled();
      await expect(github).toBeEnabled();
    });

    test('does not exchange a GitHub code that arrives without the confirmation', async ({ page }) => {
      let exchanged = false;
      await page.route('**/users/authenticate/github', (route) => {
        exchanged = true;
        return route.fulfill({ status: 500, contentType: 'application/json', body: '{}' });
      });

      await page.goto('/?code=fake');
      await expect(page).toHaveURL(/\/sign-in\?code=fake/);
      await expect(page.getByText('Confirm that you are 18 or older, then try again.')).toBeVisible();
      expect(exchanged).toBe(false);
    });
  });

  test.describe('Sign-out without a connection', () => {
    test('stays signed out after a sign-out that does not reach the server', async ({ page }) => {
      let serverReachable = false;
      let logoutRequests = 0;
      await page.route('**/auth/me', (route) =>
        route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ name: 'Ana Teresa', avatar_url: '', provider: 'github' }),
        }),
      );
      await page.route('**/auth/logout', (route) => {
        logoutRequests += 1;
        return serverReachable
          ? route.fulfill({ status: 200, contentType: 'application/json', body: '{"message":"Logged out"}' })
          : route.abort('internetdisconnected');
      });
      const pendingMark = () => page.evaluate(() => localStorage.getItem('cc_pending_sign_out'));
      const accountMenu = page.getByRole('button', { name: 'Account menu' });

      await page.goto('/');
      await accountMenu.click();
      await page.getByRole('button', { name: 'Log out' }).click();
      await expect(page).toHaveURL(/\/en$/);
      await expect(accountMenu).toHaveCount(0);

      // The old code asked /auth/me again here and showed the account menu.
      await page.reload();
      await page.waitForLoadState('networkidle');
      await expect(accountMenu).toHaveCount(0);
      expect(logoutRequests).toBeGreaterThanOrEqual(2);
      expect(await pendingMark()).toBe('1');

      serverReachable = true;
      await page.reload();
      await expect.poll(pendingMark).toBeNull();
      await expect(accountMenu).toHaveCount(0);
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

      await confirmAdultBeforeGithubReturn(page);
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
      await confirmAdultBeforeGithubReturn(page);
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
