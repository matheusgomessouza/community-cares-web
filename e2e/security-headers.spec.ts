import { test, expect } from '@playwright/test';

const POLICY = 'strict-origin-when-cross-origin';

// next.config.mjs sets the header in headers(), which Next runs before the
// middleware and before the filesystem routes. Each case below takes a
// different path through the server.
test.describe('Referrer-Policy header', () => {
  test('is on a page', async ({ request }) => {
    const response = await request.get('/en/sign-in');
    expect(response.status()).toBe(200);
    expect(response.headers()['referrer-policy']).toBe(POLICY);
  });

  test('is on the middleware redirect of a GitHub return', async ({ request }) => {
    const response = await request.get('/?code=fake', { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers()['location']).toContain('/sign-in?code=fake');
    expect(response.headers()['referrer-policy']).toBe(POLICY);
  });

  test('is on a public file', async ({ request }) => {
    const response = await request.get('/next.svg');
    expect(response.status()).toBe(200);
    expect(response.headers()['referrer-policy']).toBe(POLICY);
  });

  test('is on a script of the page', async ({ page, request }) => {
    await page.goto('/en/sign-in');
    const src = await page.locator('script[src*="/_next/static/"]').first().getAttribute('src');
    const response = await request.get(src!);
    expect(response.status()).toBe(200);
    expect(response.headers()['referrer-policy']).toBe(POLICY);
  });

  test('is on a page that does not exist', async ({ request }) => {
    const response = await request.get('/en/no-such-page');
    expect(response.status()).toBe(404);
    expect(response.headers()['referrer-policy']).toBe(POLICY);
  });
});
