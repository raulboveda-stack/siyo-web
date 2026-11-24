import { describe, it, expect } from 'vitest';
import { enlaceTel, enlaceWhatsApp, formatoVisible } from '../../src/lib/telefono';

describe('enlaceTel', () => {
  it.each(['646 49 10 28', '+34 646491028', '0034646491028', '646-49-10-28'])(
    'normaliza %s a tel:+34646491028',
    (numero) => {
      expect(enlaceTel(numero)).toBe('tel:+34646491028');
    },
  );

  it('rechaza números que no tienen 9 dígitos', () => {
    expect(() => enlaceTel('123')).toThrow('Teléfono no válido');
  });
});

describe('enlaceWhatsApp', () => {
  it('incluye el mensaje codificado', () => {
    expect(enlaceWhatsApp('646 49 10 28', 'Avería en autoclave')).toBe(
      'https://wa.me/34646491028?text=Aver%C3%ADa%20en%20autoclave',
    );
  });

  it('sin mensaje no añade el parámetro text', () => {
    expect(enlaceWhatsApp('646 49 10 28')).toBe('https://wa.me/34646491028');
  });
});

describe('formatoVisible', () => {
  it('agrupa como 3-2-2-2', () => {
    expect(formatoVisible('+34646491028')).toBe('646 49 10 28');
  });
});
