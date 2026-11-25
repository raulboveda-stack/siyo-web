import { test, expect } from '@playwright/test';

const tipos = [
  { slug: 'sillones-dentales', titulo: 'Sillones dentales' },
  { slug: 'autoclaves', titulo: 'Autoclaves' },
  { slug: 'radiologia-dental', titulo: 'Radiología dental' },
  { slug: 'compresores', titulo: 'Compresores' },
  { slug: 'aspiracion', titulo: 'Aspiración' },
  { slug: 'instrumental-rotatorio', titulo: 'Instrumental rotatorio' },
];

test('el índice lista los 6 tipos en orden', async ({ page }) => {
  await page.goto('/servicio-tecnico/');
  const hrefs = await page.locator('[data-tipos-equipo] a').evaluateAll((as) =>
    as.map((a) => a.getAttribute('href')),
  );
  expect(hrefs).toEqual(tipos.map((t) => `/servicio-tecnico/${t.slug}/`));
});

for (const { slug, titulo } of tipos) {
  test(`página de ${slug}`, async ({ page }) => {
    const res = await page.goto(`/servicio-tecnico/${slug}/`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(titulo);
    await expect(page.locator(`main a[href="/contacto/?motivo=averia&equipo=${slug}"]`).first()).toBeVisible();

    const wa = await page.locator('main a[href^="https://wa.me/"]').first().getAttribute('href');
    expect(decodeURIComponent(new URL(wa!).searchParams.get('text')!)).toContain(titulo);

    const bloques = await page.locator('script[type="application/ld+json"]').allTextContents();
    const migas = bloques.map((b) => JSON.parse(b)).find((ld) => ld['@type'] === 'BreadcrumbList');
    expect(migas.itemListElement).toHaveLength(3);
  });
}

for (const ruta of ['/servicio-tecnico/', '/']) {
  test(`cada tarjeta de equipo lleva su foto (${ruta})`, async ({ page }) => {
    await page.goto(ruta);
    const tarjetas = page.locator('[data-tipos-equipo] a');
    await expect(tarjetas).toHaveCount(6);
    for (const t of await tarjetas.all()) {
      const slug = (await t.getAttribute('href'))!.split('/').filter(Boolean).pop();
      await t.scrollIntoViewIfNeeded();
      await expect(t.locator(`[data-foto-tarjeta="${slug}"] img`)).toBeVisible();
    }
  });
}

test('cada tarjeta muestra su número', async ({ page }) => {
  await page.goto('/servicio-tecnico/');
  const numeros = await page.locator('[data-tipos-equipo] .tarjeta__numero').allTextContents();
  expect(numeros.map((n) => n.trim())).toEqual(['01', '02', '03', '04', '05', '06']);
});
