import { test, expect } from '@playwright/test';

test.describe('Location Submission', () => {
  test.use({ locale: 'en-US' });

  test.beforeEach(async ({ page }) => {
    await page.goto('/en/location');
  });

  test.describe('Form Display', () => {
    test('should display location submission form', async ({ page }) => {
      await expect(page.getByRole('heading', { level: 1, name: 'Submit a location' })).toBeVisible();
      await expect(page.getByLabel('Location name')).toBeVisible();
      await expect(page.getByRole('group', { name: 'Location type' })).toBeVisible();
      await expect(page.getByLabel('Full address')).toBeVisible();
      await expect(page.getByPlaceholder('Enter phone number')).toBeVisible();
    });

    test('should offer the 4 location types', async ({ page }) => {
      const types = page.getByRole('group', { name: 'Location type' });
      await expect(types.getByRole('radio')).toHaveCount(4);
      for (const name of ['Community kitchen', 'Solidarity kitchen', 'Shelter', 'Hospital']) {
        await expect(types.getByText(name, { exact: true })).toBeVisible();
      }
    });
  });

  test.describe('Form Validation', () => {
    test('should show validation errors for empty required fields', async ({ page }) => {
      await page.getByRole('button', { name: /submit location/i }).click();

      await expect(page.getByText('Required field').first()).toBeVisible();
      await expect(page.getByText('Please select an establishment type')).toBeVisible();
    });
  });

  test.describe('Accessibility', () => {
    test('should have one page heading and section headings', async ({ page }) => {
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 2, name: 'Location details' })).toBeVisible();
    });

    test('should be keyboard navigable', async ({ page }) => {
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');
      await page.keyboard.press('Tab');

      const activeElement = await page.evaluate(() => document.activeElement?.tagName);
      expect(activeElement).toMatch(/INPUT|SELECT|BUTTON|A/);
    });
  });
});
