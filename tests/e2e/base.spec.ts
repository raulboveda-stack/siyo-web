import { test, expect } from '@playwright/test';

test('portada tiene lang es y un único h1', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  await expect(page.locator('h1')).toHaveCount(1);
});

test('header enlaza secciones', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header');
  for (const href of ['/servicio-tecnico/', '/sobre-siyo/', '/contacto/']) {
    await expect(header.locator(`a[href="${href}"]`).first()).toBeAttached();
  }
});

test('no carga recursos de terceros', async ({ page }) => {
  const externas: string[] = [];
  page.on('request', (req) => {
    const host = new URL(req.url()).hostname;
    if (host !== 'localhost') externas.push(req.url());
  });
  await page.goto('/', { waitUntil: 'networkidle' });
  expect(externas).toEqual([]);
});
