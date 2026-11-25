import { test, expect } from '@playwright/test';

test('la franja de venta de la portada tiene foto optimizada sin crédito visible', async ({ page }) => {
  await page.goto('/');
  const foto = page.locator('[data-foto-venta] img');
  await expect(foto).toHaveAttribute('alt', /gabinete dental/i);
  await expect(foto).toHaveAttribute('src', /\/_astro\/.+\.(webp|avif)$/);
  await expect(foto).toHaveAttribute('width', /\d+/);
  await expect(foto).toHaveAttribute('loading', 'lazy');
  await expect(page.locator('[data-foto-venta] figcaption')).toHaveCount(0);
});

test('la página de sillones muestra su foto sin crédito visible', async ({ page }) => {
  await page.goto('/servicio-tecnico/sillones-dentales/');
  const foto = page.locator('[data-foto-equipo] img');
  await expect(foto).toHaveAttribute('src', /\/_astro\/.+\.(webp|avif)$/);
  await expect(foto).toHaveAttribute('alt', /sillón dental/i);
  await expect(page.locator('[data-foto-equipo] figcaption')).toHaveCount(0);
});

for (const slug of ['sillones-dentales', 'autoclaves', 'radiologia-dental', 'compresores', 'aspiracion', 'instrumental-rotatorio']) {
  test(`la página de ${slug} tiene foto optimizada con texto alternativo`, async ({ page }) => {
    await page.goto(`/servicio-tecnico/${slug}/`);
    const foto = page.locator('[data-foto-equipo] img');
    await expect(foto).toHaveAttribute('src', /\/_astro\/.+\.(webp|avif)$/);
    await expect(foto).toHaveAttribute('alt', /.{10,}/);
  });
}

test('las imágenes cargan correctamente', async ({ page }) => {
  for (const ruta of ['/', '/servicio-tecnico/sillones-dentales/']) {
    await page.goto(ruta);
    const img = page.locator('[data-foto-venta] img, [data-foto-equipo] img').first();
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
  }
});

test('el hero no repite la foto de la tarjeta de sillones', async ({ page }) => {
  await page.goto('/');
  const base = (src: string | null) => (src ?? '').split('/').pop()!.split('.')[0];
  const hero = base(await page.locator('[data-hero-foto] img').getAttribute('src'));
  const sillones = base(await page.locator('[data-foto-tarjeta="sillones-dentales"] img').getAttribute('src'));
  expect(hero).toBeTruthy();
  expect(hero).not.toBe(sillones);
});
