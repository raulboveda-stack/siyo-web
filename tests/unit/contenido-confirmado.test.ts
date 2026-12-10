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

  it('el horario publicado es de lunes a viernes de 8:00 a 20:00', () => {
    const [empresa] = JSON.parse(readFileSync(join('src', 'content', 'empresa.json'), 'utf8'));
    expect(empresa.horario).toEqual([{ dias: 'Lunes a viernes', horas: '8:00 a 20:00' }]);
  });
});
