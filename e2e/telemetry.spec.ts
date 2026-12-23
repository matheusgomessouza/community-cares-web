import { test, expect } from '@playwright/test';

// In development, Web Analytics and Speed Insights load debug scripts from
// va.vercel-scripts.com. The stub takes their place and records the event that
// each script sends for this page: the output of the queued beforeSend, or the
// page URL as it is when no beforeSend exists.
const STUB = `
  (function () {
    var sent = (window.__telemetrySent = window.__telemetrySent || {});
    [['vaq', 'pageview'], ['siq', 'vital']].forEach(function (pair) {
      var entry = (window[pair[0]] || []).find(function (item) { return item[0] === 'beforeSend'; });
      var event = { type: pair[1], url: location.href };
      sent[pair[0]] = entry ? entry[1](event) : event;
    });
  })();
`;

test('sends no OAuth code or state to Vercel from the GitHub sign-in return', async ({ page }) => {
  await page.route('https://va.vercel-scripts.com/**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/javascript', body: STUB }),
  );
  // The code must stay in the URL while the scripts run. The GitHub button
  // removes it when the exchange ends, so the exchange gets no answer.
  await page.addInitScript(() => sessionStorage.setItem('github_adult_text_version', '2026-12-19'));
  await page.route('**/users/authenticate/github', () => new Promise<void>(() => {}));

  await page.goto('/?code=fake-code&state=fake-state');
  await expect(page).toHaveURL(/\/sign-in\?code=fake-code/);

  const recorded = () => page.evaluate(() => Object.keys((window as any).__telemetrySent ?? {}).sort());
  await expect.poll(recorded).toEqual(['siq', 'vaq']);
  const sent = await page.evaluate(() => (window as any).__telemetrySent);
  expect(sent.vaq.url).toMatch(/\/sign-in$/);
  expect(sent.siq.url).toMatch(/\/sign-in$/);
  expect(JSON.stringify(sent)).not.toContain('fake-code');
  expect(JSON.stringify(sent)).not.toContain('fake-state');
});
