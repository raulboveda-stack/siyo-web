import { test, expect } from '@playwright/test';

test('se rellena desde la URL: avería en autoclaves', async ({ page }) => {
  await page.goto('/contacto/?motivo=averia&equipo=autoclaves');
  await expect(page.locator('input[name="motivo"][value="averia"]')).toBeChecked();
  await expect(page.locator('select[name="tipoEquipo"]')).toHaveValue('autoclaves');
  await expect(page.locator('input[name="fotos"]')).toBeVisible();
});

test('en presupuesto no se piden fotos', async ({ page }) => {
  await page.goto('/contacto/?motivo=presupuesto');
  await expect(page.locator('input[name="motivo"][value="presupuesto"]')).toBeChecked();
  await expect(page.locator('input[name="fotos"]')).toBeHidden();
});

test('enviar vacío muestra errores sin navegar', async ({ page }) => {
  await page.goto('/contacto/?motivo=averia');
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page).toHaveURL(/\/contacto\/\?motivo=averia$/);
  await expect(page.locator('[data-error-campo="clinica"]')).toBeVisible();
  await expect(page.locator('[data-error-campo="consentimiento"]')).toBeVisible();
});

test('muestra el error que llega del servidor', async ({ page }) => {
  await page.goto('/contacto/?motivo=averia&error=turnstile');
  await expect(page.locator('[role="alert"]')).toContainText('verificación');
});

test('el formulario apunta a la API con método POST multipart', async ({ page }) => {
  await page.goto('/contacto/');
  const form = page.locator('form[data-formulario]');
  await expect(form).toHaveAttribute('action', '/api/formulario');
  await expect(form).toHaveAttribute('method', 'post');
  await expect(form).toHaveAttribute('enctype', 'multipart/form-data');
  await expect(form.locator('input[name="web"]')).not.toBeInViewport();
  await expect(form.locator('input[name="web"]')).toHaveAttribute('tabindex', '-1');
  await expect(form.locator('a[href="/privacidad/"]')).toBeVisible();
});

test.describe('móvil', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('el botón Enviar es clicable y no lo tapa la barra', async ({ page }) => {
    await page.goto('/contacto/');
    const boton = page.getByRole('button', { name: 'Enviar' });
    await boton.scrollIntoViewIfNeeded();
    const caja = await boton.boundingBox();
    const barra = await page.locator('[data-barra-movil]').boundingBox();
    expect(caja!.y + caja!.height).toBeLessThanOrEqual(barra!.y);
    await boton.click({ trial: true });
  });
});
