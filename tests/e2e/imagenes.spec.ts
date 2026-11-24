import { test, expect } from '@playwright/test';

test('la franja de venta de la portada tiene foto optimizada con crédito', async ({ page }) => {
  await page.goto('/');
  const foto = page.locator('[data-foto-venta] img');
  await expect(foto).toHaveAttribute('alt', /gabinete dental/i);
  await expect(foto).toHaveAttribute('src', /\/_astro\/.+\.(webp|avif)$/);
  await expect(foto).toHaveAttribute('width', /\d+/);
  await expect(foto).toHaveAttribute('loading', 'lazy');
  await expect(page.locator('[data-foto-venta] figcaption')).toContainText('Daniel Frank');
});

test('la página de sillones muestra su foto con crédito', async ({ page }) => {
  await page.goto('/servicio-tecnico/sillones-dentales/');
  const foto = page.locator('[data-foto-equipo] img');
  await expect(foto).toHaveAttribute('src', /\/_astro\/.+\.(webp|avif)$/);
  await expect(foto).toHaveAttribute('alt', /sillón dental/i);
  await expect(page.locator('[data-foto-equipo] figcaption')).toContainText('Ozkan Guner');
});

test('los tipos sin foto no muestran figura vacía', async ({ page }) => {
  await page.goto('/servicio-tecnico/autoclaves/');
  await expect(page.locator('[data-foto-equipo]')).toHaveCount(0);
});

test('las imágenes cargan correctamente', async ({ page }) => {
  for (const ruta of ['/', '/servicio-tecnico/sillones-dentales/']) {
    await page.goto(ruta);
    const img = page.locator('[data-foto-venta] img, [data-foto-equipo] img').first();
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  }
});
