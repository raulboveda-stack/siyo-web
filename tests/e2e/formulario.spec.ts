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
  await expect(form.locator('input[name="referencia_interna"]')).not.toBeInViewport();
  await expect(form.locator('input[name="referencia_interna"]')).toHaveAttribute('tabindex', '-1');
  await expect(form.locator('input[name="web"]')).toHaveCount(0);
  await expect(form.locator('a[href="/privacidad/"]')).toBeVisible();
});

async function rellenarValido(page: import('@playwright/test').Page) {
  await page.fill('#f-clinica', 'Clínica Ejemplo');
  await page.fill('#f-contacto', 'Ana Pérez');
  await page.fill('#f-telefono', '646 49 10 28');
  await page.fill('#f-email', 'ana@clinica.es');
  await page.fill('#f-poblacion', 'Logroño');
  await page.selectOption('#f-tipo', 'autoclaves');
  await page.fill('#f-mensaje', 'El autoclave da error E5 al terminar el ciclo.');
  await page.check('input[name="consentimiento"]');
}

test('con el widget de Turnstile sin completar no se envía', async ({ page }) => {
  await page.goto('/contacto/?motivo=averia');
  await page.evaluate(() => {
    const w = document.createElement('div');
    w.className = 'cf-turnstile';
    document.querySelector('form[data-formulario] button[type="submit"]')!.before(w);
  });
  await rellenarValido(page);
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page).toHaveURL(/\/contacto\/\?motivo=averia$/);
  await expect(page.locator('[role="alert"]')).toContainText('verificación anti-spam');
});

test('si el servidor devuelve error, se recupera lo que se había escrito', async ({ page }) => {
  await page.route('**/api/formulario', (route) =>
    route.fulfill({ status: 303, headers: { Location: '/contacto/?motivo=averia&error=envio' } }),
  );
  await page.goto('/contacto/?motivo=averia');
  await rellenarValido(page);
  await page.getByRole('button', { name: 'Enviar' }).click();
  await expect(page).toHaveURL(/error=envio/);
  await expect(page.locator('#f-mensaje')).toHaveValue('El autoclave da error E5 al terminar el ciclo.');
  await expect(page.locator('#f-clinica')).toHaveValue('Clínica Ejemplo');
  await expect(page.locator('input[name="consentimiento"]')).not.toBeChecked();
});

test('accesibilidad: errores enlazados a sus campos y alerta enfocada', async ({ page }) => {
  await page.goto('/contacto/?motivo=averia');
  await expect(page.locator('form[data-formulario]')).toContainText('* Campo obligatorio');
  await page.getByRole('button', { name: 'Enviar' }).click();
  const clinica = page.locator('#f-clinica');
  await expect(clinica).toHaveAttribute('aria-invalid', 'true');
  const idError = await clinica.getAttribute('aria-describedby');
  await expect(page.locator(`#${idError}`)).toHaveText('Indica el nombre de la clínica.');

  await page.goto('/contacto/?motivo=averia&error=turnstile');
  await expect(page.locator('[role="alert"]')).toBeFocused();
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
