import { test, expect } from '@playwright/test';

const ocultarDireccion = process.env.SIYO_TEST_OCULTAR_DIRECCION === '1';

test('el mapa solo se carga al pulsar "Ver mapa"', async ({ page }) => {
  test.skip(ocultarDireccion, 'sin dirección no hay mapa');
  const aGoogle: string[] = [];
  page.on('request', (r) => {
    if (new URL(r.url()).hostname.endsWith('google.com')) aGoogle.push(r.url());
  });
  await page.goto('/contacto/', { waitUntil: 'networkidle' });
  await expect(page.locator('iframe')).toHaveCount(0);
  expect(aGoogle).toEqual([]);

  await page.getByRole('button', { name: 'Ver mapa' }).click();
  await expect(page.locator('iframe[src*="google.com/maps"]')).toHaveCount(1);
});

test('muestra teléfono, horario y (si procede) dirección', async ({ page }) => {
  await page.goto('/contacto/');
  const datos = page.locator('[data-datos-contacto]');
  await expect(datos).toContainText('646 49 10 28');
  await expect(datos).toContainText('Lunes a viernes');
  if (ocultarDireccion) {
    await expect(datos).not.toContainText('Sta. Isabel');
    await expect(page.getByRole('button', { name: 'Ver mapa' })).toHaveCount(0);
  } else {
    await expect(datos).toContainText('C. Sta. Isabel, 4');
  }
});

test('contacto tiene el contenedor del formulario', async ({ page }) => {
  await page.goto('/contacto/');
  await expect(page.locator('#formulario')).toHaveCount(1);
});

test('contacto enlaza a Instagram', async ({ page }) => {
  await page.goto('/contacto/');
  const ig = page.locator('[data-datos-contacto] a[href="https://www.instagram.com/siyo_dental/"]');
  await expect(ig).toBeVisible();
  await expect(ig).toContainText('@siyo_dental');
  await expect(ig).toHaveAttribute('rel', /noopener/);
});

test('el pie muestra el icono de Instagram con nombre accesible', async ({ page }) => {
  await page.goto('/');
  const ig = page.locator('footer a[aria-label="SIYO Dental en Instagram"]');
  await expect(ig).toHaveAttribute('href', 'https://www.instagram.com/siyo_dental/');
  await expect(ig.locator('svg')).toHaveCount(1);
});

for (const ruta of ['/aviso-legal/', '/privacidad/', '/cookies/', '/sobre-siyo/']) {
  test(`${ruta} responde 200`, async ({ page }) => {
    const res = await page.goto(ruta);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
  });
}

test('ruta inexistente muestra la 404 con enlace a inicio', async ({ page }) => {
  await page.goto('/no-existe/');
  await expect(page.locator('h1')).toContainText('no existe');
  await expect(page.locator('main a[href="/"]')).toBeVisible();
});
