import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { buscarProvisionales } from '../../scripts/check-provisional.mjs';

// SIYO confirmó el horario y los textos de servicios y "Sobre SIYO" (2026-12-10).
// Solo pueden seguir provisionales los textos legales, a la espera de los datos del titular.
describe('contenido confirmado por SIYO', () => {
  it('solo quedan provisionales los textos legales', () => {
    const pendientes = buscarProvisionales('src/content', 'src');
    const fueraDeLegales = pendientes.filter((r: string) => !r.includes(`legales${sep}`));
    expect(fueraDeLegales).toEqual([]);
  });

  it('los textos legales llevan los datos del titular y solo falta el dato registral', () => {
    const pendientes = buscarProvisionales('src/content', 'src');
    expect(pendientes).toEqual([join('src', 'content', 'legales', 'aviso-legal.md')]);
    for (const nombre of ['aviso-legal.md', 'privacidad.md', 'cookies.md']) {
      const texto = readFileSync(join('src', 'content', 'legales', nombre), 'utf8');
      expect(texto).not.toMatch(/\[(RAZÓN SOCIAL|CIF|DOMICILIO|EMAIL)\]/);
    }
    const aviso = readFileSync(join('src', 'content', 'legales', 'aviso-legal.md'), 'utf8');
    expect(aviso).toContain('Siyo Dental S.L.');
    expect(aviso).toContain('B13898291');
  });

  it('el horario publicado es de lunes a viernes de 8:00 a 20:00', () => {
    const [empresa] = JSON.parse(readFileSync(join('src', 'content', 'empresa.json'), 'utf8'));
    expect(empresa.horario).toEqual([{ dias: 'Lunes a viernes', horas: '8:00 a 20:00' }]);
  });
});
