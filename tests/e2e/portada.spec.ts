import { test, expect } from '@playwright/test';

test('h1 de la portada', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Servicio técnico y equipamiento dental en La Rioja');
});

for (const viewport of [
  { width: 375, height: 812 },
  { width: 1280, height: 800 },
]) {
  test(`los dos caminos están en el primer pantallazo (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const averia = page.getByRole('link', { name: 'Tengo una avería' }).first();
    const equipar = page.getByRole('link', { name: 'Equipar mi clínica' }).first();
    await expect(averia).toHaveAttribute('href', '/contacto/?motivo=averia');
    await expect(equipar).toHaveAttribute('href', '/contacto/?motivo=presupuesto');
    await expect(averia).toBeInViewport();
    await expect(equipar).toBeInViewport();
  });
}

test('sección de tipos con 6 tarjetas', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-tipos-equipo] a')).toHaveCount(6);
});

test('sin reseñas no se muestra la sección', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-seccion="resenas"]')).toHaveCount(0);
});

test('menciona la zona de servicio', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('[data-seccion="zona"]')).toContainText('La Rioja');
});
