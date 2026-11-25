import { test, expect } from '@playwright/test';

test('activa las transiciones entre páginas', async ({ page }) => {
  await page.goto('/');
  const hay = await page.evaluate(() => {
    const buscar = (reglas: CSSRuleList): boolean =>
      Array.from(reglas).some((r) => r.cssText.includes('@view-transition') || ('cssRules' in r && buscar((r as CSSGroupingRule).cssRules)));
    return Array.from(document.styleSheets).some((s) => buscar(s.cssRules));
  });
  expect(hay).toBe(true);
});

test.describe('con reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('los elementos .revelar quedan visibles y sin animación', async ({ page }) => {
    await page.goto('/');
    const estados = await page.locator('.revelar, .revelar-foto').evaluateAll((els) =>
      els.map((el) => {
        const cs = getComputedStyle(el);
        return { foto: el.classList.contains('revelar-foto'), opacity: cs.opacity, animacion: cs.animationName, clip: cs.clipPath };
      }),
    );
    expect(estados.filter((e) => !e.foto).length).toBeGreaterThan(0);
    for (const e of estados) {
      expect(e.opacity).toBe('1');
      expect(e.animacion).toBe('none');
      if (e.foto) expect(e.clip).toBe('none');
    }
  });
});
