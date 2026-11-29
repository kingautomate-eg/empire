// Smoke: the live game boots clean on a phone viewport and core screens render.
import { test, expect } from '@playwright/test';
const BASE = 'https://kingautomate-eg.github.io/empire/?skip=1';
test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
test('boots without console errors, all tabs render', async ({ page }) => {
  const errors = [];
  page.on('pageerror', e => errors.push(String(e)));
  await page.goto(BASE, { waitUntil: 'load' });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'load' });
  for(const tab of ['home', 'empire', 'map', 'shop', 'tasks', 'champs', 'settings']){
    await page.evaluate(t => { location.hash = '#/' + t; }, tab);
    await page.waitForTimeout(400);
    await expect(page.locator('#app')).toBeVisible();
  }
  expect(errors).toEqual([]);
});
