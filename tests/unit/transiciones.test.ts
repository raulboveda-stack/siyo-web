import { describe, it, expect } from 'vitest';
import { slugEquipoDesdeRuta, NOMBRE_TRANSICION_FOTO } from '../../src/lib/transiciones';

describe('slugEquipoDesdeRuta', () => {
  it('devuelve el slug de una página de equipo', () => {
    expect(slugEquipoDesdeRuta('/servicio-tecnico/autoclaves/')).toBe('autoclaves');
    expect(slugEquipoDesdeRuta('/servicio-tecnico/autoclaves')).toBe('autoclaves');
  });
  it('devuelve null fuera de una página de equipo', () => {
    expect(slugEquipoDesdeRuta('/servicio-tecnico/')).toBeNull();
    expect(slugEquipoDesdeRuta('/contacto/')).toBeNull();
    expect(slugEquipoDesdeRuta('/servicio-tecnico/a/b/')).toBeNull();
    expect(slugEquipoDesdeRuta('/otra/servicio-tecnico/autoclaves/')).toBeNull();
  });
});

describe('NOMBRE_TRANSICION_FOTO', () => {
  it('coincide con el nombre fijo de la cabecera de la página de equipo', () => {
    expect(NOMBRE_TRANSICION_FOTO).toBe('foto-equipo');
  });
});
