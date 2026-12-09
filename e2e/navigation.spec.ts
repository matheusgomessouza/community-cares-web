import { test, expect } from '@playwright/test';

test.use({ locale: 'pt-BR' });

const home = { name: 'Community Cares, página inicial' };

test.describe('Navigation', () => {
  test('should navigate through all main pages', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Community Cares/i);
    const nav = page.getByRole('navigation', { name: 'Navegação principal' });

    await nav.getByRole('link', { name: 'Sobre' }).click();
    await expect(page).toHaveURL(/\/about/);
    await expect(page.getByRole('heading', { level: 1, name: 'Sobre' })).toBeVisible();

    await nav.getByRole('link', { name: 'Como funciona' }).click();
    await expect(page).toHaveURL(/\/how-it-works/);
    await expect(page.getByRole('heading', { level: 1, name: 'Como funciona' })).toBeVisible();

    await nav.getByRole('link', { name: 'Depoimentos' }).click();
    await expect(page).toHaveURL(/\/testimonials/);
    await expect(page.getByRole('heading', { level: 1, name: 'Depoimentos' })).toBeVisible();

    await page.getByRole('banner').getByRole('link', home).click();
    await expect(page).toHaveURL('/');
  });

  test('should have working logo link on all pages', async ({ page }) => {
    // The sign-in page stays out: without NEXT_PUBLIC_GOOGLE_CLIENT_ID the
    // Google provider throws after its script loads and unmounts the page.
    for (const pagePath of ['/about', '/how-it-works', '/testimonials']) {
      await page.goto(pagePath);
      await page.getByRole('banner').getByRole('link', home).click();
      await expect(page).toHaveURL('/');
    }
  });

  test('should display navigation links in header', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Navegação principal' });
    await expect(nav.getByRole('link', { name: 'Como funciona' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Sobre' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Depoimentos' })).toBeVisible();
  });

  test('should toggle mobile menu', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    const mobileMenu = page.locator('#mobile-menu');
    await expect(mobileMenu).not.toBeVisible();

    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await expect(mobileMenu).toBeVisible();
    await expect(mobileMenu.getByRole('link', { name: 'Sobre' })).toBeVisible();

    await page.getByRole('button', { name: 'Fechar menu' }).click();
    await expect(mobileMenu).not.toBeVisible();
  });

  test('should close the mobile menu with Escape and return the focus', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#mobile-menu')).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeFocused();
  });

  test('should have proper ARIA attributes for accessibility', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');

    const menuButton = page.getByRole('button', { name: 'Abrir menu' });
    await expect(menuButton).toHaveAttribute('aria-expanded', 'false');

    await menuButton.click();
    await expect(page.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByRole('button', { name: 'Fechar menu' })).toHaveAttribute('aria-controls', 'mobile-menu');
    await expect(page.locator('main')).toHaveAttribute('inert', '');
  });

  test('should close the mobile menu when the window reaches the desktop width', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 900 });
    await page.goto('/');

    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await expect(page.locator('main')).toHaveAttribute('inert', '');

    await page.setViewportSize({ width: 1024, height: 900 });
    await expect(page.locator('main')).not.toHaveAttribute('inert');
    await expect(page.locator('footer')).not.toHaveAttribute('inert');
  });

  test('should handle direct URL access', async ({ page }) => {
    await page.goto('/about');
    await expect(page).toHaveURL(/\/about/);
    await expect(page.getByRole('heading', { level: 1, name: 'Sobre' })).toBeVisible();

    await page.goto('/how-it-works');
    await expect(page.getByRole('heading', { level: 1, name: 'Como funciona' })).toBeVisible();

    await page.goto('/testimonials');
    await expect(page.getByRole('heading', { level: 1, name: 'Depoimentos' })).toBeVisible();
  });

  test('should persist header and footer across all pages', async ({ page }) => {
    for (const pagePath of ['/', '/about', '/how-it-works', '/testimonials']) {
      await page.goto(pagePath);
      await expect(page.getByRole('banner')).toBeVisible();
      await expect(page.getByRole('banner').getByRole('link', home)).toBeVisible();
      await expect(page.getByRole('contentinfo')).toBeVisible();
    }
  });
});
