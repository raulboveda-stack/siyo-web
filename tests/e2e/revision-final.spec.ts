import { test, expect } from '@playwright/test';

const VERDE_OSCURO = 'rgb(31, 77, 58)';

test('el anillo de foco se ve sobre las superficies oscuras', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab'); // salto al contenido
  await page.keyboard.press('Tab'); // logo de la cabecera
  const colorLogo = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineColor);
  expect(colorLogo).not.toBe(VERDE_OSCURO);
  await page.locator('.hero a.boton').first().focus();
  const colorHero = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineColor);
  expect(colorHero).not.toBe(VERDE_OSCURO);
});

test('con el menú abierto el foco no sale al contenido de detrás', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Menú' }).click();
  await page.locator('[data-menu] a').last().focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
  const fuera = await page.evaluate(() => {
    const el = document.activeElement;
    return Boolean(el && el !== document.body && !document.querySelector('[data-menu]')!.contains(el));
  });
  expect(fuera).toBe(false);
  await page.keyboard.press('Escape');
  expect(await page.locator('main').evaluate((m) => (m as HTMLElement).inert)).toBe(false);
});

test.describe('pila de tarjetas', () => {
  // Sin scroll suave para que las posiciones sean deterministas; el apilado (sticky) no depende del movimiento.
  test.use({ reducedMotion: 'reduce', viewport: { width: 1280, height: 720 } });

  test('la tarjeta apilada que recibe el foco queda por encima', async ({ page }) => {
    await page.goto('/servicio-tecnico/');
    // Final de la pila en el borde inferior: todas las tarjetas quedan apiladas una sobre otra.
    await page.evaluate(() => {
      const ul = document.querySelector('[data-tipos-equipo]')!;
      window.scrollTo(0, ul.getBoundingClientRect().bottom + window.scrollY - window.innerHeight);
    });
    const tarjetas = page.locator('[data-tipos-equipo] a');
    await tarjetas.nth(5).focus();
    await page.keyboard.press('Shift+Tab');
    const resultado = await tarjetas.nth(4).evaluate((a) => {
      const r = a.getBoundingClientRect();
      const x = r.left + r.width / 4;
      const y = r.top + r.height / 2;
      return { enPantalla: y > 0 && y < window.innerHeight, encima: a.contains(document.elementFromPoint(x, y)) };
    });
    expect(resultado.enPantalla).toBe(true);
    expect(resultado.encima).toBe(true);
  });
});

test('el marquee tiene un botón para pausarlo', async ({ page }) => {
  await page.goto('/');
  const boton = page.locator('[data-marquee]').getByRole('button', { name: 'Pausar animación' });
  await expect(boton).toHaveAttribute('aria-pressed', 'false');
  await boton.click();
  await expect(boton).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.move(5, 700); // fuera del marquee: la pausa no puede venir del hover
  await boton.blur();
  const estado = await page.locator('[data-marquee-pista]').evaluate((p) => getComputedStyle(p).animationPlayState);
  expect(estado).toBe('paused');
});
