import { test, expect } from '@playwright/test';

test('favicon.ico existe y es un icono', async ({ request }) => {
  const res = await request.get('/favicon.ico');
  expect(res.status()).toBe(200);
  const b = await res.body();
  expect([...b.subarray(0, 4)]).toEqual([0, 0, 1, 0]); // cabecera ICO
});

test('la cabecera enlaza icono de iPhone y manifiesto válido', async ({ page, request }) => {
  await page.goto('/');
  const apple = await page.locator('link[rel="apple-touch-icon"]').getAttribute('href');
  expect((await request.get(apple!)).status()).toBe(200);
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  const manifiesto = await (await request.get(href!)).json();
  expect(manifiesto.name).toBe('SIYO Dental');
  const tamanos = manifiesto.icons.map((i: { sizes: string }) => i.sizes);
  expect(tamanos).toEqual(expect.arrayContaining(['192x192', '512x512']));
  for (const i of manifiesto.icons) expect((await request.get(i.src)).status()).toBe(200);
});
