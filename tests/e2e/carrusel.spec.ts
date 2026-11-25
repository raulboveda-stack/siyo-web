import { test, expect } from '@playwright/test';

test('la portada muestra los trabajos en un carrusel horizontal con foto', async ({ page }) => {
  await page.goto('/');
  const carrusel = page.locator('[data-carrusel]');
  await expect(carrusel).toHaveCount(1);
  const estilo = await carrusel.evaluate((el) => ({ x: getComputedStyle(el).overflowX, snap: getComputedStyle(el).scrollSnapType }));
  expect(estilo.x).toBe('auto');
  expect(estilo.snap).toContain('x');
  await expect(carrusel.locator('a')).toHaveCount(6);
  await expect(carrusel.locator('a img')).toHaveCount(6);
});

test.describe('escritorio', () => {
  test.use({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });

  test('las flechas del carrusel avanzan y retroceden', async ({ page }) => {
    await page.goto('/');
    const carrusel = page.locator('[data-carrusel]');
    const anterior = page.getByRole('button', { name: 'Trabajo anterior' });
    const siguiente = page.getByRole('button', { name: 'Trabajo siguiente' });
    await carrusel.scrollIntoViewIfNeeded();
    await expect(anterior).toBeDisabled();
    await siguiente.click();
    await expect.poll(() => carrusel.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(anterior).toBeEnabled();
    await anterior.click();
    await expect.poll(() => carrusel.evaluate((el) => el.scrollLeft)).toBe(0);
  });
});

test.describe('móvil', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('se intuye la siguiente foto (la diapositiva es más estrecha que la pantalla)', async ({ page }) => {
    await page.goto('/');
    const ancho = await page.locator('[data-carrusel] li').first().evaluate((li) => li.getBoundingClientRect().width);
    expect(ancho).toBeLessThan(375 * 0.9);
  });
});
