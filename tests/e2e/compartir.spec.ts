import { test, expect } from '@playwright/test';
import sharp from 'sharp';

for (const ruta of ['/', '/servicio-tecnico/autoclaves/', '/contacto/']) {
  test(`${ruta} tiene imagen para compartir 1200×630`, async ({ page, request }) => {
    await page.goto(ruta);
    const og = await page.locator('meta[property="og:image"]').getAttribute('content');
    expect(og).toMatch(/^https?:\/\/.+\/og-siyo\.jpg$/);
    await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute('content', /SIYO Dental/);
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');
    const res = await request.get(new URL(og!).pathname);
    expect(res.status()).toBe(200);
    const meta = await sharp(await res.body()).metadata();
    expect([meta.width, meta.height]).toEqual([1200, 630]);
  });
}
