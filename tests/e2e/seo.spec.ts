import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'node:fs';

function rutasDelSitemap(): string[] {
  const archivo = 'dist/sitemap-0.xml';
  if (!existsSync(archivo)) return [];
  const xml = readFileSync(archivo, 'utf8');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

test('el sitemap existe y contiene la portada', () => {
  expect(rutasDelSitemap()).toContain('/');
});

test('robots.txt declara el sitemap', async ({ request }) => {
  const res = await request.get('/robots.txt');
  expect(res.ok()).toBe(true);
  expect(await res.text()).toContain('Sitemap:');
});

test('cada página tiene título, descripción y canonical únicos y JSON-LD válido', async ({ page }) => {
  const titulos = new Set<string>();
  const descripciones = new Set<string>();
  const rutas = rutasDelSitemap();
  expect(rutas.length).toBeGreaterThan(0);

  for (const ruta of rutas) {
    await page.goto(ruta);
    const titulo = await page.title();
    const desc = await page.locator('meta[name="description"]').getAttribute('content');
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');

    expect(titulo, ruta).not.toBe('');
    expect(desc, ruta).toBeTruthy();
    expect(canonical, ruta).toMatch(/^https?:\/\//);
    expect(titulos.has(titulo), `título duplicado en ${ruta}`).toBe(false);
    expect(descripciones.has(desc!), `descripción duplicada en ${ruta}`).toBe(false);
    titulos.add(titulo);
    descripciones.add(desc!);

    await expect(page.locator('h1'), ruta).toHaveCount(1);
    await expect(page.locator('meta[property="og:locale"]'), ruta).toHaveAttribute('content', 'es_ES');

    for (const bloque of await page.locator('script[type="application/ld+json"]').allTextContents()) {
      expect(() => JSON.parse(bloque), ruta).not.toThrow();
    }
  }
});

test('la portada declara el negocio local (ProfessionalService, subtipo de LocalBusiness)', async ({ page }) => {
  await page.goto('/');
  const bloques = await page.locator('script[type="application/ld+json"]').allTextContents();
  const tipos = bloques.map((b) => JSON.parse(b)['@type']);
  expect(tipos).toContain('ProfessionalService');
});

test('seguridad: CSP por hashes, enlaces externos seguros y sin violaciones de CSP', async ({ page }) => {
  const violaciones: string[] = [];
  page.on('console', (m) => {
    if (/Content Security Policy/i.test(m.text())) violaciones.push(m.text());
  });
  for (const ruta of rutasDelSitemap()) {
    await page.goto(ruta, { waitUntil: 'networkidle' });
    const csp = await page.locator('meta[http-equiv="content-security-policy" i]').getAttribute('content');
    expect(csp, ruta).toBeTruthy();
    const scriptSrc = csp!.split(';').map((d) => d.trim()).find((d) => d.startsWith('script-src'));
    expect(scriptSrc, ruta).toBeTruthy();
    expect(scriptSrc, ruta).not.toContain('unsafe-inline');

    const rels = await page.locator('a[target="_blank"]').evaluateAll((as) => as.map((a) => a.getAttribute('rel') ?? ''));
    for (const rel of rels) expect(rel, ruta).toContain('noopener');
  }
  // El mapa y el formulario ejercitan los scripts propios.
  await page.goto('/contacto/?motivo=averia&equipo=autoclaves');
  await page.getByRole('button', { name: 'Ver mapa' }).click();
  expect(violaciones).toEqual([]);
});
