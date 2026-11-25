import { describe, it, expect } from 'vitest';
import { desplazamientoMagnetico } from '../../src/lib/magnetico';

const caja = { left: 0, top: 0, width: 100, height: 40 };

describe('desplazamientoMagnetico', () => {
  it('no mueve nada con el puntero en el centro', () => {
    expect(desplazamientoMagnetico({ x: 50, y: 20 }, caja)).toEqual({ x: 0, y: 0 });
  });
  it('desplaza proporcionalmente a la distancia al centro', () => {
    expect(desplazamientoMagnetico({ x: 70, y: 20 }, caja, 0.25)).toEqual({ x: 5, y: 0 });
  });
  it('limita cada eje al máximo', () => {
    expect(desplazamientoMagnetico({ x: 1000, y: -1000 }, caja)).toEqual({ x: 10, y: -10 });
  });
});
