import { test, expect } from '@playwright/test';

test('en escritorio con ratón aparece el cursor propio', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.mouse.move(400, 300);
  await page.mouse.move(420, 320);
  const cursor = page.locator('[data-cursor]');
  await expect(cursor).toHaveCount(1);
  await expect(cursor).toHaveAttribute('aria-hidden', 'true');
  expect(await cursor.evaluate((el) => getComputedStyle(el).pointerEvents)).toBe('none');
});

test.describe('con reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('no hay cursor propio', async ({ page }) => {
    await page.goto('/');
    await page.mouse.move(400, 300);
    await expect(page.locator('[data-cursor]')).toHaveCount(0);
  });
});

test.describe('en táctil', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 375, height: 812 } });
  test('no hay cursor propio', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await expect(page.locator('[data-cursor]')).toHaveCount(0);
  });
});
