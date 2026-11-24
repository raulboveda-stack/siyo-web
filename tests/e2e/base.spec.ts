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

test.describe('móvil', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('barra móvil visible con tel y wa', async ({ page }) => {
    await page.goto('/');
    const barra = page.locator('[data-barra-movil]');
    await expect(barra.locator('a[href="tel:+34646491028"]')).toBeVisible();
    await expect(barra.locator('a[href^="https://wa.me/34646491028"]')).toBeVisible();
  });

  test('barra no tapa el pie', async ({ page }) => {
    await page.goto('/');
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const ultimo = await page.locator('footer a').last().boundingBox();
    const barra = await page.locator('[data-barra-movil]').boundingBox();
    expect(ultimo && barra).toBeTruthy();
    expect(ultimo!.y + ultimo!.height).toBeLessThanOrEqual(barra!.y);
  });
});

test('barra móvil oculta en escritorio', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('[data-barra-movil]')).toBeHidden();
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
