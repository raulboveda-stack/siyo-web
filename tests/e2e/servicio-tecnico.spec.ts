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
