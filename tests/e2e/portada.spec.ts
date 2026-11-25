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

test('el hero muestra una foto', async ({ page }) => {
  await page.goto('/');
  const img = page.locator('[data-hero-foto] img');
  await expect(img).toBeVisible();
  expect((await img.getAttribute('alt'))?.trim()).toBeTruthy();
});

test('el marquee lista los servicios una vez para lectores de pantalla', async ({ page }) => {
  await page.goto('/');
  const marquee = page.locator('[data-marquee]');
  for (const t of ['Reparación', 'Mantenimiento', 'Venta']) await expect(marquee).toContainText(t);
  await expect(marquee.locator('[aria-hidden="true"]')).toHaveCount(1);
});

test.describe('con reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('el marquee no se mueve', async ({ page }) => {
    await page.goto('/');
    const nombres = await page.locator('[data-marquee-pista]').evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName));
    expect(nombres.length).toBeGreaterThan(0);
    for (const n of nombres) expect(n).toBe('none');
  });
});

test('las secciones de la portada están numeradas', async ({ page }) => {
  await page.goto('/');
  const textos = await page.locator('main .numero-seccion').allTextContents();
  expect(textos.map((t) => t.trim().slice(0, 2))).toEqual(['01', '02', '03', '04']);
});

test("la portada explica cómo trabajamos en 4 pasos", async ({ page }) => {
  await page.goto("/");
  const pasos = page.locator("[data-como-trabajamos] li");
  await expect(pasos).toHaveCount(4);
  await expect(pasos.first()).toContainText("Nos cuentas la avería");
});
