import { test, expect } from '@playwright/test';

const tipos = [
  { slug: 'sillones-dentales', titulo: 'Sillones dentales', h1: 'Reparación de sillones dentales en Logroño' },
  { slug: 'autoclaves', titulo: 'Autoclaves', h1: 'Reparación de autoclaves en Logroño' },
  { slug: 'radiologia-dental', titulo: 'Radiología dental', h1: 'Servicio técnico de radiología dental en Logroño' },
  { slug: 'compresores', titulo: 'Compresores', h1: 'Reparación de compresores dentales en Logroño' },
  { slug: 'aspiracion', titulo: 'Aspiración', h1: 'Reparación de aspiración dental en Logroño' },
  { slug: 'instrumental-rotatorio', titulo: 'Instrumental rotatorio', h1: 'Reparación de instrumental rotatorio en Logroño' },
];

test('el índice lista los 6 tipos en orden', async ({ page }) => {
  await page.goto('/servicio-tecnico/');
  const hrefs = await page.locator('[data-tipos-equipo] a').evaluateAll((as) =>
    as.map((a) => a.getAttribute('href')),
  );
  expect(hrefs).toEqual(tipos.map((t) => `/servicio-tecnico/${t.slug}/`));
});

for (const { slug, titulo, h1 } of tipos) {
  test(`página de ${slug}`, async ({ page }) => {
    const res = await page.goto(`/servicio-tecnico/${slug}/`);
    expect(res?.status()).toBe(200);
    await expect(page.locator('h1')).toHaveText(h1);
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

test('cada página de equipo declara su servicio (schema Service) enlazado a la empresa', async ({ page }) => {
  for (const { slug } of tipos) {
    await page.goto(`/servicio-tecnico/${slug}/`);
    const bloques = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((b) => JSON.parse(b));
    const servicio = bloques.find((ld) => ld['@type'] === 'Service');
    expect(servicio, slug).toBeTruthy();
    expect(servicio.url).toMatch(new RegExp(`/servicio-tecnico/${slug}/$`));
    expect(servicio.provider['@id']).toMatch(/#empresa$/);
    expect(servicio.name).toBe(tipos.find((t) => t.slug === slug)!.h1);
  }
});
