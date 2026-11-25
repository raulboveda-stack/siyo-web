import { test, expect } from '@playwright/test';

for (const viewport of [
  { width: 375, height: 812 },
  { width: 1280, height: 800 },
]) {
  test(`el botón Menú abre el panel con las secciones y el teléfono (${viewport.width}px)`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');
    const menu = page.locator('[data-menu]');
    await expect(menu).toBeHidden();
    await page.getByRole('button', { name: 'Menú' }).click();
    await expect(menu).toBeVisible();
    for (const href of ['/servicio-tecnico/', '/sobre-siyo/', '/contacto/', 'tel:+34646491028']) {
      await expect(menu.locator(`a[href="${href}"]`)).toBeVisible();
    }
  });
}

test('Esc cierra el menú y devuelve el foco al botón', async ({ page }) => {
  await page.goto('/');
  const boton = page.getByRole('button', { name: 'Menú' });
  await boton.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('[data-menu]')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('[data-menu]')).toBeHidden();
  expect(await page.evaluate(() => document.activeElement?.hasAttribute('data-menu-boton'))).toBe(true);
});

test('en móvil no hay fila de enlaces con scroll horizontal', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/');
  await expect(page.locator('header nav[aria-label="Principal"]')).toBeHidden();
});
