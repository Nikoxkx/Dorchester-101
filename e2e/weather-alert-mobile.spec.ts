import { expect, test } from '@playwright/test';

const event = 'Winter Storm Warning';
const headline = 'Heavy snow and strong winds are expected throughout the Boston area. Avoid unnecessary travel.';
const payload = {
  status: 'live',
  source: { name: 'nws', url: 'https://weather.gov/', office: null, grid: null },
  point: { lat: 42.3016, lon: -71.0676, city: 'Boston', state: 'MA', timeZone: 'America/New_York' },
  fetchedAt: '2026-12-20T12:00:00Z', issuedAt: null, current: null,
  hourly: [], daily: [], days: [], astronomy: null, alertsStatus: 'live',
  alerts: [{
    id: 'test-warning', event, severity: 'Severe', certainty: null, urgency: null,
    headline, description: 'Avoid unnecessary travel.', instruction: 'Stay inside.', senderName: null,
    areas: 'Boston', onset: null, ends: '2026-12-21T12:00:00Z', expires: null, url: 'https://weather.gov/',
  }],
};

test.describe('weather warnings on phones', () => {
  for (const language of ['en', 'ar'] as const) {
    for (const width of [320, 390]) {
      test(`${language} warning remains readable at ${width}px`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name !== 'Mobile Chrome');
        await page.setViewportSize({ width, height: 844 });
        await page.addInitScript(({ language }) => {
          localStorage.setItem('dor101-settings', JSON.stringify({ state: { language, weatherEnabled: true, autoRefresh: false }, version: 6 }));
          localStorage.setItem('dor101-privacy-choice', JSON.stringify({ state: { choice: 'decline' }, version: 1 }));
        }, { language });
        await page.route('**/api/weather', route => route.fulfill({ json: payload }));
        await page.goto('/');
        const banner = page.getByRole('alert').filter({ hasText: event });
        await expect(banner).toBeVisible();
        await expect(banner.getByText(headline)).toBeVisible();
        const link = banner.getByRole('link');
        await expect(link).toHaveAttribute('href', '/weather#alerts');
        const textBox = await banner.getByText(headline).boundingBox();
        const linkBox = await link.boundingBox();
        expect(textBox).not.toBeNull();
        expect(linkBox).not.toBeNull();
        expect(textBox!.width).toBeGreaterThan(150);
        expect(linkBox!.y).toBeGreaterThanOrEqual(textBox!.y + textBox!.height - 1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(2);
        await link.click();
        await expect(page).toHaveURL(/\/weather#alerts$/);
        await expect(page.locator('#alerts').getByText('Stay inside.')).toBeVisible();
      });
    }
  }
});
