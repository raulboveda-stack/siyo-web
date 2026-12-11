import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { buscarProvisionales } from '../../scripts/check-provisional.mjs';

// SIYO confirmó el horario y los textos de servicios y "Sobre SIYO" (2026-12-10).
// Los textos legales se completaron con la certificación registral (2026-12-11).
describe('contenido confirmado por SIYO', () => {
  it('solo quedan provisionales los textos legales', () => {
    const pendientes = buscarProvisionales('src/content', 'src');
    const fueraDeLegales = pendientes.filter((r: string) => !r.includes(`legales${sep}`));
    expect(fueraDeLegales).toEqual([]);
  });

  it('no queda ningún contenido provisional: los textos legales están completos', () => {
    expect(buscarProvisionales('src/content', 'src')).toEqual([]);
    for (const nombre of ['aviso-legal.md', 'privacidad.md', 'cookies.md']) {
      const texto = readFileSync(join('src', 'content', 'legales', nombre), 'utf8');
      expect(texto).not.toMatch(/\[(RAZÓN SOCIAL|CIF|DOMICILIO|EMAIL|DATOS REGISTRALES)[^\]]*\]/);
    }
    const aviso = readFileSync(join('src', 'content', 'legales', 'aviso-legal.md'), 'utf8');
    expect(aviso).toContain('Siyo Dental S.L.');
    expect(aviso).toContain('B13898291');
    // Certificación del Registro Mercantil de La Rioja (8 de junio de 2023).
    expect(aviso).toContain('Registro Mercantil de La Rioja, tomo 891, folio 173, hoja LO-20324, inscripción 1.ª');
  });

  it('el horario publicado es de lunes a viernes de 8:00 a 20:00', () => {
    const [empresa] = JSON.parse(readFileSync(join('src', 'content', 'empresa.json'), 'utf8'));
    expect(empresa.horario).toEqual([{ dias: 'Lunes a viernes', horas: '8:00 a 20:00' }]);
  });
});
